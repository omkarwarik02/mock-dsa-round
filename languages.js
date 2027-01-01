// Starter code and test harnesses for JavaScript, Python and Java.
// Each harness appends one JSON line per finished testcase: {o: output, l: stdout, t: ms} or
// {e: error, l, t}. A single line {c: error} means that the code could not be loaded.

const TYPES = {
  int: { js: "number", py: "int", java: "int" },
  double: { js: "number", py: "float", java: "double" },
  bool: { js: "boolean", py: "bool", java: "boolean" },
  void: { js: "void", py: "None", java: "void" },
  string: { js: "string", py: "str", java: "String" },
  "int[]": { js: "number[]", py: "List[int]", java: "int[]", javaList: "List<Integer>" },
  "int[][]": { js: "number[][]", py: "List[List[int]]", java: "int[][]", javaList: "List<List<Integer>>" },
  "string[]": { js: "string[]", py: "List[str]", java: "String[]", javaList: "List<String>" },
  "string[][]": { js: "string[][]", py: "List[List[str]]", java: "List<List<String>>" },
  "char[]": { js: "string[]", py: "List[str]", java: "char[]" },
  "char[][]": { js: "string[][]", py: "List[List[str]]", java: "char[][]" },
  ListNode: { js: "ListNode", py: "Optional[ListNode]", java: "ListNode" },
  "ListNode[]": { js: "ListNode[]", py: "List[Optional[ListNode]]", java: "ListNode[]" },
  TreeNode: { js: "TreeNode", py: "Optional[TreeNode]", java: "TreeNode" },
  node: { js: "TreeNode", py: "TreeNode", java: "TreeNode" },
};

function javaReturn(p, type = p.returns) {
  const t = TYPES[type];
  const asList = p.javaLists || p.design || p.roundtrip || type === "string[]";
  return (asList && t.javaList) || t.java;
}

// The parameters that the user's function receives.
const visible = (p) => (p.cycle ? p.params.slice(0, -1) : p.params);
const className = (p) => (p.design || p.roundtrip || { name: "Solution" }).name;
const usesNodes = (p) => [...p.params.map(([, t]) => t), p.returns].some((t) => /Node|node/.test(t));

// What the harnesses need to know about a problem.
const specOf = (p) => ({
  fn: p.fn,
  className: className(p),
  types: p.params.map(([, t]) => t),
  returns: p.returns,
  inplace: p.inplace,
  cycle: p.cycle,
  design: p.design,
  roundtrip: p.roundtrip,
});

// ---------------------------------------------------------------- starter code

const NODE_DEFINITIONS = {
  ListNode: {
    javascript: "/**\n * Definition, already available:\n * class ListNode {\n *     constructor(val = 0, next = null) { this.val = val; this.next = next; }\n * }\n */\n",
    python: "# Definition, already available:\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\n",
    java: "/**\n * Definition, already available:\n * public class ListNode {\n *     int val;\n *     ListNode next;\n *     ListNode() {}\n *     ListNode(int val) { this.val = val; }\n *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }\n * }\n */\n",
  },
  TreeNode: {
    javascript: "/**\n * Definition, already available:\n * class TreeNode {\n *     constructor(val = 0, left = null, right = null) { this.val = val; this.left = left; this.right = right; }\n * }\n */\n",
    python: "# Definition, already available:\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\n",
    java: "/**\n * Definition, already available:\n * public class TreeNode {\n *     int val;\n *     TreeNode left;\n *     TreeNode right;\n *     TreeNode() {}\n *     TreeNode(int val) { this.val = val; }\n *     TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }\n * }\n */\n",
  },
};

