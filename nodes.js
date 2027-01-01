// Linked list and tree helpers, shared by the server and the JavaScript harness.
class ListNode {
  constructor(val, next) {
    this.val = val === undefined ? 0 : val;
    this.next = next === undefined ? null : next;
  }
}
class TreeNode {
  constructor(val, left, right) {
    this.val = val === undefined ? 0 : val;
    this.left = left === undefined ? null : left;
    this.right = right === undefined ? null : right;
  }
}

function buildList(values) {
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function listValues(head) {
  const out = [];
  for (let n = head; n; n = n.next) {
    out.push(n.val);
    if (out.length > 200000) throw new Error("The returned linked list has a cycle");
  }
  return out;
}

// Trees use LeetCode's level-order form: [1,null,2] is a root with only a right child.
function buildTree(values) {
  if (!values.length || values[0] === null) return null;
  const root = new TreeNode(values[0]), queue = [root];
  for (let i = 1, q = 0; i < values.length && q < queue.length; q++) {
    for (const side of ["left", "right"]) {
      const v = values[i++];
      if (v !== null && v !== undefined) queue.push(queue[q][side] = new TreeNode(v));
    }
  }
  return root;
}

function treeValues(root) {
  const out = [], queue = [root || null];
  for (let q = 0; q < queue.length; q++) {
    const n = queue[q];
    out.push(n ? n.val : null);
    if (n) queue.push(n.left || null, n.right || null);
    if (out.length > 400000) throw new Error("The returned tree has a cycle");
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

function findNode(root, val) {
  const stack = [root];
  while (stack.length) {
    const n = stack.pop();
    if (!n) continue;
    if (n.val === val) return n;
    stack.push(n.left, n.right);
  }
  return null;
}

// Runs one testcase. spec: {types, returns, inplace, cycle, design, roundtrip}; target: function or class.
// The arguments must be a private copy, because solutions may change them.
function call(spec, target, args) {
  if (spec.design) {
    const [ops, lists] = args;
    const obj = new target(...lists[0]);
    return ops.map((op, i) => {
      const r = i ? obj[op](...lists[i]) : null;
      return r === undefined ? null : r;
    });
  }
  const read = { ListNode: buildList, "ListNode[]": (v) => v.map(buildList), TreeNode: buildTree };
  const write = { ListNode: listValues, TreeNode: treeValues, node: (n) => (n ? n.val : null) };
  const plain = (type, v) => (write[type] ? write[type](v) : v === undefined ? null : v);
  if (spec.roundtrip) {
    const { encode, decode } = spec.roundtrip, type = spec.types[0];
    const text = new target()[encode](read[type] ? read[type](args[0]) : args[0]);
    if (typeof text !== "string") throw new Error(encode + " must return a string");
    return plain(type, new target()[decode](text));
  }
  const real = [];
  spec.types.forEach((type, i) => {
    const v = args[i];
    if (type === "node") real.push(findNode(real[0], v));
    else real.push(read[type] ? read[type](v) : v);
  });
  if (spec.cycle) {
    const pos = real.pop();
    let tail = real[0], join = null;
    for (let i = 0; tail; i++, tail = tail.next) {
      if (i === pos) join = tail;
      if (!tail.next) {
        tail.next = join;
        break;
      }
    }
  }
  const out = target(...real);
  if (spec.inplace === "prefix") return real[0].slice(0, out);
  if (spec.inplace) return plain(spec.types[0], real[0]);
  return plain(spec.returns, out);
}

module.exports = { ListNode, TreeNode, buildList, buildTree, treeValues, call };
