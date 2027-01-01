// Checks the question bank and the judge.
//   npm test                 everything
//   node test.js bank        known answers, constraints, and every reference solution
//   node test.js python      starter code of every question, and real solutions, in one language
//   node test.js java 0 2    the same for the first half (part 0 of 2)
//   node test.js java none   only the real solutions and the deliberate mistakes
const assert = require("assert");
const os = require("os");
const { problems, patterns, topics, mostAsked, neetcode150 } = require("./problems");
const { judge, parseCases, starterCode, languages, expectedOutput } = require("./judge");
const solutions = require("./test-solutions");
const approaches = require("./learn/approaches");
const lessons = require("./learn/patterns");
const javaCode = require("./learn/java");

const [what = "all", part = "0", parts = "1"] = process.argv.slice(2);
const mine = (_, i) => part !== "none" && i % Number(parts) === Number(part);
const byId = (id) => {
  const p = problems.find((x) => x.id === id);
  assert(p, `no question ${id}`);
  return p;
};

const queue = [];
function expect(id, language, code, expected, extra) {
  queue.push(async () => {
    const p = byId(id);
    const r = await judge(p, language, code, [...p.samples, ...p.hidden()], true);
    assert.ok(r.verdict === expected, `${id} ${language}: ${JSON.stringify(r).slice(0, 800)}`);
    if (extra) extra(r);
  });
}

function bank() {
  assert.strictEqual(new Set(problems.map((p) => p.id)).size, problems.length, "duplicate id");
  for (const id of mostAsked) byId(id);
  for (const n of neetcode150) assert(problems.some((p) => p.number === n), `NeetCode question ${n} is missing`);
  for (const name of patterns) assert(problems.filter((p) => p.patterns.includes(name)).length > 1, `${name} needs 2 questions`);
  for (const name of topics) assert(problems.filter((p) => p.topics.includes(name)).length > 1, `${name} needs 2 questions`);
  for (const p of problems) {
    for (const x of p.patterns) assert(patterns.includes(x), `${p.id}: pattern ${x}`);
    for (const x of p.topics) assert(topics.includes(x), `${p.id}: topic ${x}`);
  }
  for (const p of problems) {
    const a = approaches.get(p.id);
    assert(a && a.cue && a.main && a.others.length && a.others.every((x) => x.name && x.how && x.cost), `${p.id}: approaches are incomplete`);
  }
  assert.strictEqual(approaches.size, problems.length, "approaches for an unknown question");
  assert.deepStrictEqual(Object.keys(lessons), patterns, "one lesson per pattern, in the same order");
  const inJava = new Set([...Object.keys(javaCode), ...Object.values(lessons).map((l) => l.example)]);
  for (const p of problems) if (p.lists.asked) assert(inJava.has(p.id), `${p.id}: a most asked question needs Java code`);
  // The reference must give the known answers, and every built-in testcase must pass validation.
  for (const p of problems.filter(mine)) {
    parseCases(p, p.samples.map((args) => args.map((a) => JSON.stringify(a))));
    for (const args of p.hidden()) assert(!p.check || !p.check(...args), `${p.id}: a hidden testcase breaks a constraint`);
    const params = p.params.map(([n]) => n).join(", ");
    (p.expected || []).forEach((want, i) => {
      // Let the judge compare: a "solution" that returns the known answer must be accepted.
      if (p.design || p.roundtrip || p.inplace || p.returns === "node" || /Node/.test(p.returns)) {
        assert.deepStrictEqual(expectedOutput(p, p.samples[i]), want, p.id);
      } else {
        queue.push(async () => {
          const r = await judge(p, "javascript", `var ${p.fn} = (${params}) => (${JSON.stringify(want)})`, [p.samples[i]], true);
          assert.strictEqual(r.verdict, "Accepted", `${p.id}: known answer rejected ${JSON.stringify(r)}`);
        });
      }
    });
    // The reference solution must run within the time limit as a submission.
    const source = p.solve.toString();
    let code;
    if (p.design || p.roundtrip) code = source;
    else if (source.startsWith("solve(")) code = `var ${p.fn} = { ${source} }; ${p.fn} = ${p.fn}.solve.bind(${p.fn});`;
    else code = `var ${p.fn} = ${source}`;
    expect(p.id, "javascript", code, "Accepted");
  }
}

function starters(language) {
  for (const p of problems.filter(mine)) {
    queue.push(async () => {
      // Java needs a return or throw to compile, so fill its empty bodies.
      const code = starterCode(p)[language].replace(/\{\n {8}\n {4}\}/g, '{ throw new RuntimeException("todo"); }');
      const r = await judge(p, language, code, p.samples, true);
      assert(["Wrong Answer", "Runtime Error"].includes(r.verdict), `${p.id} ${language} starter: ${JSON.stringify(r).slice(0, 900)}`);
    });
  }
}

function mistakes(language) {
  const id = "subarray-sum-equals-k";
  for (const [verdict, code, pattern] of solutions.mistakes[language]) {
    expect(id, language, code, verdict, (r) => {
      const message = r.error || (r.cases[0] && r.cases[0].error) || "";
      if (pattern) assert(pattern.test(message), `${language} ${verdict}: ${message}`);
    });
  }
}

function validation() {
  const bad = (id, fields, pattern) => assert.throws(() => parseCases(byId(id), [fields]), pattern, id);
  bad("coin-change", ["[0]", "5"], /positive/);
  bad("coin-change", ["[1", "5"], /not valid/);
  bad("coin-change", ["[]", "5"], /empty/);
  bad("min-stack", ['["MinStack","fly"]', "[[],[]]"], /unknown operation/);
  bad("min-stack", ['["MinStack","push"]', '[[],["x"]]'], /push needs/);
  bad("min-stack", ['["MinStack","top"]', "[[],[]]"], /constraints/);
  bad("find-the-duplicate-number", ["[1,2,3]"], /nums/);
  parseCases(byId("reverse-linked-list"), [["[]"]]);
  parseCases(byId("same-tree"), [["[1,null,2]", "[]"]]);
}

(async () => {
  const started = Date.now();
  if (what === "all" || what === "bank") {
    bank();
    if (part === "0") validation();
  }
  for (const { id: language } of languages) {
    if (what !== "all" && what !== language) continue;
    starters(language);
    if (part !== "0" && part !== "none") continue;
    mistakes(language);
    // The code shown in the pattern lessons.
    for (const l of Object.values(lessons)) if (l[language]) expect(l.example, language, l[language], "Accepted");
    if (language === "java") for (const [id, code] of Object.entries(javaCode)) expect(id, language, code, "Accepted");
    for (const [id, code] of Object.entries(solutions.correct[language] || {})) expect(id, language, code, "Accepted");
  }
  // Each run is its own process, so a few at a time are safe and much faster.
  const total = queue.length;
  await Promise.all(Array.from({ length: Math.min(8, Math.ceil(os.cpus().length / 2)) }, async () => {
    while (queue.length) await queue.shift()();
  }));
  console.log(`${what} ${part}/${parts}: ${total} judge runs passed in ${Math.round((Date.now() - started) / 1000)} s`);
})().catch((e) => {
  console.error("\nFAILED:", e.message);
  process.exit(1);
});