function starterCode(p) {
  const types = [...p.params.map(([, t]) => t), p.returns];
  const intro = { javascript: "", python: "", java: "" };
  for (const [name, text] of Object.entries(NODE_DEFINITIONS)) {
    if (types.some((t) => t && t.startsWith(name))) for (const l in intro) intro[l] += text[l];
  }

  // Everything is a list of methods: [name, [[param, type]], return type].
  let methods, ctor = null;
  if (p.design) {
    ctor = Object.entries(p.design.ctor);
    methods = Object.entries(p.design.methods).map(([name, [args, ret]]) => [name, Object.entries(args), ret]);
  } else if (p.roundtrip) {
    methods = [[p.roundtrip.encode, p.params, "string"], [p.roundtrip.decode, [["data", "string"]], p.returns]];
  } else {
    methods = [[p.fn, visible(p), p.returns]];
  }

  const names = (params) => params.map(([n]) => n).join(", ");
  const jsDoc = (params, ret, pad) =>
    `${pad}/**\n` +
    params.map(([n, t]) => `${pad} * @param {${TYPES[t].js}} ${n}\n`).join("") +
    `${pad} * @return {${TYPES[ret].js}}${p.inplace === true ? ` Do not return anything, change ${p.params[0][0]} in place.` : ""}\n${pad} */\n`;
  const pyParams = (params) => ["self", ...params.map(([n, t]) => `${n}: ${TYPES[t].py}`)].join(", ");
  const javaParams = (params) => params.map(([n, t]) => `${TYPES[t].java} ${n}`).join(", ");
  const name = className(p);

  let javascript;
  if (p.design || p.roundtrip) {
    javascript = `class ${name} {\n` +
      [...(ctor ? [`    constructor(${names(ctor)}) {\n        \n    }\n`] : []),
        ...methods.map(([n, params, ret]) => `${jsDoc(params, ret, "    ")}    ${n}(${names(params)}) {\n        \n    }\n`)].join("\n") +
      "}\n";
  } else {
    const [[n, params, ret]] = methods;
    javascript = `${jsDoc(params, ret, "")}var ${n} = function(${names(params)}) {\n    \n};\n`;
  }

  const python = `class ${name}:\n` +
    [...(ctor ? [`    def __init__(${pyParams(ctor)}):\n        pass\n`] : []),
      ...methods.map(([n, params, ret]) => `    def ${n}(${pyParams(params)}) -> ${TYPES[ret].py}:\n` +
        (p.inplace === true ? `        """\n        Do not return anything, change ${p.params[0][0]} in place.\n        """\n` : "") + "        pass\n")].join("\n");

  const java = `class ${name} {\n` +
    [...(ctor ? [`    public ${name}(${javaParams(ctor)}) {\n        \n    }\n`] : []),
      ...methods.map(([n, params, ret]) => `    public ${javaReturn(p, ret)} ${n}(${javaParams(params)}) {\n        \n    }\n`)].join("\n") +
    "}\n";

  return { javascript: intro.javascript + javascript, python: intro.python + python, java: intro.java + java };
}

// ---------------------------------------------------------------- JavaScript

const JS_HARNESS = `
const fs = require("fs"), vm = require("vm"), util = require("util");
const [, , codeFile, inputFile, outFile, nodesFile] = process.argv;
const { ListNode, TreeNode, call } = require(nodesFile);
const { spec, cases } = JSON.parse(fs.readFileSync(inputFile, "utf8"));
const fd = fs.openSync(outFile, "a");
let log = "";
for (const k of ["log", "info", "warn", "error", "debug"]) {
  console[k] = (...a) => { if (log.length < 20000) log += util.format(...a) + "\\n"; };
}
Object.assign(globalThis, { require, ListNode, TreeNode });
const clean = (e) => String((e && e.stack) || e).split("\\n").filter((l) => !/harness\\.js|nodes\\.js|node:/.test(l)).join("\\n");
const name = spec.design || spec.roundtrip ? spec.className : spec.fn;
let target;
try {
  target = vm.runInThisContext(fs.readFileSync(codeFile, "utf8") + "\\n;" + name, { filename: "solution.js" });
  if (typeof target !== "function") throw new Error(name + " is not a function");
} catch (e) {
  fs.writeSync(fd, JSON.stringify({ c: clean(e) }) + "\\n");
  process.exit(0);
}
for (const args of cases) {
  log = "";
  const t0 = performance.now();
  let r;
  try {
    r = { o: call(spec, target, args) };
  } catch (e) { r = { e: clean(e) }; }
  r.t = performance.now() - t0;
  r.l = log;
  let line;
  try { line = JSON.stringify(r); } catch (e) { line = JSON.stringify({ e: clean(e), l: log, t: r.t }); }
  fs.writeSync(fd, line + "\\n");
}
process.exit(0);
`;

// ---------------------------------------------------------------- Python

