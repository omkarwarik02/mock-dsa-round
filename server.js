const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const { problems, patterns, topics } = require("./problems");
const approaches = require("./learn/approaches");
const lessons = require("./learn/patterns");
const javaCode = require("./learn/java");
const { judge, parseCases, starterCode, languages, expectedOutput } = require("./judge");

const { createLogin } = require("./login");

const PORT = Number(process.env.PORT) || 4545;
const PUBLIC = path.join(__dirname, "public");
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
// ONLINE is set in the Dockerfile. Then everything needs a login, and the address is the public one.
const ONLINE = Boolean(process.env.ONLINE);
const PUBLIC_HOST = process.env.APP_HOST || process.env.RENDER_EXTERNAL_HOSTNAME;
const ALLOWED_HOSTS = ONLINE ? [PUBLIC_HOST] : [`localhost:${PORT}`, `127.0.0.1:${PORT}`];
const ALLOWED_ORIGINS = ALLOWED_HOSTS.map((h) => `${ONLINE && !/^localhost(:|$)/.test(h) ? "https" : "http"}://${h}`);

let login = null;
if (ONLINE) {
  try {
    if (!PUBLIC_HOST) throw new Error("Set the environment variable APP_HOST to the public address, such as example.com.");
    login = createLogin(process.env.APP_PASSWORD);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}

const byId = new Map(problems.map((p) => [p.id, p]));

function publicView(p) {
  return {
    id: p.id, number: p.number, title: p.title, difficulty: p.difficulty,
    description: p.description, constraints: p.constraints,
    params: p.params,
    starter: starterCode(p),
    examples: p.samples.map((args, i) => ({
      args: args.map((a) => JSON.stringify(a)),
      output: JSON.stringify(expectedOutput(p, args)),
      note: p.notes[i] || "",
    })),
  };
}

// Keep these rules in step with matches() in public/app.js. Patterns and topics are
// alternatives: a question fits if it has any of the selected ones.
function matches(p, { difficulties = [], list = "", patterns = [], topics = [] }) {
  return (!difficulties.length || difficulties.includes(p.difficulty)) &&
    (!list || p.lists[list]) &&
    ((!patterns.length && !topics.length) ||
      p.patterns.some((x) => patterns.includes(x)) || p.topics.some((x) => topics.includes(x)));
}

// Picks two questions, the easier one first. New questions come before seen ones, and among
// seen ones those from long ago come first (seen: newest first).
function choose(filters, seen) {
  const pool = problems.filter((p) => matches(p, filters));
  if (pool.length < 2) throw new Error("Fewer than 2 questions match. Select more patterns, topics or difficulties.");
  const age = (p) => (seen.includes(p.id) ? seen.indexOf(p.id) : Infinity);
  const order = pool.map((p) => ({ p, age: age(p), random: Math.random() }))
    .sort((a, b) => (a.age === b.age ? a.random - b.random : b.age - a.age));
  const first = order[0];
  // Prefer a second question about a different pattern, unless that means repeating one.
  const second = order.slice(1).find((x) => x.p.patterns[0] !== first.p.patterns[0] && (x.age === Infinity || order[1].age !== Infinity)) || order[1];
  const rank = { Easy: 0, Medium: 1, Hard: 2 };
  return [first.p, second.p].sort((a, b) => rank[a.difficulty] - rank[b.difficulty]);
}

// The reference solution as standalone code: "solve(...) {" becomes a named function.
function referenceCode(p) {
  const source = p.solve.toString();
  if (p.design || p.roundtrip) return source.replace(/\n {4}/g, "\n");
  const body = source.replace(/\n {4}/g, "\n").replace(/this\.solve\(/g, `${p.fn}(`);
  return source.startsWith("solve(") ? `function ${p.fn}${body.slice("solve".length)}` : `const ${p.fn} = ${body};`;
}

// JavaScript has no built-in heap, so these solutions use something simpler.
const NO_HEAP = new Map([
  ["kth-largest-element-in-an-array", "sorts the array"],
  ["k-closest-points-to-origin", "sorts the points"],
  ["last-stone-weight", "keeps a sorted array"],
  ["kth-largest-element-in-a-stream", "keeps a sorted array"],
  ["find-median-from-data-stream", "keeps a sorted array"],
  ["network-delay-time", "scans for the closest node"],
  ["design-twitter", "scans one list of all tweets"],
]);
const codeNote = (id) => (NO_HEAP.has(id) ? `JavaScript has no built-in heap, so this code ${NO_HEAP.get(id)} instead. Its cost is higher than that of the recommended approach.` : "");

// Every solution that exists for a question: JavaScript always, Java for the most asked
// questions and lesson examples, Python for lesson examples.
function allCode(p) {
  const lesson = Object.values(lessons).find((l) => l.example === p.id) || {};
  return { java: lesson.java || javaCode[p.id], python: lesson.python, javascript: referenceCode(p) };
}

function guide(p) {
  const { cue, others, main } = approaches.get(p.id);
  const args = p.samples[0];
  return {
    id: p.id, number: p.number, title: p.title, difficulty: p.difficulty, patterns: p.patterns,
    description: p.description, cue,
    example: {
      input: p.params.map(([name], i) => `${name} = ${JSON.stringify(args[i])}`).join(", "),
      output: JSON.stringify(expectedOutput(p, args)),
    },
    approaches: [...others, { name: main, how: p.approach, cost: p.complexity }],
    code: allCode(p), note: codeNote(p.id),
  };
}

function readBody(req, limit = 2e6) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (d) => {
      body += d;
      if (body.length > limit) {
        reject(new Error("Request is too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

const routes = {
  "/api/catalog": () => ({
    online: ONLINE,
    patterns, topics,
    questions: problems.map(({ id, number, title, difficulty, patterns, topics, lists }) => ({ id, number, title, difficulty, patterns, topics, lists })),
  }),
  "/api/lessons": () =>
    Object.fromEntries(Object.entries(lessons).map(([name, { idea, signals, steps, cost, traps, example }]) =>
      [name, { idea, signals, steps, cost, traps, example, code: allCode(byId.get(example)), note: codeNote(example) }])),
  "/api/guide": ({ id }) => {
    if (!byId.has(id)) throw new Error("There is no question with this name.");
    return guide(byId.get(id));
  },
  "/api/round": ({ seen, filters }) => {
    return { languages, problems: choose(filters || {}, Array.isArray(seen) ? seen : []).map(publicView) };
  },
  "/api/run": ({ id, language, code, cases }) => {
    const p = lookup(id, language, code);
    return judge(p, language, code, parseCases(p, cases), false);
  },
  "/api/submit": ({ id, language, code }) => {
    const p = lookup(id, language, code);
    return judge(p, language, code, [...p.samples, ...p.hidden()], true);
  },
  "/api/review": ({ ids }) =>
    ids.map((id) => {
      const p = byId.get(id);
      if (!p) throw new Error("Unknown problem");
      const code = referenceCode(p);
      return { id, topics: [...new Set([...p.patterns, ...p.topics])], approach: p.approach, complexity: p.complexity, code };
    }),
};

function lookup(id, language, code) {
  const p = byId.get(id);
  if (!p) throw new Error("Unknown problem");
  if (!languages.some((l) => l.id === language)) throw new Error("Language is not available");
  if (typeof code !== "string") throw new Error("Code is missing");
  return p;
}

const server = http.createServer(async (req, res) => {
  const send = (status, type, body, headers = {}) => {
    res.writeHead(status, {
      "Content-Type": `${type}; charset=utf-8`, "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff", ...(ONLINE && { "X-Frame-Options": "DENY" }), ...headers,
    });
    res.end(body);
  };
  // For the host's health check, which may use an internal address.
  if (ONLINE && req.url === "/healthz") return send(200, "text/plain", "ok");
  // This server executes code, so only its own pages may call it. Checking Host blocks DNS
  // rebinding; checking Origin blocks requests sent by other websites.
  const origin = req.headers.origin;
  if (!ALLOWED_HOSTS.includes(req.headers.host) || (origin && !ALLOWED_ORIGINS.includes(origin))) {
    return send(403, "text/plain", "Forbidden");
  }
  const url = new URL(req.url, `http://localhost:${PORT}`).pathname;

  if (ONLINE && !login.isLoggedIn(req)) {
    if (url === "/api/login" && req.method === "POST") {
      try {
        const result = login.attempt((await readBody(req, 2000)).password);
        return send(result.status, "application/json", JSON.stringify({ error: result.error }), result.cookie && { "Set-Cookie": result.cookie });
      } catch (e) {
        return send(400, "application/json", JSON.stringify({ error: e.message }));
      }
    }
    if (url.startsWith("/api/")) return send(401, "application/json", '{"error":"Please log in again."}');
    if (url !== "/style.css") return sendFile("login.html");
  }
  if (ONLINE && url === "/api/logout" && req.method === "POST") return send(200, "application/json", "{}", { "Set-Cookie": login.logoutCookie });

  if (url.startsWith("/api/")) {
    const route = Object.hasOwn(routes, url) && routes[url];
    if (!route || req.method !== "POST") return send(404, "application/json", '{"error":"Not found"}');
    if (!/^application\/json/.test(req.headers["content-type"] || "")) return send(415, "application/json", '{"error":"Expected JSON"}');
    try {
      send(200, "application/json", JSON.stringify(await route(await readBody(req))));
    } catch (e) {
      send(400, "application/json", JSON.stringify({ error: e.message }));
    }
    return;
  }

  sendFile(url === "/" ? "index.html" : url);

  function sendFile(name) {
    const file = path.join(PUBLIC, name);
    if (!file.startsWith(PUBLIC + path.sep)) return send(403, "text/plain", "Forbidden");
    fs.readFile(file, (err, data) => {
      if (err) return send(404, "text/plain", "Not found");
      send(200, MIME[path.extname(file)] || "application/octet-stream", data);
    });
  }
});

const address = ONLINE ? ALLOWED_ORIGINS[0] : `http://localhost:${PORT}`;
const openBrowser = () => {
  if (process.argv.includes("--open") && process.platform === "win32") spawn("explorer.exe", [address], { stdio: "ignore" });
};
server.on("error", (e) => {
  if (e.code !== "EADDRINUSE") throw e;
  console.log(`Port ${PORT} is already in use. If this app is already running, open ${address}`);
  console.log("Otherwise set the PORT environment variable to a free port and start again.");
  process.exitCode = 1;
});
server.listen(PORT, ONLINE ? "0.0.0.0" : "127.0.0.1", () => {
  console.log(`Mock DSA round: ${address}`);
  console.log(`Languages: ${languages.map((l) => l.name).join(", ")}`);
  console.log("Press Ctrl+C to stop.");
  openBrowser();
});
