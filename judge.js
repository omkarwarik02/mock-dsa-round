// Runs a submitted solution in a child process and compares it with the reference solution.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, spawnSync } = require("child_process");
const nodes = require("./nodes");
const { starterCode, specOf, className, JS_HARNESS, PY_HARNESS, javaFiles, javaInput } = require("./languages");

// Settings for the online version, see Dockerfile.
const TIME_FACTOR = Number(process.env.TIME_FACTOR) || 1; // for slow servers
const MEMORY_MB = Number(process.env.RUN_MEMORY_MB) || 512;
const RUNNER = Number(process.env.RUNNER_UID) || 0; // submitted code runs as this user (Linux only)

const RUN_LIMIT_MS = 8000 * TIME_FACTOR; // for the whole test suite, including interpreter start-up
const COMPILE_LIMIT_MS = 30000 * TIME_FACTOR;
const MAX_STDOUT = 5000;
const MAX_SHOWN = 1000;

// ---------------------------------------------------------------- languages

function findCommand(candidates, versionFlag) {
  return candidates.find((c) => {
    const r = spawnSync(c, [versionFlag], { windowsHide: true });
    return !r.error && r.status === 0;
  });
}
const python = findCommand(["python", "python3", "py"], "--version");
const hasJava = Boolean(findCommand(["javac"], "-version") && findCommand(["java"], "-version"));

const languages = [
  { id: "javascript", name: "JavaScript" },
  ...(python ? [{ id: "python", name: "Python3" }] : []),
  ...(hasJava ? [{ id: "java", name: "Java" }] : []),
];

// ---------------------------------------------------------------- running

function runProcess(cmd, args, cwd, limit) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, {
      cwd, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
      // The environment contains the password, so submitted code gets a clean one.
      ...(RUNNER && { uid: RUNNER, gid: RUNNER, env: { PATH: process.env.PATH, HOME: "/tmp", LANG: "C.UTF-8" } }),
    });
    let stderr = "", timedOut = false;
    // Java reports some start-up failures on stdout.
    child.stdout.on("data", (d) => {
      if (stderr.length < 20000) stderr += d;
    });
    child.stderr.on("data", (d) => {
      if (stderr.length < 20000) stderr += d;
    });
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, limit);
    child.on("error", (e) => {
      clearTimeout(timer);
      resolve({ stderr: String(e), timedOut, code: -1 });
    });
    // A process left running would keep the output open, and "close" would never come.
    child.on("exit", endLeftovers);
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ stderr, timedOut, code });
    });
  });
}

// With a separate user, runs wait for each other: this saves memory, and everything that a program
// leaves running can be ended safely.
const MAX_WAITING = 10;
let waiting = 0, last = Promise.resolve();

async function execute(...args) {
  if (!RUNNER) return executeNow(...args);
  if (waiting >= MAX_WAITING) throw new Error("The server is busy. Try again in a moment.");
  waiting++;
  const mine = last.then(() => executeNow(...args));
  last = mine.catch(() => {}).then(() => {
    waiting--;
  });
  return mine;
}

const endLeftovers = () => {
  if (RUNNER) spawnSync("pkill", ["-KILL", "-U", String(RUNNER)]);
};