const PY_HARNESS = `
import sys, json, io, time, traceback
code_file, input_file, out_file = sys.argv[1:4]
sys.setrecursionlimit(200000)

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

ns = {"__name__": "solution"}
exec("""
import collections, heapq, math, bisect, itertools, functools, string, re, random, operator
from typing import *
from collections import *
from heapq import *
from bisect import *
from itertools import *
from functools import *
from math import inf, gcd, sqrt, ceil, floor
""", ns)
ns["ListNode"] = ListNode
ns["TreeNode"] = TreeNode
with open(input_file, encoding="utf-8") as f:
    data = json.load(f)
spec, cases = data["spec"], data["cases"]
design, roundtrip, types = spec.get("design"), spec.get("roundtrip"), spec["types"]
out = open(out_file, "a", encoding="utf-8")
real = sys.stdout

def build_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def list_values(n):
    r = []
    while n:
        r.append(n.val)
        n = n.next
        if len(r) > 200000:
            raise ValueError("The returned linked list has a cycle")
    return r

def build_tree(values):
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0])
    queue, i, q = [root], 1, 0
    while i < len(values) and q < len(queue):
        n = queue[q]
        q += 1
        if values[i] is not None:
            n.left = TreeNode(values[i])
            queue.append(n.left)
        i += 1
        if i < len(values) and values[i] is not None:
            n.right = TreeNode(values[i])
            queue.append(n.right)
        i += 1
    return root

def tree_values(root):
    r, queue = [], [root]
    for n in queue:
        r.append(n.val if n else None)
        if n:
            queue.append(n.left)
            queue.append(n.right)
        if len(r) > 400000:
            raise ValueError("The returned tree has a cycle")
    while r and r[-1] is None:
        r.pop()
    return r

def find_node(root, val):
    stack = [root]
    while stack:
        n = stack.pop()
        if n:
            if n.val == val:
                return n
            stack += [n.left, n.right]

def read(t, v):
    if t == "ListNode":
        return build_list(v)
    if t == "ListNode[]":
        return [build_list(x) for x in v]
    return build_tree(v) if t == "TreeNode" else v

def plain(t, v):
    if t == "ListNode":
        return list_values(v)
    if t == "TreeNode":
        return tree_values(v)
    if t == "node":
        return v.val if v else None
    return v

def call(cls, args):
    if design:
        ops, lists = args
        obj = cls(*lists[0])
        return [None] + [getattr(obj, op)(*a) for op, a in zip(ops[1:], lists[1:])]
    if roundtrip:
        text = getattr(cls(), roundtrip["encode"])(read(types[0], args[0]))
        if not isinstance(text, str):
            raise TypeError(roundtrip["encode"] + " must return a string")
        return plain(types[0], getattr(cls(), roundtrip["decode"])(text))
    made = []
    for t, v in zip(types, args):
        made.append(find_node(made[0], v) if t == "node" else read(t, v))
    if spec.get("cycle"):
        pos, n, i, join = made.pop(), made[0], 0, None
        while n:
            if i == pos:
                join = n
            if not n.next:
                n.next = join
                break
            n, i = n.next, i + 1
    result = getattr(cls(), spec["fn"])(*made)
    if spec.get("inplace") == "prefix":
        return made[0][:result]
    if spec.get("inplace"):
        return plain(types[0], made[0])
    return plain(spec["returns"], result)

def emit(r):
    out.write(json.dumps(r) + "\\n")
    out.flush()

def clean(e):
    frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "solution.py"]
    lines = ["  Line %s in %s" % (f.lineno, f.name) for f in frames[-5:]]
    if isinstance(e, SyntaxError):
        lines.append("  Line %s: %s" % (e.lineno, (e.text or "").strip()))
    return "%s: %s\\n%s" % (type(e).__name__, e.msg if isinstance(e, SyntaxError) else e, "\\n".join(lines))

try:
    with open(code_file, encoding="utf-8") as f:
        exec(compile(f.read(), "solution.py", "exec"), ns)
    target = ns[spec["className"]]
    if not design and not roundtrip:
        getattr(target, spec["fn"])
except Exception as e:
    emit({"c": clean(e)})
    sys.exit(0)
for args in cases:
    sys.stdout = buf = io.StringIO()
    t0 = time.perf_counter()
    try:
        r = {"o": call(target, args)}
    except Exception as e:
        r = {"e": clean(e)}
    r["t"] = (time.perf_counter() - t0) * 1000
    sys.stdout = real
    r["l"] = buf.getvalue()[:20000]
    try:
        emit(r)
    except (TypeError, ValueError) as e:
        emit({"e": "Return value cannot be read: %s" % e, "l": r["l"], "t": r["t"]})
`;

