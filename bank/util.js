const { TreeNode, treeValues } = require("../nodes");

const LOWER = "abcdefghijklmnopqrstuvwxyz";

// Seeded random generator, so that hidden testcases are the same on every run.
function rng(seed) {
  let s = seed;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  const ints = (n, lo, hi) => Array.from({ length: n }, () => int(lo, hi));
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = int(0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const grow = (values, goLeft) => {
    const root = new TreeNode(values[0]);
    for (const v of values.slice(1)) {
      let n = root;
      for (;;) {
        const side = goLeft(v, n) ? "left" : "right";
        if (!n[side]) {
          n[side] = new TreeNode(v);
          break;
        }
        n = n[side];
      }
    }
    return treeValues(root);
  };
  const distinct = (n) => shuffle(Array.from({ length: n }, (_, i) => i + 1));
  return {
    int, ints, shuffle, distinct,
    str: (n, alphabet = LOWER) => Array.from({ length: n }, () => alphabet[int(0, alphabet.length - 1)]).join(""),
    sorted: (n, lo, hi) => ints(n, lo, hi).sort((a, b) => a - b),
    tree: (n, lo, hi) => grow(ints(n, lo, hi), () => next() < 0.5),
    uniqueTree: (n) => grow(distinct(n), () => next() < 0.5),
    bst: (n) => grow(distinct(n), (v, node) => v < node.val),
    grid: (m, n, lo, hi) => Array.from({ length: m }, () => ints(n, lo, hi)),
  };
}

// Sample testcase: expected output first, then the arguments.
const S = (out, ...args) => ({ out, args });

const ascending = (a) => a.every((x, i) => !i || a[i - 1] <= x);
const rectangular = (g) => g.length > 0 && g[0].length > 0 && g.every((row) => row.length === g[0].length);

const LEVEL = { E: "Easy", M: "Medium", H: "Hard" };

// Expands the short form used in the bank files into a full problem.
// n: LeetCode number (null for classics that are not on LeetCode), t: title, d: E | M | H,
// p: patterns, tags: topics, about: statement, args: {name: type}, ret: return type,
// s: samples, h: hidden cases, c: constraints, how: approach, cost: complexity.
function problem(o) {
  return {
    id: o.t.toLowerCase().replace(/[()',/]/g, "").replace(/[^a-z0-9]+/g, "-"),
    number: o.n,
    title: o.t,
    difficulty: LEVEL[o.d],
    patterns: o.p,
    topics: o.tags,
    fn: o.fn,
    params: o.design ? [["operations", "string[]"], ["arguments", "calls"]] : Object.entries(o.args),
    returns: o.ret,
    design: o.design,
    inplace: o.inplace,
    cycle: o.cycle,
    roundtrip: o.roundtrip,
    javaLists: o.lists,
    compare: o.compare,
    accept: o.accept,
    description: `<p>${o.about}</p>`,
    notes: o.notes || [],
    constraints: o.c,
    samples: o.s.map((x) => x.args),
    expected: o.s.map((x) => x.out),
    hidden: () => o.h(rng((o.n || o.t.length) + 7)),
    check: o.check,
    solve: o.solve,
    approach: o.how,
    complexity: o.cost,
  };
}

module.exports = { rng, S, problem, ascending, rectangular, LOWER };