async function executeNow(p, language, code, cases) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mock-dsa-"));
  const file = (name, text) => {
    const full = path.join(dir, name);
    if (text !== undefined) fs.writeFileSync(full, text);
    return full;
  };
  try {
    const out = file("out.txt", "");
    // The folder belongs to the server, and the program may only write its results.
    const giveTo = (uid) => {
      if (RUNNER) fs.chownSync(dir, uid, uid);
    };
    if (RUNNER) {
      fs.chmodSync(dir, 0o755);
      fs.chownSync(out, RUNNER, RUNNER);
    }
    let proc;
    if (language === "java") {
      // The import shares line 1 with the user's code, so reported line numbers stay correct.
      const sources = { [className(p) + ".java"]: "import java.util.*; " + code, ...javaFiles(p) };
      for (const [name, text] of Object.entries(sources)) file(name, text);
      giveTo(RUNNER); // for the class files
      const c = await runProcess("javac", [`-J-Xmx${Math.min(256, MEMORY_MB)}m`, "-J-XX:TieredStopAtLevel=1", "-J-XX:+UseSerialGC", "-proc:none", "-encoding", "UTF-8", "-nowarn", ...Object.keys(sources)], dir, COMPILE_LIMIT_MS);
      giveTo(0);
      if (c.code !== 0) return { compileError: c.timedOut ? "Compilation timed out" : c.stderr.trim() || `The compiler stopped with exit code ${c.code}` };
      proc = await runProcess("java", [`-Xmx${MEMORY_MB}m`, "-XX:+UseSerialGC", "-cp", dir, "Main", file("in.txt", javaInput(p, cases)), out], dir, RUN_LIMIT_MS);
    } else {
      const input = file("in.json", JSON.stringify({ spec: specOf(p), cases }));
      if (language === "python") {
        proc = await runProcess(python, [file("harness.py", PY_HARNESS), file("solution.txt", code), input, out], dir, RUN_LIMIT_MS);
      } else {
        proc = await runProcess(process.execPath,
          [`--max-old-space-size=${MEMORY_MB}`, file("harness.js", JS_HARNESS), file("solution.txt", code), input, out, path.join(__dirname, "nodes.js")], dir, RUN_LIMIT_MS);
      }
    }
    endLeftovers();
    const results = [];
    for (const line of fs.readFileSync(out, "utf8").split("\n")) {
      if (!line) continue;
      try {
        results.push(JSON.parse(line));
      } catch {
        break; // the process was killed while writing this line
      }
    }
    if (results[0] && results[0].c) return { compileError: results[0].c };
    return { results, timedOut: proc.timedOut, stderr: proc.stderr.trim() };
  } finally {
    endLeftovers();
    try {
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    } catch {
      // Windows can hold a handle briefly after a kill; the OS temp cleanup will get it.
    }
  }
}

// ---------------------------------------------------------------- comparing

function normalise(value, mode) {
  if (!Array.isArray(value)) return JSON.stringify(value);
  const key = (x) => JSON.stringify(x);
  if (mode === "unordered") return JSON.stringify(value.map(key).sort());
  if (mode === "groups") return JSON.stringify(value.map((g) => key(Array.isArray(g) ? g.map(key).sort() : g)).sort());
  return JSON.stringify(value);
}

// The reference solution's answer. It works on a copy, because solutions may change their input.
// The copy is made through JSON so that repeated rows become separate arrays.
function expectedOutput(p, args) {
  const target = p.design || p.roundtrip ? p.solve : p.solve.bind(p);
  return nodes.call(specOf(p), target, JSON.parse(JSON.stringify(args)));
}

function isCorrect(p, args, output, expected) {
  if (p.accept) {
    try {
      return Boolean(p.accept(args, output));
    } catch {
      return false; // the output does not even have the right shape
    }
  }
  if (p.returns === "double") {
    return typeof output === "number" && Math.abs(output - expected) <= 1e-5 * Math.max(1, Math.abs(expected));
  }
  return normalise(output, p.compare) === normalise(expected, p.compare);
}

const shorten = (s, max = MAX_SHOWN) => (s.length > max ? `${s.slice(0, max)}… (${s.length} characters)` : s);

async function judge(p, language, code, cases, stopAtFailure) {
  const run = await execute(p, language, code, cases);
  if (run.compileError) {
    return { verdict: "Compile Error", error: shorten(run.compileError, 4000), passed: 0, total: cases.length, cases: [] };
  }
  const report = [];
  let passed = 0, runtime = 0, verdict = "Accepted";
  for (let i = 0; i < cases.length; i++) {
    const r = run.results[i];
    const expected = expectedOutput(p, cases[i]);
    const c = {
      index: i,
      input: p.params.map(([name], j) => ({ name, value: shorten(JSON.stringify(cases[i][j])) })),
      expected: shorten(JSON.stringify(expected)),
    };
    if (!r) {
      c.verdict = run.timedOut ? "Time Limit Exceeded" : "Runtime Error";
      if (!run.timedOut) c.error = shorten(run.stderr || "The program exited before finishing this testcase.", 4000);
    } else {
      runtime += r.t;
      c.stdout = shorten(r.l || "", MAX_STDOUT);
      if (r.e) {
        c.verdict = "Runtime Error";
        c.error = shorten(r.e, 4000);
      } else {
        c.output = shorten(JSON.stringify(r.o));
        c.verdict = isCorrect(p, cases[i], r.o, expected) ? "Accepted" : "Wrong Answer";
      }
    }
    if (c.verdict === "Accepted") passed++;
    else if (verdict === "Accepted") verdict = c.verdict;
    report.push(c);
    if (!r) break; // nothing after a crash or timeout was run
  }
  const shown = stopAtFailure ? report.filter((c) => c.verdict !== "Accepted").slice(0, 1) : report;
  return { verdict, passed, total: cases.length, runtime: Math.round(runtime), cases: shown };
}