// ---------------------------------------------------------------- Java

const JAVA_READERS = {
  int: "Integer.parseInt(in.readLine())",
  double: "Double.parseDouble(in.readLine())",
  string: "in.readLine()",
  "int[]": "ints(in.readLine())",
  "int[][]": "intGrid(in)",
  "string[]": "strings(in)",
  "string[][]": "stringGrid(in)",
  "char[]": "in.readLine().toCharArray()",
  "char[][]": "charGrid(in)",
  ListNode: "list(ints(in.readLine()))",
  "ListNode[]": "lists(intGrid(in))",
  TreeNode: "tree(in.readLine())",
  node: "find(a0, Integer.parseInt(in.readLine()))",
};

const JAVA_LIST_NODE = "public class ListNode { int val; ListNode next; ListNode() {} ListNode(int val) { this.val = val; } ListNode(int val, ListNode next) { this.val = val; this.next = next; } }\n";
const JAVA_TREE_NODE = "public class TreeNode { int val; TreeNode left, right; TreeNode() {} TreeNode(int val) { this.val = val; } TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; } }\n";

const JAVA_NODE_HELPERS = `
  static ListNode list(int[] v) {
    ListNode head = null;
    for (int i = v.length - 1; i >= 0; i--) head = new ListNode(v[i], head);
    return head;
  }
  static ListNode[] lists(int[][] v) {
    ListNode[] r = new ListNode[v.length];
    for (int i = 0; i < r.length; i++) r[i] = list(v[i]);
    return r;
  }
  static Object plain(ListNode n) {
    List<Integer> r = new ArrayList<>();
    for (; n != null; n = n.next) {
      r.add(n.val);
      if (r.size() > 200000) throw new IllegalStateException("The returned linked list has a cycle");
    }
    return r;
  }
  static TreeNode tree(String s) {
    if (s.isEmpty() || s.startsWith("null")) return null;
    String[] v = s.split(" ");
    TreeNode root = new TreeNode(Integer.parseInt(v[0]));
    Deque<TreeNode> q = new ArrayDeque<>();
    q.add(root);
    for (int i = 1; i < v.length && !q.isEmpty(); i += 2) {
      TreeNode n = q.poll();
      if (!v[i].equals("null")) q.add(n.left = new TreeNode(Integer.parseInt(v[i])));
      if (i + 1 < v.length && !v[i + 1].equals("null")) q.add(n.right = new TreeNode(Integer.parseInt(v[i + 1])));
    }
    return root;
  }
  static Object plain(TreeNode root) {
    List<Integer> r = new ArrayList<>();
    List<TreeNode> q = new ArrayList<>();
    q.add(root);
    for (int i = 0; i < q.size(); i++) {
      TreeNode n = q.get(i);
      r.add(n == null ? null : (Integer) n.val);
      if (n != null) { q.add(n.left); q.add(n.right); }
      if (i > 400000) throw new IllegalStateException("The returned tree has a cycle");
    }
    while (!r.isEmpty() && r.get(r.size() - 1) == null) r.remove(r.size() - 1);
    return r;
  }
  static TreeNode find(TreeNode root, int val) {
    Deque<TreeNode> s = new ArrayDeque<>();
    if (root != null) s.push(root);
    while (!s.isEmpty()) {
      TreeNode n = s.pop();
      if (n.val == val) return n;
      if (n.left != null) s.push(n.left);
      if (n.right != null) s.push(n.right);
    }
    return null;
  }
  static void link(ListNode head, int pos) {
    ListNode join = null, n = head;
    for (int i = 0; n != null; i++, n = n.next) {
      if (i == pos) join = n;
      if (n.next == null) { n.next = join; return; }
    }
  }
`;