// ---------------------------------------------------------------- custom testcases

const isInt = (x) => Number.isInteger(x) && Math.abs(x) <= 2147483647;
const isText = (x) => typeof x === "string" && !/[\x00-\x1f]/.test(x);
const listOf = (f) => (x) => Array.isArray(x) && x.every(f);
const VALID = {
  int: isInt,
  node: isInt,
  double: Number.isFinite,
  string: isText,
  "int[]": listOf(isInt),
  "string[]": listOf(isText),
  "int[][]": listOf(listOf(isInt)),
  "string[][]": listOf(listOf(isText)),
  "char[]": listOf((x) => isText(x) && x.length === 1),
  "char[][]": listOf(listOf((x) => isText(x) && x.length === 1)),
  ListNode: listOf(isInt),
  "ListNode[]": listOf(listOf(isInt)),
  TreeNode: (v) => Array.isArray(v) && v.every((x) => x === null || isInt(x)) && v[0] !== null,
  calls: listOf(Array.isArray),
};
const TYPE_NAMES = { ListNode: "int[]", "ListNode[]": "int[][]", TreeNode: "list of int or null", node: "int", calls: "list of argument lists" };

// An argument may be empty if it is empty in one of the built-in testcases.
function mayBeEmpty(p, j) {
  return [...p.samples, ...p.hidden()].some((args) => args[j] && args[j].length === 0);
}

function checkCalls({ name, ctor, methods }, [ops, lists]) {
  if (ops[0] !== name) return `operations must start with "${name}"`;
  if (ops.length !== lists.length) return "operations and arguments must have the same length";
  for (let i = 0; i < ops.length; i++) {
    if (i && !Object.hasOwn(methods, ops[i])) return `unknown operation "${ops[i]}"`;
    const types = Object.values(i ? methods[ops[i]][0] : ctor);
    if (lists[i].length !== types.length || !types.every((t, j) => VALID[t](lists[i][j]))) {
      return `${ops[i]} needs these arguments: [${types.join(", ")}]`;
    }
  }
}

// Takes one array of raw strings per case; returns parsed cases or throws with a readable message.
function parseCases(p, raw) {
  if (!Array.isArray(raw) || !raw.length || raw.length > 10) throw new Error("Provide between 1 and 10 testcases");
  return raw.map((fields, i) => {
    const where = `Testcase ${i + 1}`;
    const args = p.params.map(([name, type], j) => {
      let v;
      try {
        v = JSON.parse(fields[j]);
      } catch {
        throw new Error(`${where}: ${name} is not valid. Expected ${TYPE_NAMES[type] || type}${type === "string" ? ' in double quotes, like "abc"' : ""}.`);
      }
      if (!VALID[type](v)) throw new Error(`${where}: ${name} must be of type ${TYPE_NAMES[type] || type}.`);
      if (Array.isArray(v) && !v.length && !mayBeEmpty(p, j)) throw new Error(`${where}: ${name} must not be empty.`);
      return v;
    });
    const problem = (p.design && checkCalls(p.design, args)) || (p.check && p.check(...args));
    if (problem) throw new Error(`${where}: ${problem}.`);
    try {
      expectedOutput(p, args);
    } catch {
      throw new Error(`${where}: this input does not fit the problem's constraints.`);
    }
    return args;
  });
}

module.exports = { judge, expectedOutput, parseCases, starterCode, languages };