// Reads the arguments (before the clock starts) and calls the user's code.
function javaCase(p) {
  const name = className(p);
  if (p.design) {
    const read = (params) => `new Object[] {${params.map((t) => JAVA_READERS[t]).join(", ")}}`;
    const cast = (params) => params.map((t, i) => `(${TYPES[t].java}) a[i][${i}]`).join(", ");
    const ctor = Object.values(p.design.ctor);
    const methods = Object.entries(p.design.methods).map(([n, [args, ret]]) => [n, Object.values(args), ret]);
    return {
      read: `
      String[] ops = new String[Integer.parseInt(in.readLine())];
      Object[][] a = new Object[ops.length][];
      for (int i = 0; i < ops.length; i++) {
        ops[i] = in.readLine();
        if (i == 0) { a[i] = ${read(ctor)}; continue; }
        switch (ops[i]) {
${methods.map(([n, params]) => `          case "${n}": a[i] = ${read(params)}; break;`).join("\n")}
        }
      }`,
      run: `
        List<Object> all = new ArrayList<>();
        ${name} obj = null;
        for (int i = 0; i < ops.length; i++) {
          if (i == 0) { obj = new ${name}(${cast(ctor)}); all.add(null); continue; }
          switch (ops[i]) {
${methods.map(([n, params, ret]) => `            case "${n}": ${ret === "void" ? `obj.${n}(${cast(params)}); all.add(null);` : `all.add(obj.${n}(${cast(params)}));`} break;`).join("\n")}
          }
        }
        Object o = all;`,
    };
  }
  const read = p.params.map(([, t], i) => `      ${TYPES[t].java} a${i} = ${JAVA_READERS[t]};`).join("\n");
  const args = visible(p).map((_, i) => `a${i}`).join(", ");
  const plain = (type, value) => (type === "ListNode" || type === "TreeNode" ? `plain(${value})` : value);
  if (p.roundtrip) {
    const { encode, decode } = p.roundtrip;
    return { read, run: `\n        String text = new ${name}().${encode}(${args});\n        Object o = ${plain(p.returns, `new ${name}().${decode}(text)`)};` };
  }
  const invoke = `new ${name}().${p.fn}(${args})`;
  let run;
  if (p.inplace === "prefix") run = `int k = ${invoke};\n        Object o = Arrays.copyOf(a0, Math.max(0, Math.min(k, a0.length)));`;
  else if (p.inplace) run = `${invoke};\n        Object o = ${plain(p.params[0][1], "a0")};`;
  else if (p.returns === "node") run = `TreeNode n = ${invoke};\n        Object o = n == null ? null : (Object) n.val;`;
  else run = `Object o = ${plain(p.returns, invoke)};`;
  return { read: p.cycle ? `${read}\n      link(a0, a1);` : read, run: `\n        ${run}` };
}

function javaHarness(p) {
  const { read, run } = javaCase(p);
  return `
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
@SuppressWarnings("unchecked")
public class Main {
  static int[] ints(String s) {
    if (s.isEmpty()) return new int[0];
    String[] p = s.split(" ");
    int[] r = new int[p.length];
    for (int i = 0; i < r.length; i++) r[i] = Integer.parseInt(p[i]);
    return r;
  }
  static int[][] intGrid(BufferedReader in) throws IOException {
    int[][] r = new int[Integer.parseInt(in.readLine())][];
    for (int i = 0; i < r.length; i++) r[i] = ints(in.readLine());
    return r;
  }
  static String[] strings(BufferedReader in) throws IOException {
    String[] r = new String[Integer.parseInt(in.readLine())];
    for (int i = 0; i < r.length; i++) r[i] = in.readLine();
    return r;
  }
  static List<List<String>> stringGrid(BufferedReader in) throws IOException {
    int n = Integer.parseInt(in.readLine());
    List<List<String>> r = new ArrayList<>();
    for (int i = 0; i < n; i++) r.add(new ArrayList<>(Arrays.asList(strings(in))));
    return r;
  }
  static char[][] charGrid(BufferedReader in) throws IOException {
    char[][] r = new char[Integer.parseInt(in.readLine())][];
    for (int i = 0; i < r.length; i++) r[i] = in.readLine().toCharArray();
    return r;
  }
${usesNodes(p) ? JAVA_NODE_HELPERS : ""}
  static void quote(StringBuilder b, String s) {
    b.append('"');
    for (char c : s.toCharArray()) {
      if (c == '"' || c == '\\\\') b.append('\\\\').append(c);
      else if (c < 32 || c > 126) b.append(String.format("\\\\u%04x", (int) c));
      else b.append(c);
    }
    b.append('"');
  }
  static void json(StringBuilder b, Object o) {
    if (o == null) b.append("null");
    else if (o instanceof int[]) {
      b.append('[');
      int[] a = (int[]) o;
      for (int i = 0; i < a.length; i++) { if (i > 0) b.append(','); b.append(a[i]); }
      b.append(']');
    } else if (o instanceof char[]) {
      List<String> a = new ArrayList<>();
      for (char c : (char[]) o) a.add(String.valueOf(c));
      json(b, a);
    } else if (o instanceof Object[]) json(b, Arrays.asList((Object[]) o));
    else if (o instanceof Collection) {
      b.append('[');
      boolean first = true;
      for (Object x : (Collection<?>) o) { if (!first) b.append(','); first = false; json(b, x); }
      b.append(']');
    } else if (o instanceof Double && (((Double) o).isNaN() || ((Double) o).isInfinite())) quote(b, o.toString());
    else if (o instanceof Number || o instanceof Boolean) b.append(o);
    else quote(b, o.toString());
  }
  static String clean(Throwable e) {
    StringBuilder b = new StringBuilder(e.toString());
    int n = 0;
    for (StackTraceElement f : e.getStackTrace())
      if (f.getClassName().startsWith("${className(p)}") && n++ < 5) b.append("\\n  Line ").append(f.getLineNumber()).append(" in ").append(f.getMethodName());
    return b.toString();
  }
  static void run(String inputFile, String outFile) throws Exception {
    BufferedReader in = new BufferedReader(new InputStreamReader(new FileInputStream(inputFile), StandardCharsets.UTF_8));
    Writer out = new OutputStreamWriter(new FileOutputStream(outFile, true), StandardCharsets.UTF_8);
    PrintStream real = System.out;
    int cases = Integer.parseInt(in.readLine());
    for (int c = 0; c < cases; c++) {
${read}
      ByteArrayOutputStream log = new ByteArrayOutputStream();
      System.setOut(new PrintStream(log, true, "UTF-8"));
      StringBuilder b = new StringBuilder("{");
      long t0 = System.nanoTime();
      long t1;
      try {${run}
        t1 = System.nanoTime();
        StringBuilder value = new StringBuilder();
        json(value, o);
        b.append("\\"o\\":").append(value);
      } catch (Throwable e) {
        t1 = System.nanoTime();
        b.append("\\"e\\":");
        quote(b, clean(e));
      }
      System.setOut(real);
      String l = log.toString("UTF-8");
      b.append(",\\"t\\":").append((t1 - t0) / 1000000.0).append(",\\"l\\":");
      quote(b, l.length() > 20000 ? l.substring(0, 20000) : l);
      out.write(b.append("}\\n").toString());
      out.flush();
    }
  }
  public static void main(String[] a) throws Exception {
    // A large stack, so that deep but correct recursion does not overflow.
    Thread t = new Thread(null, () -> {
      try { run(a[0], a[1]); } catch (Exception e) { e.printStackTrace(); }
    }, "main", 512L << 20);
    t.start();
    t.join();
    System.exit(0);
  }
}
`;
}

// Java has no JSON parser, so testcases are written as plain lines.
function javaInput(p, cases) {
  const lines = [cases.length];
  const add = (type, v) => {
    if (type === "int[]" || type === "ListNode") lines.push(v.join(" "));
    else if (type === "TreeNode") lines.push(v.map(String).join(" "));
    else if (type === "char[]") lines.push(v.join(""));
    else if (type === "string[]") lines.push(v.length, ...v);
    else if (type === "int[][]" || type === "ListNode[]") lines.push(v.length, ...v.map((row) => row.join(" ")));
    else if (type === "char[][]") lines.push(v.length, ...v.map((row) => row.join("")));
    else if (type === "string[][]") {
      lines.push(v.length);
      for (const row of v) add("string[]", row);
    } else lines.push(v);
  };
  for (const args of cases) {
    if (p.design) {
      const [ops, lists] = args;
      lines.push(ops.length);
      ops.forEach((op, i) => {
        lines.push(op);
        const types = Object.values(i ? p.design.methods[op][0] : p.design.ctor);
        types.forEach((t, j) => add(t, lists[i][j]));
      });
    } else p.params.forEach(([, type], i) => add(type, args[i]));
  }
  return lines.join("\n") + "\n";
}

// The Java source files next to the user's class.
const javaFiles = (p) => ({
  "Main.java": javaHarness(p),
  ...(usesNodes(p) ? { "ListNode.java": JAVA_LIST_NODE, "TreeNode.java": JAVA_TREE_NODE } : {}),
});

module.exports = { starterCode, specOf, className, JS_HARNESS, PY_HARNESS, javaFiles, javaInput };
