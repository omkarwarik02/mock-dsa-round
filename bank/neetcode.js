// The NeetCode 150 questions that are not in the other bank files.
// Left out: Clone Graph (133) and Copy List with Random Pointer (138), which need special node types.
const { ListNode, TreeNode, treeValues, buildTree } = require("../nodes");
const { S, problem, ascending, rectangular } = require("./util");

const sameLength = (g) => (rectangular(g) ? undefined : "all rows must have the same non-zero length");
const edgesOk = (n, edges) => n >= 1 && edges.every((e) => e.length === 2 && e[0] !== e[1] && e.every((x) => x >= 0 && x < n));
const randomTree = (r, n) => Array.from({ length: n - 1 }, (_, i) => [r.int(0, i), i + 1]);

module.exports = [
  // ------------------------------------------------------------ Hashing, stack, search
  {
    n: 36, t: "Valid Sudoku", d: "M", p: ["Hashing", "Matrix Traversal"], tags: ["Matrix", "Hash Table"],
    fn: "isValidSudoku", args: { board: "char[][]" }, ret: "bool",
    about: "Check a partly filled 9 x 9 Sudoku <code>board</code>, where <code>.</code> is an empty cell. Return whether no digit from 1 to 9 is repeated in any row, column or 3 x 3 box. The board does not have to be solvable.",
    c: ["board is 9 x 9", "Cells are digits 1-9 or ."],
    s: [
      S(true, ["53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"].map((x) => [...x])),
      S(false, ["83..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"].map((x) => [...x])),
    ],
    h: () => {
      const empty = () => Array.from({ length: 9 }, () => [..."........."]);
      const put = (...cells) => {
        const g = empty();
        for (const [i, j, v] of cells) g[i][j] = v;
        return [g];
      };
      return [[empty()], put([0, 0, "1"], [0, 8, "1"]), put([0, 4, "2"], [8, 4, "2"]), put([3, 3, "5"], [5, 5, "5"]), put([2, 2, "5"], [3, 3, "5"])];
    },
    check: (g) => {
      if (g.length !== 9 || g.some((row) => row.length !== 9 || row.some((c) => !/[1-9.]/.test(c)))) return "the board must be 9 x 9 with digits 1-9 or .";
    },
    solve(board) {
      const seen = new Set();
      for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
          const c = board[i][j];
          if (c === ".") continue;
          const box = Math.floor(i / 3) * 3 + Math.floor(j / 3);
          for (const key of [`row ${i} ${c}`, `col ${j} ${c}`, `box ${box} ${c}`]) {
            if (seen.has(key)) return false;
            seen.add(key);
          }
        }
      }
      return true;
    },
    how: "Remember each digit per row, column and box. The box number is (row / 3) * 3 + column / 3 with whole-number division.",
    cost: "Time O(81), space O(81)",
  },
  {
    n: 271, t: "Encode and Decode Strings", d: "M", p: ["Hashing", "String Handling", "Design"], tags: ["String", "Design"],
    fn: "encode + decode", args: { strs: "string[]" }, ret: "string[]",
    roundtrip: { name: "Codec", encode: "encode", decode: "decode" },
    about: "Write <code>encode</code>, which turns a list of strings into one string, and <code>decode</code>, which turns that string back into the original list. The strings may contain any visible characters, including whatever separator you choose. The judge calls <code>decode(encode(strs))</code>, using a new object for each call.",
    c: ["0 ≤ strs.length ≤ 200", "0 ≤ strs[i].length ≤ 200"],
    s: [S(["neet", "code", "love", "you"], ["neet", "code", "love", "you"]), S(["we", "say", ":", "yes"], ["we", "say", ":", "yes"])],
    h: (r) => [[[]], [[""]], [["", ""]], [["4#abc", "#", "1#", ",", "\\", "\"", "|"]], [["a b", " ", "  "]], [Array.from({ length: 200 }, () => r.str(r.int(0, 200), "ab1#:,;/\\ "))]],
    solve: class Codec {
      encode(strs) {
        return strs.map((s) => `${s.length}#${s}`).join("");
      }
      decode(text) {
        const out = [];
        for (let i = 0; i < text.length;) {
          const mark = text.indexOf("#", i), end = mark + 1 + Number(text.slice(i, mark));
          out.push(text.slice(mark + 1, end));
          i = end;
        }
        return out;
      }
    },
    how: "Write each string as its length, a separator, and its text. The decoder reads the length first, so the text itself can contain anything.",
    cost: "Time O(total characters), space O(total characters)",
  },
  {
    n: 853, t: "Car Fleet", d: "M", p: ["Stack", "Monotonic Stack", "Sorting"], tags: ["Array", "Stack"],
    fn: "carFleet", args: { target: "int", position: "int[]", speed: "int[]" }, ret: "int",
    about: "Cars drive on a one-lane road towards mile <code>target</code>. Car <code>i</code> starts at <code>position[i]</code> with <code>speed[i]</code>. A car cannot overtake: when it catches up with another, both continue as one fleet at the slower speed. Catching up exactly at the target also counts. Return how many fleets arrive.",
    c: ["1 ≤ number of cars ≤ 10⁴", "0 ≤ position[i] < target ≤ 10⁶, all different", "1 ≤ speed[i] ≤ 10⁴"],
    s: [S(3, 12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3]), S(1, 10, [3], [3]), S(1, 100, [0, 2, 4], [4, 2, 1])],
    h: (r) => [[10, [6, 8], [3, 2]], [10, [0, 4, 2], [2, 1, 3]], [1000000, r.distinct(10000).map((x) => x * 99), r.ints(10000, 1, 10000)]],
    check: (t, p, s) => {
      if (p.length !== s.length || new Set(p).size !== p.length || p.some((x) => x < 0 || x >= t) || s.some((x) => x < 1)) return "positions must be different and below target, and speeds positive";
    },
    solve(target, position, speed) {
      const cars = position.map((p, i) => [p, (target - p) / speed[i]]).sort((a, b) => b[0] - a[0]);
      let fleets = 0, slowest = 0;
      for (const [, time] of cars) {
        if (time > slowest) {
          fleets++;
          slowest = time;
        }
      }
      return fleets;
    },
    how: "Sort cars from closest to farthest from the target and compute arrival times. A car that needs longer than the fleet ahead forms a new fleet; otherwise it joins.",
    cost: "Time O(n log n), space O(n)",
  },
  {
    n: 981, t: "Time Based Key-Value Store", d: "M", p: ["Binary Search", "Design", "Hashing"], tags: ["Hash Table", "Design"],
    design: { name: "TimeMap", ctor: {}, methods: { set: [{ key: "string", value: "string", timestamp: "int" }, "void"], get: [{ key: "string", timestamp: "int" }, "string"] } },
    about: "Design a store that remembers old values. <code>set(key, value, timestamp)</code> saves a value; timestamps only ever increase. <code>get(key, timestamp)</code> returns the value saved for the key at the latest time that is not after <code>timestamp</code>, or <code>\"\"</code> if there is none.",
    c: ["At most 2 · 10⁴ calls", "Timestamps of set are strictly increasing"],
    s: [S([null, null, "bar", "bar", null, "bar2", "bar2"], ["TimeMap", "set", "get", "get", "set", "get", "get"], [[], ["foo", "bar", 1], ["foo", 1], ["foo", 3], ["foo", "bar2", 4], ["foo", 4], ["foo", 5]])],
    h: (r) => {
      const ops = ["TimeMap"], args = [[]];
      for (let i = 1; i <= 10000; i++) {
        ops.push("set", "get");
        args.push([r.str(1, "ab"), r.str(4), i * 10], [r.str(1, "abc"), r.int(1, i * 10)]);
      }
      return [[["TimeMap", "get", "set", "get", "get"], [[], ["a", 1], ["a", "x", 5], ["a", 4], ["a", 6]]], [ops, args]];
    },
    solve: class TimeMap {
      constructor() {
        this.data = new Map();
      }
      set(key, value, timestamp) {
        if (!this.data.has(key)) this.data.set(key, []);
        this.data.get(key).push([timestamp, value]);
      }
      get(key, timestamp) {
        const list = this.data.get(key) || [];
        let l = 0, r = list.length;
        while (l < r) {
          const mid = (l + r) >> 1;
          if (list[mid][0] <= timestamp) l = mid + 1;
          else r = mid;
        }
        return l ? list[l - 1][1] : "";
      }
    },
    how: "Keep a list of [time, value] per key. It is already sorted, so binary search for the last time that is not after the query.",
    cost: "Time O(1) for set, O(log n) for get. Space O(n)",
  },
  {
    n: 4, t: "Median of Two Sorted Arrays", d: "H", p: ["Binary Search"], tags: ["Array"],
    fn: "findMedianSortedArrays", args: { nums1: "int[]", nums2: "int[]" }, ret: "double",
    about: "Return the median of all numbers in two sorted arrays together. With an even count, the median is the average of the two middle numbers. Aim for <code>O(log(m + n))</code> time.",
    c: ["0 ≤ length of each array ≤ 1000", "At least one number in total"],
    s: [S(2, [1, 3], [2]), S(2.5, [1, 2], [3, 4])],
    h: (r) => [[[], [1]], [[2], []], [[1, 1], [1, 1]], [[1, 2, 3], [10, 20]], [r.sorted(1000, -99999, 99999), r.sorted(999, -99999, 99999)], [r.sorted(1000, 0, 9), r.sorted(10, 50, 90)]],
    check: (a, b) => {
      if (!ascending(a) || !ascending(b) || !(a.length + b.length)) return "both arrays must be sorted and not both empty";
    },
    solve(nums1, nums2) {
      const [a, b] = nums1.length <= nums2.length ? [nums1, nums2] : [nums2, nums1];
      const half = (a.length + b.length + 1) >> 1;
      let l = 0, r = a.length;
      for (;;) {
        const i = (l + r) >> 1, j = half - i;
        const aLeft = a[i - 1] ?? -Infinity, aRight = a[i] ?? Infinity;
        const bLeft = b[j - 1] ?? -Infinity, bRight = b[j] ?? Infinity;
        if (aLeft > bRight) r = i - 1;
        else if (bLeft > aRight) l = i + 1;
        else if ((a.length + b.length) % 2) return Math.max(aLeft, bLeft);
        else return (Math.max(aLeft, bLeft) + Math.min(aRight, bRight)) / 2;
      }
    },
    how: "Binary search for a cut in the shorter array. Together with the matching cut in the other one, everything on the left must be at most everything on the right.",
    cost: "Time O(log(min(m, n))), space O(1)",
  },

  // ------------------------------------------------------------ Linked list
  {
    n: 143, t: "Reorder List", d: "M", p: ["Linked List", "Fast & Slow Pointers"], tags: ["Linked List"],
    fn: "reorderList", args: { head: "ListNode" }, ret: "void", inplace: true,
    about: "Reorder the linked list in place from <code>1, 2, 3, ..., n</code> to first, last, second, second to last, and so on. Change links, not values. Do not return anything.",
    c: ["1 ≤ number of nodes ≤ 5 · 10⁴"],
    s: [S([1, 4, 2, 3], [1, 2, 3, 4]), S([1, 5, 2, 4, 3], [1, 2, 3, 4, 5])],
    h: (r) => [[[1]], [[1, 2]], [r.ints(50000, 1, 1000)], [r.ints(49999, 1, 1000)]],
    check: (a) => (a.length ? undefined : "the list must not be empty"),
    solve(head) {
      let slow = head, fast = head;
      while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
      }
      let back = null, node = slow.next;
      slow.next = null;
      while (node) [node.next, back, node] = [back, node, node.next];
      let front = head;
      while (back) {
        const a = front.next, b = back.next;
        front.next = back;
        back.next = a;
        front = a;
        back = b;
      }
    },
    how: "Find the middle, reverse the second half, then weave both halves together.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 25, t: "Reverse Nodes in k-Group", d: "H", p: ["Linked List"], tags: ["Linked List"],
    fn: "reverseKGroup", args: { head: "ListNode", k: "int" }, ret: "ListNode",
    about: "Reverse the linked list in groups of <code>k</code> nodes and return the head. If fewer than <code>k</code> nodes are left at the end, they keep their order. Change links, not values.",
    c: ["1 ≤ k ≤ number of nodes ≤ 5000"],
    s: [S([2, 1, 4, 3, 5], [1, 2, 3, 4, 5], 2), S([3, 2, 1, 4, 5], [1, 2, 3, 4, 5], 3)],
    h: (r) => [[[1], 1], [[1, 2], 2], [r.ints(5000, 0, 1000), 7], [r.ints(5000, 0, 1000), 5000], [r.ints(100, 0, 9), 1]],
    check: (a, k) => {
      if (k < 1 || k > a.length) return "k must be between 1 and the number of nodes";
    },
    solve(head, k) {
      const dummy = new ListNode(0, head);
      let before = dummy;
      for (;;) {
        let last = before;
        for (let i = 0; i < k && last; i++) last = last.next;
        if (!last) return dummy.next;
        const first = before.next, after = last.next;
        let prev = after, node = first;
        while (node !== after) [node.next, prev, node] = [prev, node, node.next];
        before.next = last;
        before = first;
      }
    },
    how: "Check that k nodes remain, reverse that block, connect it on both sides, and continue after it.",
    cost: "Time O(n), space O(1)",
  },

  // ------------------------------------------------------------ Trees
  {
    n: 572, t: "Subtree of Another Tree", d: "E", p: ["Tree DFS"], tags: ["Tree"],
    fn: "isSubtree", args: { root: "TreeNode", subRoot: "TreeNode" }, ret: "bool",
    about: "Return whether some node of the tree <code>root</code>, together with everything below it, is identical to the tree <code>subRoot</code>.",
    c: ["1 ≤ nodes in root ≤ 2000", "1 ≤ nodes in subRoot ≤ 1000"],
    s: [S(true, [3, 4, 5, 1, 2], [4, 1, 2]), S(false, [3, 4, 5, 1, 2, null, null, null, null, 0], [4, 1, 2])],
    h: (r) => {
      const t = r.tree(2000, 0, 3), root = buildTree(t);
      return [[[1], [1]], [[1, 1], [1]], [[1, 2], [2, 1]], [t, treeValues(root.left || root.right)], [t, r.tree(900, 0, 3)]];
    },
    check: (a, b) => {
      if (!a.length || !b.length) return "both trees must have at least one node";
    },
    solve(root, subRoot) {
      const same = (a, b) => (!a || !b ? a === b : a.val === b.val && same(a.left, b.left) && same(a.right, b.right));
      const find = (n) => Boolean(n) && (same(n, subRoot) || find(n.left) || find(n.right));
      return find(root);
    },
    how: "At every node, run the Same Tree check against subRoot.",
    cost: "Time O(m · n), space O(height)",
  },
  {
    n: 1448, t: "Count Good Nodes in Binary Tree", d: "M", p: ["Tree DFS"], tags: ["Tree"],
    fn: "goodNodes", args: { root: "TreeNode" }, ret: "int",
    about: "A node is good if no node on the path from the root to it has a larger value. Return the number of good nodes.",
    c: ["1 ≤ number of nodes ≤ 5000"],
    s: [S(4, [3, 1, 4, 3, null, 1, 5]), S(3, [3, 3, null, 4, 2]), S(1, [1])],
    h: (r) => [[[-5, -6, -4]], [[2, 2, 2]], [r.tree(5000, -9999, 9999)]],
    check: (t) => (t.length ? undefined : "the tree must not be empty"),
    solve(root) {
      const count = (n, max) => {
        if (!n) return 0;
        const top = Math.max(max, n.val);
        return (n.val >= max ? 1 : 0) + count(n.left, top) + count(n.right, top);
      };
      return count(root, -Infinity);
    },
    how: "DFS that passes down the largest value seen so far. A node is good if its value is at least that.",
    cost: "Time O(n), space O(height)",
  },
  {
    n: 105, t: "Construct Binary Tree from Preorder and Inorder Traversal", d: "M", p: ["Tree DFS", "Hashing"], tags: ["Tree", "Array", "Hash Table"],
    fn: "buildTree", args: { preorder: "int[]", inorder: "int[]" }, ret: "TreeNode",
    about: "<code>preorder</code> and <code>inorder</code> are the two traversals of the same binary tree, whose values are all different. Rebuild the tree and return its root.",
    c: ["1 ≤ number of nodes ≤ 3000", "All values are different"],
    s: [S([3, 9, 20, null, null, 15, 7], [3, 9, 20, 15, 7], [9, 3, 15, 20, 7]), S([-1], [-1], [-1])],
    h: (r) => {
      const walk = (values) => {
        const pre = [], ino = [];
        const go = (n) => {
          if (!n) return;
          pre.push(n.val);
          go(n.left);
          ino.push(n.val);
          go(n.right);
        };
        go(buildTree(values));
        return [pre, ino];
      };
      const line = Array.from({ length: 1000 }, (_, i) => i);
      return [walk([1, 2]), walk([1, null, 2]), walk(r.uniqueTree(3000)), [line, [...line].reverse()]];
    },
    check: (pre, ino) => {
      const at = new Map(ino.map((x, i) => [x, i])), message = "these are not two traversals of one tree with different values";
      if (at.size !== ino.length || pre.length !== ino.length) return message;
      let next = 0;
      const go = (l, r) => {
        if (l > r) return true;
        const i = at.get(pre[next++]);
        return i >= l && i <= r && go(l, i - 1) && go(i + 1, r);
      };
      if (!go(0, ino.length - 1)) return message;
    },
    solve(preorder, inorder) {
      const at = new Map(inorder.map((x, i) => [x, i]));
      let next = 0;
      const build = (l, r) => {
        if (l > r) return null;
        const node = new TreeNode(preorder[next++]), i = at.get(node.val);
        node.left = build(l, i - 1);
        node.right = build(i + 1, r);
        return node;
      };
      return build(0, inorder.length - 1);
    },
    how: "The next preorder value is the root. Its position in inorder separates the left from the right subtree. A map finds that position at once.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 297, t: "Serialize and Deserialize Binary Tree", d: "H", p: ["Tree BFS", "Tree DFS", "Design"], tags: ["Tree", "Design"],
    fn: "serialize + deserialize", args: { root: "TreeNode" }, ret: "TreeNode",
    roundtrip: { name: "Codec", encode: "serialize", decode: "deserialize" },
    about: "Write <code>serialize</code>, which turns a binary tree into a string, and <code>deserialize</code>, which rebuilds the tree from that string. You choose the format. The judge calls <code>deserialize(serialize(root))</code>, using a new object for each call.",
    c: ["0 ≤ number of nodes ≤ 5000", "-1000 ≤ value ≤ 1000"],
    s: [S([1, 2, 3, null, null, 4, 5], [1, 2, 3, null, null, 4, 5]), S([], [])],
    h: (r) => [[[-7]], [[1, null, 2, null, 3]], [[1, 1, null, 1]], [r.tree(5000, -1000, 1000)]],
    solve: class Codec {
      serialize(root) {
        const out = [];
        const walk = (n) => {
          out.push(n ? n.val : "#");
          if (!n) return;
          walk(n.left);
          walk(n.right);
        };
        walk(root);
        return out.join(",");
      }
      deserialize(data) {
        const parts = data.split(",");
        let i = 0;
        const build = () => {
          const x = parts[i++];
          if (x === "#") return null;
          const node = new TreeNode(Number(x));
          node.left = build();
          node.right = build();
          return node;
        };
        return build();
      }
    },
    how: "Write the preorder traversal with a marker for missing children. Reading it in the same order rebuilds the tree without ambiguity.",
    cost: "Time O(n), space O(n)",
  },

  // ------------------------------------------------------------ Tries
  {
    n: 211, t: "Design Add and Search Words Data Structure", d: "M", p: ["Design", "Backtracking"], tags: ["Trie", "String", "Design"],
    design: { name: "WordDictionary", ctor: {}, methods: { addWord: [{ word: "string" }, "void"], search: [{ word: "string" }, "bool"] } },
    about: "Design a word list. <code>addWord(word)</code> stores a word. <code>search(word)</code> tells whether a stored word matches, where a dot <code>.</code> in the search word stands for any single letter.",
    c: ["1 ≤ word.length ≤ 25", "At most 10⁴ calls"],
    s: [S([null, null, null, null, false, true, true, true], ["WordDictionary", "addWord", "addWord", "addWord", "search", "search", "search", "search"], [[], ["bad"], ["dad"], ["mad"], ["pad"], ["bad"], [".ad"], ["b.."]])],
    h: (r) => {
      const ops = ["WordDictionary"], args = [[]];
      for (let i = 0; i < 5000; i++) {
        ops.push("addWord", "search");
        args.push([r.str(r.int(1, 8), "abcde")], [r.str(r.int(1, 8), "abcde.")]);
      }
      return [[["WordDictionary", "search", "addWord", "search", "search", "search"], [[], ["a"], ["a"], ["."], [".."], ["a."]]], [ops, args]];
    },
    solve: class WordDictionary {
      constructor() {
        this.root = {};
      }
      addWord(word) {
        let node = this.root;
        for (const c of word) node = node[c] = node[c] || {};
        node.end = true;
      }
      search(word, i = 0, node = this.root) {
        if (i === word.length) return Boolean(node.end);
        if (word[i] !== ".") return Boolean(node[word[i]]) && this.search(word, i + 1, node[word[i]]);
        return Object.keys(node).some((c) => c !== "end" && this.search(word, i + 1, node[c]));
      }
    },
    how: "Store words in a trie. A normal letter follows one branch; a dot tries all children.",
    cost: "Time O(length) for add and for search without dots; each dot branches up to 26 ways",
  },
  {
    n: 212, t: "Word Search II", d: "H", p: ["Backtracking", "Matrix Traversal"], tags: ["Trie", "Matrix", "Recursion"],
    fn: "findWords", args: { board: "char[][]", words: "string[]" }, ret: "string[]", compare: "unordered",
    about: "Return every word of <code>words</code> that can be read in <code>board</code> by moving between horizontally or vertically neighbouring cells. A cell may be used only once per word. All words are different. Any order is accepted.",
    c: ["1 ≤ rows, columns ≤ 12", "1 ≤ words.length ≤ 3000", "1 ≤ words[i].length ≤ 10"],
    s: [S(["eat", "oath"], [[..."oaan"], [..."etae"], [..."ihkr"], [..."iflv"]], ["oath", "pea", "eat", "rain"]), S([], [["a", "b"], ["c", "d"]], ["abcb"])],
    h: (r) => [[[["a"]], ["a"]], [[["a", "a"]], ["aaa"]],
      [Array.from({ length: 12 }, () => [...r.str(12, "abcd")]), [...new Set(Array.from({ length: 3000 }, () => r.str(r.int(2, 8), "abcd")))]],
      [new Array(12).fill([..."aaaaaaaaaaaa"]), ["aaaaaaab", "baaaaaaa", "aaaa"]]],
    check: (g, w) => sameLength(g) || (g.length > 12 || g[0].length > 12 || w.some((x) => !x || x.length > 10) || new Set(w).size !== w.length ? "use at most 12 x 12 cells and different words of 1 to 10 letters" : undefined),
    solve(board, words) {
      const root = {}, out = [];
      for (const w of words) {
        let node = root;
        for (const c of w) node = node[c] = node[c] || {};
        node.word = w;
      }
      const go = (i, j, parent) => {
        const c = board[i] && board[i][j], node = c && parent[c];
        if (!node) return;
        if (node.word) {
          out.push(node.word);
          delete node.word;
        }
        board[i][j] = "";
        go(i + 1, j, node);
        go(i - 1, j, node);
        go(i, j + 1, node);
        go(i, j - 1, node);
        board[i][j] = c;
        if (!Object.keys(node).length) delete parent[c];
      };
      for (let i = 0; i < board.length; i++) for (let j = 0; j < board[0].length; j++) go(i, j, root);
      return out;
    },
    how: "Put all words in a trie and walk the board and the trie together. Remove found words and empty branches so nothing is searched twice.",
    cost: "Time O(m · n · 3ᴸ) for word length L, space O(total letters)",
  },

  // ------------------------------------------------------------ Heap
  {
    n: 621, t: "Task Scheduler", d: "M", p: ["Heap / Top K", "Greedy"], tags: ["Array", "Heap", "Hash Table"],
    fn: "leastInterval", args: { tasks: "char[]", n: "int" }, ret: "int",
    about: "Each letter in <code>tasks</code> is a task that takes one time unit, and tasks may run in any order. Between two tasks with the same letter there must be at least <code>n</code> time units, filled with other tasks or idling. Return the smallest total time.",
    c: ["1 ≤ tasks.length ≤ 10⁴", "0 ≤ n ≤ 100", "Uppercase English letters"],
    s: [S(8, [..."AAABBB"], 2), S(6, [..."ACABDB"], 1), S(10, [..."AAABBB"], 3)],
    h: (r) => [[["A"], 100], [[..."AAABBB"], 0], [[..."AAAAAABCDEFG"], 2], [[...r.str(10000, "ABCDEFGH")], 30]],
    check: (t, n) => {
      if (n < 0 || n > 100) return "n must be between 0 and 100";
    },
    solve(tasks, n) {
      const count = {};
      for (const t of tasks) count[t] = (count[t] || 0) + 1;
      const most = Math.max(...Object.values(count));
      const ties = Object.values(count).filter((c) => c === most).length;
      return Math.max(tasks.length, (most - 1) * (n + 1) + ties);
    },
    how: "The most frequent task sets the frame: (most - 1) blocks of n + 1 slots, plus one slot for each task that is equally frequent. With enough other tasks there is no idling. Simulating with a max-heap also works.",
    cost: "Time O(n), space O(26)",
  },
  {
    n: 355, t: "Design Twitter", d: "M", p: ["Design", "Heap / Top K", "Hashing"], tags: ["Design", "Hash Table", "Heap"],
    design: { name: "Twitter", ctor: {}, methods: { postTweet: [{ userId: "int", tweetId: "int" }, "void"], getNewsFeed: [{ userId: "int" }, "int[]"], follow: [{ followerId: "int", followeeId: "int" }, "void"], unfollow: [{ followerId: "int", followeeId: "int" }, "void"] } },
    about: "Design a small social network. <code>postTweet(userId, tweetId)</code> posts a tweet. <code>getNewsFeed(userId)</code> returns the ids of the 10 newest tweets by the user and everyone they follow, newest first. <code>follow</code> and <code>unfollow</code> change whom a user follows. Users never follow themselves.",
    c: ["At most 6000 calls", "All tweet ids are different"],
    s: [S([null, null, [5], null, null, [6, 5], null, [5]], ["Twitter", "postTweet", "getNewsFeed", "follow", "postTweet", "getNewsFeed", "unfollow", "getNewsFeed"], [[], [1, 5], [1], [1, 2], [2, 6], [1], [1, 2], [1]])],
    h: (r) => {
      const ops = ["Twitter"], args = [[]];
      for (let i = 0; i < 1500; i++) {
        const a = r.int(1, 30), b = (a + r.int(0, 28)) % 30 + 1;
        ops.push("postTweet", "follow", "getNewsFeed");
        args.push([r.int(1, 30), i], [a, b === a ? (a % 30) + 1 : b], [r.int(1, 30)]);
        if (i % 3 === 0) {
          ops.push("unfollow");
          args.push([a, (a % 30) + 1]);
        }
      }
      return [[["Twitter", "getNewsFeed", "unfollow"], [[], [1], [1, 2]]], [ops, args]];
    },
    solve: class Twitter {
      constructor() {
        this.tweets = [];
        this.following = new Map();
      }
      postTweet(userId, tweetId) {
        this.tweets.push([userId, tweetId]);
      }
      getNewsFeed(userId) {
        const sources = this.following.get(userId) || new Set(), feed = [];
        for (let i = this.tweets.length - 1; i >= 0 && feed.length < 10; i--) {
          const [author, id] = this.tweets[i];
          if (author === userId || sources.has(author)) feed.push(id);
        }
        return feed;
      }
      follow(followerId, followeeId) {
        if (!this.following.has(followerId)) this.following.set(followerId, new Set());
        this.following.get(followerId).add(followeeId);
      }
      unfollow(followerId, followeeId) {
        const set = this.following.get(followerId);
        if (set) set.delete(followeeId);
      }
    },
    how: "This version scans one global list from the newest tweet. Better for many tweets: keep a list per user and merge the lists of followed users with a max-heap by time.",
    cost: "With a heap: time O(followed users + 10 log) per feed, space O(tweets + follows)",
  },

  // ------------------------------------------------------------ Backtracking
  {
    n: 40, t: "Combination Sum II", d: "M", p: ["Backtracking"], tags: ["Array", "Recursion"],
    fn: "combinationSum2", args: { candidates: "int[]", target: "int" }, ret: "int[][]", compare: "groups", lists: true,
    about: "Return all different combinations of numbers from <code>candidates</code> that add up to <code>target</code>. Each element may be used at most once, and <code>candidates</code> may contain duplicates. No combination may appear twice. Any order is accepted.",
    c: ["1 ≤ candidates.length ≤ 30", "1 ≤ candidates[i] ≤ 50", "1 ≤ target ≤ 30"],
    s: [S([[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]], [10, 1, 2, 7, 6, 1, 5], 8), S([[1, 2, 2], [5]], [2, 5, 2, 1, 2], 5)],
    h: () => [[[3], 2], [[1, 1, 1, 1], 2], [new Array(30).fill(1), 27], [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2, 3, 4, 5], 20]],
    check: (a, t) => {
      if (a.length > 30 || a.some((x) => x < 1) || t < 1 || t > 30) return "use at most 30 positive candidates and a target between 1 and 30";
    },
    solve(candidates, target) {
      const a = [...candidates].sort((x, y) => x - y), out = [], path = [];
      const go = (start, left) => {
        if (left === 0) return out.push([...path]);
        for (let i = start; i < a.length && a[i] <= left; i++) {
          if (i > start && a[i] === a[i - 1]) continue;
          path.push(a[i]);
          go(i + 1, left - a[i]);
          path.pop();
        }
      };
      go(0, target);
      return out;
    },
    how: "Sort, then backtrack. Move to i + 1 after using an element, and skip equal values at the same depth.",
    cost: "Time O(2ⁿ) worst case, space O(n)",
  },
  {
    n: 131, t: "Palindrome Partitioning", d: "M", p: ["Backtracking", "String Handling"], tags: ["String", "Recursion"],
    fn: "partition", args: { s: "string" }, ret: "string[][]", compare: "unordered",
    about: "Return every way to cut <code>s</code> into pieces so that each piece reads the same in both directions. The pieces must stay in order; the ways may be in any order.",
    c: ["1 ≤ s.length ≤ 12", "Lowercase English letters"],
    s: [S([["a", "a", "b"], ["aa", "b"]], "aab"), S([["a"]], "a")],
    h: () => [["efe"], ["abcd"], ["abbab"], ["a".repeat(12)]],
    check: (s) => {
      if (!s || s.length > 12) return "use 1 to 12 letters";
    },
    solve(s) {
      const out = [], path = [];
      const go = (start) => {
        if (start === s.length) return out.push([...path]);
        for (let end = start + 1; end <= s.length; end++) {
          const piece = s.slice(start, end);
          if (piece !== [...piece].reverse().join("")) continue;
          path.push(piece);
          go(end);
          path.pop();
        }
      };
      go(0);
      return out;
    },
    how: "Try every palindromic piece at the front, then split the rest in the same way.",
    cost: "Time O(n · 2ⁿ), space O(n) besides the output",
  },

  // ------------------------------------------------------------ Graphs
  {
    n: 417, t: "Pacific Atlantic Water Flow", d: "M", p: ["Graph BFS / DFS", "Matrix Traversal"], tags: ["Graph", "Matrix"],
    fn: "pacificAtlantic", args: { heights: "int[][]" }, ret: "int[][]", compare: "unordered", lists: true,
    about: "<code>heights</code> is an island map. The Pacific touches its top and left edges, the Atlantic its bottom and right edges. Water flows to horizontally or vertically neighbouring cells that are not higher. Return all cells <code>[row, column]</code> from which water can reach both oceans, in any order.",
    c: ["1 ≤ rows, columns ≤ 60"],
    s: [S([[0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0]], [[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]]), S([[0, 0]], [[1]])],
    h: (r) => [[[[1, 1], [1, 1]]], [[[1, 2, 3]]], [r.grid(60, 60, 0, 5)], [new Array(50).fill(new Array(50).fill(0))]],
    check: sameLength,
    solve(heights) {
      const m = heights.length, n = heights[0].length;
      const climb = (starts) => {
        const seen = new Set(starts.map(([i, j]) => i * n + j)), stack = starts;
        while (stack.length) {
          const [i, j] = stack.pop();
          for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
            if (a < 0 || b < 0 || a >= m || b >= n || seen.has(a * n + b) || heights[a][b] < heights[i][j]) continue;
            seen.add(a * n + b);
            stack.push([a, b]);
          }
        }
        return seen;
      };
      const rows = [...Array(m).keys()], cols = [...Array(n).keys()];
      const pacific = climb([...rows.map((i) => [i, 0]), ...cols.map((j) => [0, j])]);
      const atlantic = climb([...rows.map((i) => [i, n - 1]), ...cols.map((j) => [m - 1, j])]);
      return [...pacific].filter((x) => atlantic.has(x)).map((x) => [Math.floor(x / n), x % n]);
    },
    how: "Go backwards: from each ocean's edge, walk to cells that are at least as high. The answer is the overlap of both searches.",
    cost: "Time O(m · n), space O(m · n)",
  },
  {
    n: 130, t: "Surrounded Regions", d: "M", p: ["Graph BFS / DFS", "Matrix Traversal"], tags: ["Graph", "Matrix"],
    fn: "solve", args: { board: "char[][]" }, ret: "void", inplace: true,
    about: "<code>board</code> contains <code>X</code> and <code>O</code>. A region is a group of <code>O</code> cells connected horizontally or vertically. Change every region that does not touch the board's edge to <code>X</code>, in place. Do not return anything.",
    c: ["1 ≤ rows, columns ≤ 60"],
    s: [S([[..."XXXX"], [..."XXXX"], [..."XXXX"], [..."XOXX"]], [[..."XXXX"], [..."XOOX"], [..."XXOX"], [..."XOXX"]]), S([["X"]], [["X"]])],
    h: (r) => [[[["O"]]], [[[..."OOO"], [..."OOO"], [..."OOO"]]], [[[..."XXX"], [..."XOX"], [..."XXX"]]], [Array.from({ length: 60 }, () => [...r.str(60, "XO")])]],
    check: (g) => sameLength(g) || (g.flat().some((c) => c !== "X" && c !== "O") ? "cells must be X or O" : undefined),
    solve(board) {
      const m = board.length, n = board[0].length;
      const keep = (i, j) => {
        if (!board[i] || board[i][j] !== "O") return;
        board[i][j] = "safe";
        keep(i + 1, j);
        keep(i - 1, j);
        keep(i, j + 1);
        keep(i, j - 1);
      };
      for (let i = 0; i < m; i++) {
        keep(i, 0);
        keep(i, n - 1);
      }
      for (let j = 0; j < n; j++) {
        keep(0, j);
        keep(m - 1, j);
      }
      for (const row of board) row.forEach((c, j) => {
        row[j] = c === "safe" ? "O" : "X";
      });
    },
    how: "Mark every O that is reachable from the edge as safe. Afterwards, turn all other O cells into X and restore the safe ones.",
    cost: "Time O(m · n), space O(m · n)",
  },
  {
    n: 286, t: "Walls and Gates", d: "M", p: ["Graph BFS / DFS", "Matrix Traversal"], tags: ["Graph", "Matrix", "Queue"],
    fn: "wallsAndGates", args: { rooms: "int[][]" }, ret: "void", inplace: true,
    about: "In <code>rooms</code>, <code>-1</code> is a wall, <code>0</code> a gate and <code>2147483647</code> an empty room. Replace each empty room by its distance to the nearest gate, moving horizontally or vertically. Leave rooms that cannot reach a gate unchanged. Work in place and do not return anything.",
    c: ["1 ≤ rows, columns ≤ 100"],
    s: [S([[3, -1, 0, 1], [2, 2, 1, -1], [1, -1, 2, -1], [0, -1, 3, 4]], [[2147483647, -1, 0, 2147483647], [2147483647, 2147483647, 2147483647, -1], [2147483647, -1, 2147483647, -1], [0, -1, 2147483647, 2147483647]]), S([[-1]], [[-1]])],
    h: (r) => [[[[2147483647]]], [[[0, 2147483647, 2147483647, 0]]], [r.grid(100, 100, 0, 60).map((row) => row.map((x) => (x === 0 ? 0 : x < 15 ? -1 : 2147483647)))]],
    check: (g) => sameLength(g) || (g.flat().some((x) => x !== -1 && x !== 0 && x !== 2147483647) ? "cells must be -1, 0 or 2147483647" : undefined),
    solve(rooms) {
      const queue = [];
      rooms.forEach((row, i) => row.forEach((x, j) => {
        if (x === 0) queue.push([i, j]);
      }));
      for (const [i, j] of queue) {
        for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
          if (rooms[a] && rooms[a][b] === 2147483647) {
            rooms[a][b] = rooms[i][j] + 1;
            queue.push([a, b]);
          }
        }
      }
    },
    how: "Multi-source BFS from all gates at once. The first visit to a room gives its shortest distance.",
    cost: "Time O(m · n), space O(m · n)",
  },
  {
    n: 323, t: "Number of Connected Components in an Undirected Graph", d: "M", p: ["Union Find", "Graph BFS / DFS"], tags: ["Graph"],
    fn: "countComponents", args: { n: "int", edges: "int[][]" }, ret: "int",
    about: "An undirected graph has nodes <code>0..n-1</code> and the given <code>edges</code>. Return the number of connected parts.",
    c: ["1 ≤ n ≤ 2000", "0 ≤ edges.length ≤ 5000"],
    s: [S(2, 5, [[0, 1], [1, 2], [3, 4]]), S(1, 5, [[0, 1], [1, 2], [2, 3], [3, 4]])],
    h: (r) => [[1, []], [4, []], [2000, randomTree(r, 1500)], [2000, r.ints(1000, 0, 998).map((a) => [a, a + r.int(1, 1000)])]],
    check: (n, e) => (edgesOk(n, e) ? undefined : "edges must connect two different nodes between 0 and n - 1"),
    solve(n, edges) {
      const parent = Array.from({ length: n }, (_, i) => i);
      const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
      for (const [a, b] of edges) {
        if (find(a) === find(b)) continue;
        parent[find(a)] = find(b);
        n--;
      }
      return n;
    },
    how: "Start with n parts. Every edge that joins two different parts lowers the count by one. Counting DFS runs also works.",
    cost: "Time O(n + e), space O(n)",
  },
  {
    n: 261, t: "Graph Valid Tree", d: "M", p: ["Union Find", "Graph BFS / DFS"], tags: ["Graph"],
    fn: "validTree", args: { n: "int", edges: "int[][]" }, ret: "bool",
    about: "An undirected graph has nodes <code>0..n-1</code> and the given <code>edges</code>, without repeated edges. Return whether it is a tree: connected and without cycles.",
    c: ["1 ≤ n ≤ 2000", "0 ≤ edges.length ≤ 5000"],
    s: [S(true, 5, [[0, 1], [0, 2], [0, 3], [1, 4]]), S(false, 5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]])],
    h: (r) => [[1, []], [2, []], [4, [[0, 1], [1, 2], [2, 0]]], [2000, randomTree(r, 2000)], [2000, randomTree(r, 1999)]],
    check: (n, e) => (edgesOk(n, e) ? undefined : "edges must connect two different nodes between 0 and n - 1"),
    solve(n, edges) {
      if (edges.length !== n - 1) return false;
      const parent = Array.from({ length: n }, (_, i) => i);
      const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
      for (const [a, b] of edges) {
        if (find(a) === find(b)) return false;
        parent[find(a)] = find(b);
      }
      return true;
    },
    how: "A tree has exactly n - 1 edges. With that number, having no cycle already means it is connected.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 127, t: "Word Ladder", d: "H", p: ["Graph BFS / DFS", "Shortest Path"], tags: ["Graph", "String", "Queue"],
    fn: "ladderLength", args: { beginWord: "string", endWord: "string", wordList: "string[]" }, ret: "int",
    about: "Change <code>beginWord</code> into <code>endWord</code> one letter at a time, where every word after the first must be in <code>wordList</code>. Return the number of words in the shortest such chain, counting both ends, or <code>0</code> if none exists. All words have the same length.",
    c: ["1 ≤ word length ≤ 10", "1 ≤ wordList.length ≤ 3000", "Lowercase English letters"],
    s: [S(5, "hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]), S(0, "hit", "cog", ["hot", "dot", "dog", "lot", "log"])],
    h: (r) => {
      const words = [...new Set(Array.from({ length: 3000 }, () => r.str(5, "abcde")))];
      return [["a", "c", ["a", "b", "c"]], ["ab", "cd", ["cd"]], ["eeeee", words[1500], words]];
    },
    check: (a, b, list) => {
      if (!a || a === b || [b, ...list].some((w) => w.length !== a.length)) return "all words must have the same length, and begin and end must differ";
    },
    solve(beginWord, endWord, wordList) {
      const left = new Set(wordList);
      let level = [beginWord];
      for (let steps = 1; level.length; steps++) {
        const next = [];
        for (const word of level) {
          if (word === endWord) return steps;
          for (let i = 0; i < word.length; i++) {
            for (const c of "abcdefghijklmnopqrstuvwxyz") {
              const other = word.slice(0, i) + c + word.slice(i + 1);
              if (left.delete(other)) next.push(other);
            }
          }
        }
        level = next;
      }
      return 0;
    },
    how: "BFS over words. Build neighbours by trying all 26 letters at each position, and remove words once they are reached.",
    cost: "Time O(words · L² · 26), space O(words · L)",
  },
  {
    n: 332, t: "Reconstruct Itinerary", d: "H", p: ["Graph BFS / DFS"], tags: ["Graph"],
    fn: "findItinerary", args: { tickets: "string[][]" }, ret: "string[]",
    about: "Each ticket <code>[from, to]</code> is a flight between airports with three-letter codes. Use all tickets exactly once, starting at <code>JFK</code>, and return the airports in order. If several routes work, return the one that is first in alphabetical order. At least one route exists.",
    c: ["1 ≤ tickets.length ≤ 300", "A route using all tickets exists"],
    s: [S(["JFK", "MUC", "LHR", "SFO", "SJC"], [["MUC", "LHR"], ["JFK", "MUC"], ["SFO", "SJC"], ["LHR", "SFO"]]), S(["JFK", "ATL", "JFK", "SFO", "ATL", "SFO"], [["JFK", "SFO"], ["JFK", "ATL"], ["SFO", "ATL"], ["ATL", "JFK"], ["ATL", "SFO"]])],
    h: (r) => {
      const names = ["JFK", ...Array.from({ length: 20 }, () => r.str(3, "ABCDEFG"))], route = ["JFK"];
      for (let i = 0; i < 300; i++) route.push(names[r.int(0, 20)]);
      return [[[["JFK", "KUL"], ["JFK", "NRT"], ["NRT", "JFK"]]], [r.shuffle(route.slice(1).map((to, i) => [route[i], to]))]];
    },
    check(tickets) {
      if (!tickets.every((t) => t.length === 2)) return "each ticket must be [from, to]";
      if (this.solve(tickets).length !== tickets.length + 1) return "no route uses all tickets";
      const route = this.solve(tickets), left = tickets.map(String);
      for (let i = 1; i < route.length; i++) {
        const at = left.indexOf(`${route[i - 1]},${route[i]}`);
        if (at < 0) return "no route uses all tickets";
        left.splice(at, 1);
      }
    },
    solve(tickets) {
      const next = new Map();
      for (const [a, b] of [...tickets].sort((x, y) => (x[1] < y[1] ? 1 : -1))) {
        if (!next.has(a)) next.set(a, []);
        next.get(a).push(b);
      }
      const out = [];
      const fly = (from) => {
        const list = next.get(from) || [];
        while (list.length) fly(list.pop());
        out.push(from);
      };
      fly("JFK");
      return out.reverse();
    },
    how: "This is an Eulerian path. Hierholzer's algorithm: always take the smallest unused ticket, add an airport when it has no tickets left, and reverse the result.",
    cost: "Time O(E log E), space O(E)",
  },
  {
    n: 1584, t: "Min Cost to Connect All Points", d: "M", p: ["Union Find", "Shortest Path"], tags: ["Graph", "Array"],
    fn: "minCostConnectPoints", args: { points: "int[][]" }, ret: "int",
    about: "Connecting two points <code>[x, y]</code> costs <code>|x1 - x2| + |y1 - y2|</code>. Return the smallest total cost that connects all <code>points</code>, directly or through others.",
    c: ["1 ≤ points.length ≤ 500", "All points are different"],
    s: [S(20, [[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]), S(18, [[3, 12], [-2, 5], [-4, 1]])],
    h: (r) => [[[[0, 0]]], [[[0, 0], [1, 1], [1, 0], [-1, 1]]], [r.distinct(500).map((x) => [x * 7, r.int(-5000, 5000)])]],
    check: (p) => {
      if (p.length > 1000 || p.some((x) => x.length !== 2)) return "use at most 1000 points of the form [x, y]";
    },
    solve(points) {
      const cost = points.map(() => Infinity), left = new Set(points.keys());
      cost[0] = 0;
      let total = 0;
      while (left.size) {
        let i = -1;
        for (const j of left) if (i < 0 || cost[j] < cost[i]) i = j;
        left.delete(i);
        total += cost[i];
        for (const j of left) {
          cost[j] = Math.min(cost[j], Math.abs(points[i][0] - points[j][0]) + Math.abs(points[i][1] - points[j][1]));
        }
      }
      return total;
    },
    how: "Minimum spanning tree. Prim: always add the outside point that is cheapest to connect. Kruskal: sort all edges and join with Union Find.",
    cost: "Time O(n²), space O(n)",
  },
  {
    n: 778, t: "Swim in Rising Water", d: "H", p: ["Shortest Path", "Heap / Top K", "Union Find"], tags: ["Graph", "Matrix", "Heap"],
    fn: "swimInWater", args: { grid: "int[][]" }, ret: "int",
    about: "<code>grid[i][j]</code> is the height of a cell in a square grid, and all heights from <code>0</code> to <code>n² - 1</code> occur once. At time <code>t</code> you can move between neighbouring cells whose heights are both at most <code>t</code>. Moving takes no time. Return the earliest time at which you can get from the top-left to the bottom-right cell.",
    c: ["1 ≤ n ≤ 50"],
    s: [S(3, [[0, 2], [1, 3]]), S(16, [[0, 1, 2, 3, 4], [24, 23, 22, 21, 5], [12, 13, 14, 15, 16], [11, 17, 18, 19, 20], [10, 9, 8, 7, 6]])],
    h: (r) => {
      const a = r.distinct(2500).map((x) => x - 1);
      return [[[[0]]], [[[3, 2], [0, 1]]], [Array.from({ length: 50 }, (_, i) => a.slice(i * 50, i * 50 + 50))]];
    },
    check: (g) => {
      if (g.some((row) => row.length !== g.length) || new Set(g.flat()).size !== g.length ** 2 || g.flat().some((x) => x < 0 || x >= g.length ** 2)) return "the grid must be square and hold each height from 0 to n² - 1 once";
    },
    solve(grid) {
      const n = grid.length;
      const reaches = (t) => {
        const seen = new Set([0]);
        if (grid[0][0] > t) return false;
        for (const x of seen) {
          const i = Math.floor(x / n), j = x % n;
          for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
            if (grid[a] && grid[a][b] <= t) seen.add(a * n + b);
          }
        }
        return seen.has(n * n - 1);
      };
      let l = 0, r = n * n - 1;
      while (l < r) {
        const mid = (l + r) >> 1;
        if (reaches(mid)) r = mid;
        else l = mid + 1;
      }
      return l;
    },
    how: "Binary search on the time with a BFS check. Or use Dijkstra with a min-heap, where a path costs its highest cell.",
    cost: "Time O(n² log n), space O(n²)",
  },
  {
    n: 269, t: "Alien Dictionary", d: "H", p: ["Topological Sort", "Graph BFS / DFS"], tags: ["Graph", "String"],
    fn: "alienOrder", args: { words: "string[]" }, ret: "string",
    about: "<code>words</code> is sorted by the alphabet of an unknown language that uses lowercase English letters. Return a string with every letter that occurs, in an order that fits this sorting. Any fitting order is accepted. Return <code>\"\"</code> if the sorting contradicts itself. A word must come before longer words that begin with it.",
    c: ["1 ≤ words.length ≤ 100", "1 ≤ words[i].length ≤ 100"],
    s: [S("wertf", ["wrt", "wrf", "er", "ett", "rftt"]), S("zx", ["z", "x"]), S("", ["z", "x", "z"])],
    h: (r) => {
      const order = "qwertyuiopasdfghjklzxcvbnm";
      const key = (w) => [...w].map((c) => String.fromCharCode(97 + order.indexOf(c))).join("");
      const words = Array.from({ length: 100 }, () => r.str(r.int(1, 8))).sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
      return [[["abc", "ab"]], [["ab", "abc"]], [["z", "z"]], [["a"]], [words]];
    },
    accept([words], out) {
      const expected = this.solve(words);
      if (typeof out !== "string" || [...out].sort().join("") !== [...expected].sort().join("")) return false;
      for (let i = 1; i < words.length && expected; i++) {
        let j = 0;
        while (j < words[i].length && words[i][j] === words[i - 1][j]) j++;
        if (j < words[i].length && j < words[i - 1].length && out.indexOf(words[i - 1][j]) > out.indexOf(words[i][j])) return false;
      }
      return true;
    },
    check: (w) => {
      if (w.some((x) => !/^[a-z]+$/.test(x))) return "use non-empty words of lowercase letters";
    },
    solve(words) {
      const next = new Map([...words.join("")].map((c) => [c, new Set()]));
      for (let i = 1; i < words.length; i++) {
        const a = words[i - 1], b = words[i];
        let j = 0;
        while (j < a.length && a[j] === b[j]) j++;
        if (j === a.length) continue;
        if (j === b.length) return "";
        next.get(a[j]).add(b[j]);
      }
      const need = new Map([...next.keys()].map((c) => [c, 0]));
      for (const set of next.values()) for (const c of set) need.set(c, need.get(c) + 1);
      const order = [...next.keys()].filter((c) => need.get(c) === 0);
      for (const a of order) {
        for (const c of next.get(a)) {
          need.set(c, need.get(c) - 1);
          if (need.get(c) === 0) order.push(c);
        }
      }
      return order.length === next.size ? order.join("") : "";
    },
    how: "The first difference between two neighbouring words gives one rule. Treat the rules as a graph and sort it topologically. A cycle, or a word before its own prefix, means a contradiction.",
    cost: "Time O(total letters), space O(26²)",
  },

  // ------------------------------------------------------------ Dynamic programming
  {
    n: 309, t: "Best Time to Buy and Sell Stock with Cooldown", d: "M", p: ["1-D DP"], tags: ["Array", "Dynamic Programming"],
    fn: "maxProfit", args: { prices: "int[]" }, ret: "int",
    about: "<code>prices[i]</code> is a stock's price on day <code>i</code>. You may buy and sell as often as you like but hold only one share at a time. After selling, you cannot buy on the next day. Return the largest possible profit.",
    c: ["1 ≤ prices.length ≤ 5000", "0 ≤ prices[i] ≤ 1000"],
    s: [S(3, [1, 2, 3, 0, 2]), S(0, [1])],
    h: (r) => [[[2, 1]], [[1, 2, 4]], [[6, 1, 3, 2, 4, 7]], [r.ints(5000, 0, 1000)]],
    solve(prices) {
      let hold = -Infinity, sold = 0, rest = 0;
      for (const p of prices) [hold, sold, rest] = [Math.max(hold, rest - p), hold + p, Math.max(rest, sold)];
      return Math.max(sold, rest);
    },
    how: "Track three states per day: holding a share, just sold, and resting. Buying is only possible from resting.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 518, t: "Coin Change II", d: "M", p: ["2-D DP & Knapsack"], tags: ["Array", "Dynamic Programming"],
    fn: "change", args: { amount: "int", coins: "int[]" }, ret: "int",
    about: "Return how many different combinations of coins add up to <code>amount</code>. Each coin value in <code>coins</code> can be used any number of times. The order of coins does not matter.",
    c: ["0 ≤ amount ≤ 5000", "1 ≤ coins.length ≤ 300, all different", "The answer fits in a 32-bit integer"],
    s: [S(4, 5, [1, 2, 5]), S(0, 3, [2]), S(1, 10, [10])],
    h: () => [[0, [7]], [500, [3, 5, 7, 8, 9, 10, 11]], [5000, [1, 2, 5]], [4999, [2, 4, 6]]],
    check: (amount, coins) => {
      if (amount < 0 || amount > 5000 || coins.some((x) => x < 1) || new Set(coins).size !== coins.length) return "amount must be between 0 and 5000, and coins positive and different";
      const ways = new Array(amount + 1).fill(0);
      ways[0] = 1;
      for (const c of coins) for (let a = c; a <= amount; a++) ways[a] += ways[a - c];
      if (Math.max(...ways) > 2147483647) return "the answer would be too large";
    },
    solve(amount, coins) {
      const ways = new Array(amount + 1).fill(0);
      ways[0] = 1;
      for (const c of coins) for (let a = c; a <= amount; a++) ways[a] += ways[a - c];
      return ways[amount];
    },
    how: "Add one coin value at a time: ways[a] += ways[a - coin]. Looping over coins on the outside counts each combination once.",
    cost: "Time O(amount · coins), space O(amount)",
  },
  {
    n: 494, t: "Target Sum", d: "M", p: ["2-D DP & Knapsack", "Backtracking"], tags: ["Array", "Dynamic Programming"],
    fn: "findTargetSumWays", args: { nums: "int[]", target: "int" }, ret: "int",
    about: "Put a <code>+</code> or <code>-</code> before every number in <code>nums</code> and add everything up. Return how many of these sign choices give <code>target</code>.",
    c: ["1 ≤ nums.length ≤ 20", "0 ≤ nums[i] ≤ 1000"],
    s: [S(5, [1, 1, 1, 1, 1], 3), S(1, [1], 1)],
    h: (r) => [[[1], 2], [[0, 0, 1], 1], [[100], -200], [r.ints(20, 0, 50), 10], [new Array(20).fill(1), 0]],
    check: (a) => {
      if (a.length > 20 || a.some((x) => x < 0)) return "use at most 20 non-negative numbers";
    },
    solve(nums, target) {
      let ways = new Map([[0, 1]]);
      for (const x of nums) {
        const next = new Map();
        for (const [sum, n] of ways) {
          next.set(sum + x, (next.get(sum + x) || 0) + n);
          next.set(sum - x, (next.get(sum - x) || 0) + n);
        }
        ways = next;
      }
      return ways.get(target) || 0;
    },
    how: "Keep a map from each reachable sum to its number of ways, and extend it with every number. Plain backtracking over 2ⁿ choices is the slower version.",
    cost: "Time O(n · range of sums), space O(range of sums)",
  },
  {
    n: 97, t: "Interleaving String", d: "M", p: ["2-D DP & Knapsack"], tags: ["String", "Dynamic Programming"],
    fn: "isInterleave", args: { s1: "string", s2: "string", s3: "string" }, ret: "bool",
    about: "Return whether <code>s3</code> can be formed by mixing all letters of <code>s1</code> and <code>s2</code> while keeping the order of letters within each of them.",
    c: ["0 ≤ s1.length, s2.length ≤ 100", "0 ≤ s3.length ≤ 200"],
    s: [S(true, "aabcc", "dbbca", "aadbbcbcac"), S(false, "aabcc", "dbbca", "aadbbbaccc"), S(true, "", "", "")],
    h: () => [["a", "", "a"], ["a", "b", "a"], ["", "abc", "abc"], ["a".repeat(100), "a".repeat(99) + "b", "a".repeat(199) + "b"], ["a".repeat(100), "a".repeat(99) + "b", "b" + "a".repeat(199)]],
    check: (a, b) => {
      if (a.length > 500 || b.length > 500) return "use at most 500 letters";
    },
    solve(s1, s2, s3) {
      if (s1.length + s2.length !== s3.length) return false;
      const ok = new Array(s2.length + 1).fill(false);
      for (let i = 0; i <= s1.length; i++) {
        for (let j = 0; j <= s2.length; j++) {
          if (i === 0 && j === 0) ok[j] = true;
          else ok[j] = (i > 0 && ok[j] && s1[i - 1] === s3[i + j - 1]) || (j > 0 && ok[j - 1] && s2[j - 1] === s3[i + j - 1]);
        }
      }
      return ok[s2.length];
    },
    how: "ok[i][j] tells whether the first i and j letters can form the first i + j letters of s3. The last letter comes from one of the two strings.",
    cost: "Time O(m · n), space O(n)",
  },
  {
    n: 329, t: "Longest Increasing Path in a Matrix", d: "H", p: ["2-D DP & Knapsack", "Graph BFS / DFS", "Matrix Traversal"], tags: ["Matrix", "Graph", "Dynamic Programming"],
    fn: "longestIncreasingPath", args: { matrix: "int[][]" }, ret: "int",
    about: "Move horizontally or vertically in <code>matrix</code>, always to a strictly larger value. Return the number of cells on the longest such path.",
    c: ["1 ≤ rows, columns ≤ 100"],
    s: [S(4, [[9, 9, 4], [6, 6, 8], [2, 1, 1]]), S(4, [[3, 4, 5], [3, 2, 6], [2, 2, 1]])],
    h: (r) => [[[[1]]], [[[1, 1], [1, 1]]], [r.grid(100, 100, 0, 9999)], [Array.from({ length: 50 }, (_, i) => Array.from({ length: 50 }, (_, j) => (i % 2 ? i * 50 + 49 - j : i * 50 + j)))]],
    check: sameLength,
    solve(matrix) {
      const memo = matrix.map((row) => row.map(() => 0));
      const go = (i, j) => {
        if (memo[i][j]) return memo[i][j];
        let best = 1;
        for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
          if (matrix[a] && matrix[a][b] > matrix[i][j]) best = Math.max(best, 1 + go(a, b));
        }
        return (memo[i][j] = best);
      };
      let best = 0;
      matrix.forEach((row, i) => row.forEach((_, j) => {
        best = Math.max(best, go(i, j));
      }));
      return best;
    },
    how: "DFS from every cell and remember the result per cell. Strictly increasing steps cannot form a cycle, so no visited marks are needed.",
    cost: "Time O(m · n), space O(m · n)",
  },
  {
    n: 115, t: "Distinct Subsequences", d: "H", p: ["2-D DP & Knapsack"], tags: ["String", "Dynamic Programming"],
    fn: "numDistinct", args: { s: "string", t: "string" }, ret: "int",
    about: "Return in how many ways letters can be deleted from <code>s</code> so that <code>t</code> remains. Ways that keep different positions count separately.",
    c: ["1 ≤ s.length, t.length ≤ 1000", "The answer fits in a 32-bit integer"],
    s: [S(3, "rabbbit", "rabbit"), S(5, "babgbag", "bag")],
    h: () => [["a", "a"], ["a", "b"], ["ab", "abc"], ["a".repeat(30), "a".repeat(15)], ["ab".repeat(400), "b".repeat(2)], ["abc".repeat(300), "zzz"]],
    check: (s, t) => {
      if (!s || !t || s.length > 1000 || t.length > 1000) return "use 1 to 1000 letters";
      const ways = [1, ...new Array(t.length).fill(0)];
      for (const c of s) for (let j = t.length; j > 0; j--) if (t[j - 1] === c) ways[j] += ways[j - 1];
      if (Math.max(...ways) > 2147483647) return "the numbers involved would be too large";
    },
    solve(s, t) {
      const ways = [1, ...new Array(t.length).fill(0)];
      for (const c of s) for (let j = t.length; j > 0; j--) if (t[j - 1] === c) ways[j] += ways[j - 1];
      return ways[t.length];
    },
    how: "ways[j] counts how often the first j letters of t were formed. Each letter of s that equals t[j-1] adds ways[j-1]. Go through j from right to left.",
    cost: "Time O(m · n), space O(n)",
  },
  {
    n: 312, t: "Burst Balloons", d: "H", p: ["2-D DP & Knapsack"], tags: ["Array", "Dynamic Programming"],
    fn: "maxCoins", args: { nums: "int[]" }, ret: "int",
    about: "Bursting balloon <code>i</code> earns <code>left · nums[i] · right</code> coins, where left and right are the numbers on the balloons next to it at that moment. A missing neighbour counts as <code>1</code>. Return the most coins you can earn by bursting all balloons.",
    c: ["1 ≤ nums.length ≤ 120", "0 ≤ nums[i] ≤ 100"],
    s: [S(167, [3, 1, 5, 8]), S(10, [1, 5])],
    h: (r) => [[[0]], [[7]], [[2, 2, 2]], [r.ints(120, 0, 100)]],
    check: (a) => {
      if (a.length > 200 || a.some((x) => x < 0 || x > 100)) return "use at most 200 numbers between 0 and 100";
    },
    solve(nums) {
      const a = [1, ...nums, 1], n = a.length;
      const best = a.map(() => new Array(n).fill(0));
      for (let size = 2; size < n; size++) {
        for (let l = 0; l + size < n; l++) {
          const r = l + size;
          for (let k = l + 1; k < r; k++) best[l][r] = Math.max(best[l][r], best[l][k] + best[k][r] + a[l] * a[k] * a[r]);
        }
      }
      return best[0][n - 1];
    },
    how: "Think about which balloon in a range bursts last. Its neighbours are then the fixed borders, and the two sides are independent.",
    cost: "Time O(n³), space O(n²)",
  },
  {
    n: 10, t: "Regular Expression Matching", d: "H", p: ["2-D DP & Knapsack", "String Handling"], tags: ["String", "Dynamic Programming", "Recursion"],
    fn: "isMatch", args: { s: "string", p: "string" }, ret: "bool",
    about: "Return whether the pattern <code>p</code> matches the whole string <code>s</code>. A dot <code>.</code> matches any single letter, and <code>*</code> means zero or more of the element just before it.",
    c: ["1 ≤ s.length, p.length ≤ 20", "Every * follows a letter or a dot"],
    s: [S(false, "aa", "a"), S(true, "aa", "a*"), S(true, "ab", ".*")],
    h: () => [["aab", "c*a*b"], ["mississippi", "mis*is*p*."], ["ab", ".*c"], ["a", "ab*"], ["aaaaaaaaaaaaaaaaaaab", "a*a*a*a*a*a*a*a*a*a"], ["aaa", "ab*a*c*a"]],
    check: (s, p) => {
      if (s.length > 100 || p.length > 100 || !/^(?:[a-z.]\*?)+$/.test(p)) return "the pattern may use letters, dots, and a star after one of them";
    },
    solve(s, p) {
      const ok = Array.from({ length: s.length + 1 }, () => new Array(p.length + 1).fill(false));
      ok[s.length][p.length] = true;
      for (let i = s.length; i >= 0; i--) {
        for (let j = p.length - 1; j >= 0; j--) {
          const first = i < s.length && (p[j] === s[i] || p[j] === ".");
          ok[i][j] = p[j + 1] === "*" ? ok[i][j + 2] || (first && ok[i + 1][j]) : first && ok[i + 1][j + 1];
        }
      }
      return ok[0][0];
    },
    how: "Compare from the back. With a star, either skip the element and its star, or use it for one letter and stay. Otherwise the current letters must match.",
    cost: "Time O(m · n), space O(m · n)",
  },

  // ------------------------------------------------------------ Greedy and intervals
  {
    n: 846, t: "Hand of Straights", d: "M", p: ["Greedy", "Hashing", "Sorting"], tags: ["Array", "Hash Table"],
    fn: "isNStraightHand", args: { hand: "int[]", groupSize: "int" }, ret: "bool",
    about: "Return whether the cards in <code>hand</code> can be split into groups of <code>groupSize</code> cards so that the numbers in each group are consecutive.",
    c: ["1 ≤ groupSize ≤ hand.length ≤ 10⁴"],
    s: [S(true, [1, 2, 3, 6, 2, 3, 4, 7, 8], 3), S(false, [1, 2, 3, 4, 5], 4)],
    h: (r) => [[[1], 1], [[1, 1, 2, 2], 2], [[1, 1, 2, 3], 2], [r.shuffle(r.ints(2000, 0, 5000).flatMap((x) => [x, x + 1, x + 2, x + 3, x + 4])), 5]],
    check: (a, k) => {
      if (k < 1) return "groupSize must be positive";
    },
    solve(hand, groupSize) {
      if (hand.length % groupSize) return false;
      const count = new Map();
      for (const x of hand) count.set(x, (count.get(x) || 0) + 1);
      for (const x of [...count.keys()].sort((a, b) => a - b)) {
        const n = count.get(x);
        if (!n) continue;
        for (let y = x; y < x + groupSize; y++) {
          if ((count.get(y) || 0) < n) return false;
          count.set(y, count.get(y) - n);
        }
      }
      return true;
    },
    how: "The smallest remaining card must start a group. Take the following cards for it and fail if one is missing.",
    cost: "Time O(n log n), space O(n)",
  },
  {
    n: 1899, t: "Merge Triplets to Form Target Triplet", d: "M", p: ["Greedy"], tags: ["Array"],
    fn: "mergeTriplets", args: { triplets: "int[][]", target: "int[]" }, ret: "bool",
    about: "You may repeatedly pick two triplets and replace one of them by the larger value at each position. Return whether <code>target</code> can become one of the <code>triplets</code>.",
    c: ["1 ≤ triplets.length ≤ 2 · 10⁴", "Every triplet has 3 numbers"],
    s: [S(true, [[2, 5, 3], [1, 8, 4], [1, 7, 5]], [2, 7, 5]), S(false, [[3, 4, 5], [4, 5, 6]], [3, 2, 5])],
    h: (r) => [[[[1, 1, 1]], [1, 1, 1]], [[[2, 5, 3], [2, 3, 4], [1, 2, 5], [5, 2, 3]], [5, 5, 5]], [r.grid(20000, 3, 1, 1000), [500, 500, 500]]],
    check: (t, x) => {
      if (![...t, x].every((a) => a.length === 3)) return "every triplet must have 3 numbers";
    },
    solve(triplets, target) {
      const fits = triplets.filter((t) => t.every((x, i) => x <= target[i]));
      return target.every((x, i) => fits.some((t) => t[i] === x));
    },
    how: "Ignore triplets with any value above the target. The others can all be merged safely, so each target value only has to appear at its position.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 763, t: "Partition Labels", d: "M", p: ["Greedy", "Hashing", "Two Pointers"], tags: ["String", "Hash Table"],
    fn: "partitionLabels", args: { s: "string" }, ret: "int[]", lists: true,
    about: "Cut <code>s</code> into as many pieces as possible so that each letter appears in only one piece. Return the lengths of the pieces in order.",
    c: ["1 ≤ s.length ≤ 10⁴", "Lowercase English letters"],
    s: [S([9, 7, 8], "ababcbacadefegdehijhklij"), S([10], "eccbbbbdec")],
    h: () => [["a"], ["abc"], ["aa"], ["a".repeat(5000) + "b".repeat(4999) + "c"]],
    solve(s) {
      const last = {}, out = [];
      for (let i = 0; i < s.length; i++) last[s[i]] = i;
      let start = 0, end = 0;
      for (let i = 0; i < s.length; i++) {
        end = Math.max(end, last[s[i]]);
        if (i === end) {
          out.push(i - start + 1);
          start = i + 1;
        }
      }
      return out;
    },
    how: "Store each letter's last position. A piece must reach the last position of all its letters, and it ends where the scan catches up.",
    cost: "Time O(n), space O(26)",
  },
  {
    n: 678, t: "Valid Parenthesis String", d: "M", p: ["Greedy", "Stack"], tags: ["String", "Stack"],
    fn: "checkValidString", args: { s: "string" }, ret: "bool",
    about: "<code>s</code> contains only <code>(</code>, <code>)</code> and <code>*</code>. Each star can stand for <code>(</code>, for <code>)</code>, or for nothing. Return whether <code>s</code> can be correctly nested.",
    c: ["1 ≤ s.length ≤ 100"],
    s: [S(true, "()"), S(true, "(*)"), S(true, "(*))")],
    h: () => [["("], ["*"], [")*"], ["*("], ["(((((*(()((((*((**(((()()*)()()()*((((**)())*)*)))))))(())(()))())((*()()(((()((()*(())*(()**)()(())"]],
    check: (s) => {
      if (!/^[()*]+$/.test(s)) return "use only ( ) and *";
    },
    solve(s) {
      let low = 0, high = 0; // fewest and most brackets that can be open
      for (const c of s) {
        low += c === "(" ? 1 : -1;
        high += c === ")" ? -1 : 1;
        if (high < 0) return false;
        low = Math.max(low, 0);
      }
      return low === 0;
    },
    how: "Track the smallest and largest possible number of open brackets. Fail if the largest drops below zero; succeed if zero is possible at the end.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 252, t: "Meeting Rooms", d: "E", p: ["Intervals", "Sorting"], tags: ["Array"],
    fn: "canAttendMeetings", args: { intervals: "int[][]" }, ret: "bool",
    about: "Each entry <code>[start, end]</code> is a meeting. Return whether one person can attend all of them. A meeting may start at the moment another one ends.",
    c: ["0 ≤ intervals.length ≤ 10⁴", "0 ≤ start < end ≤ 10⁶"],
    s: [S(false, [[0, 30], [5, 10], [15, 20]]), S(true, [[7, 10], [2, 4]])],
    h: (r) => [[[]], [[[1, 2]]], [[[1, 5], [5, 9]]], [r.distinct(10000).map((x) => [x * 10, x * 10 + 10])], [[...r.distinct(9999).map((x) => [x * 10, x * 10 + 10]), [55, 57]]]],
    check: (iv) => {
      if (!iv.every((a) => a.length === 2 && a[0] < a[1])) return "intervals must be [start, end] with start < end";
    },
    solve(intervals) {
      const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
      return sorted.every((x, i) => i === 0 || sorted[i - 1][1] <= x[0]);
    },
    how: "Sort by start and check that each meeting begins no earlier than the previous one ends.",
    cost: "Time O(n log n), space O(n)",
  },
  {
    n: 1851, t: "Minimum Interval to Include Each Query", d: "H", p: ["Intervals", "Heap / Top K", "Sorting"], tags: ["Array", "Heap"],
    fn: "minInterval", args: { intervals: "int[][]", queries: "int[]" }, ret: "int[]",
    about: "The size of <code>[left, right]</code> is <code>right - left + 1</code>. For every number in <code>queries</code>, return the size of the smallest interval that contains it, or <code>-1</code>.",
    c: ["1 ≤ intervals.length, queries.length ≤ 10⁴", "1 ≤ left ≤ right ≤ 10⁶"],
    s: [S([3, 3, 1, 4], [[1, 4], [2, 4], [3, 6], [4, 4]], [2, 3, 4, 5]), S([2, -1, 4, 6], [[2, 3], [2, 5], [1, 8], [20, 25]], [2, 19, 5, 22])],
    h: (r) => [[[[1, 1]], [1, 2]], [r.ints(10000, 1, 900000).map((a) => [a, a + r.int(0, 90000)]), r.ints(10000, 1, 1000000)]],
    check: (iv) => {
      if (!iv.every((a) => a.length === 2 && a[0] <= a[1])) return "intervals must be [left, right] with left <= right";
    },
    solve(intervals, queries) {
      // Smallest interval first; each one answers the open queries inside it.
      const order = queries.map((q, i) => [q, i]).sort((a, b) => a[0] - b[0]);
      const out = queries.map(() => -1), skip = Array.from({ length: order.length + 1 }, (_, i) => i);
      const open = (i) => {
        while (skip[i] !== i) i = skip[i] = skip[skip[i]];
        return i;
      };
      for (const [a, b] of [...intervals].sort((x, y) => x[1] - x[0] - (y[1] - y[0]))) {
        let l = 0, r = order.length;
        while (l < r) {
          const mid = (l + r) >> 1;
          if (order[mid][0] < a) l = mid + 1;
          else r = mid;
        }
        for (let i = open(l); i < order.length && order[i][0] <= b; i = open(i)) {
          out[order[i][1]] = b - a + 1;
          skip[i] = i + 1;
        }
      }
      return out;
    },
    how: "Common solution: sort queries, push intervals that have started into a min-heap by size, and drop those that have ended. This version takes intervals by size and fills the unanswered queries inside each one.",
    cost: "Time O((n + q) log(n + q)), space O(n + q)",
  },

  // ------------------------------------------------------------ Math and bits
  {
    n: 50, t: "Pow(x, n)", d: "M", p: ["Math"], tags: ["Math", "Recursion"],
    fn: "myPow", args: { x: "double", n: "int" }, ret: "double",
    about: "Return <code>x</code> raised to the power <code>n</code>, without a built-in power function. <code>n</code> may be negative. Answers may differ slightly from the expected value because of rounding.",
    c: ["-100 < x < 100", "-2³¹ < n < 2³¹", "x is not 0 when n is negative", "The result is between -10⁴ and 10⁴"],
    s: [S(1024, 2, 10), S(9.261, 2.1, 3), S(0.25, 2, -2)],
    h: () => [[5, 0], [1, 2147483647], [-1, 2147483647], [0.00001, 2147483647], [-2, 3], [1.0000001, 2000000]],
    check: (x, n) => {
      if (Math.abs(x) >= 100 || (x === 0 && n < 0) || !(Math.abs(x ** n) <= 10000)) return "the result must lie between -10000 and 10000";
    },
    solve(x, n) {
      if (n < 0) {
        x = 1 / x;
        n = -n;
      }
      let out = 1;
      for (; n > 0; n = Math.floor(n / 2), x *= x) if (n % 2) out *= x;
      return out;
    },
    how: "Square x and halve n in each step, and multiply the result when n is odd. In Java, use a long for n before changing its sign.",
    cost: "Time O(log n), space O(1)",
  },
  {
    n: 43, t: "Multiply Strings", d: "M", p: ["Math", "String Handling"], tags: ["String", "Math"],
    fn: "multiply", args: { num1: "string", num2: "string" }, ret: "string",
    about: "<code>num1</code> and <code>num2</code> are non-negative integers written as strings. Return their product as a string. Do not convert the inputs to integers directly or use a big-number library.",
    c: ["1 ≤ length ≤ 200", "No leading zeros, except for 0 itself"],
    s: [S("6", "2", "3"), S("56088", "123", "456")],
    h: (r) => [["0", "9999"], ["9", "9"], ["999", "999"], ["1" + r.str(199, "0123456789"), "7" + r.str(199, "0123456789")]],
    check: (a, b) => {
      if (![a, b].every((x) => /^(?:0|[1-9]\d*)$/.test(x))) return "use digits without leading zeros";
    },
    solve(num1, num2) {
      const out = new Array(num1.length + num2.length).fill(0);
      for (let i = num1.length - 1; i >= 0; i--) {
        for (let j = num2.length - 1; j >= 0; j--) {
          const sum = out[i + j + 1] + num1[i] * num2[j];
          out[i + j + 1] = sum % 10;
          out[i + j] += Math.floor(sum / 10);
        }
      }
      return out.join("").replace(/^0+(?=\d)/, "");
    },
    how: "School multiplication: digits i and j contribute to positions i + j and i + j + 1. Remove leading zeros at the end.",
    cost: "Time O(m · n), space O(m + n)",
  },
  {
    n: 2013, t: "Detect Squares", d: "M", p: ["Design", "Hashing", "Math"], tags: ["Design", "Hash Table", "Math"],
    design: { name: "DetectSquares", ctor: {}, methods: { add: [{ point: "int[]" }, "void"], count: [{ point: "int[]" }, "int"] } },
    about: "Design a collection of points. <code>add([x, y])</code> adds a point; the same point may be added more than once, and each copy counts. <code>count([x, y])</code> returns in how many ways three stored points form a square with the given point. The square's sides must be parallel to the axes and longer than 0.",
    c: ["0 ≤ x, y ≤ 1000", "At most 3000 calls"],
    s: [S([null, null, null, null, 1, 0, null, 2], ["DetectSquares", "add", "add", "add", "count", "count", "add", "count"], [[], [[3, 10]], [[11, 2]], [[3, 2]], [[11, 10]], [[14, 8]], [[11, 2]], [[11, 10]]])],
    h: (r) => {
      const ops = ["DetectSquares"], args = [[]];
      for (let i = 0; i < 1500; i++) {
        ops.push("add", "count");
        args.push([r.ints(2, 0, 25)], [r.ints(2, 0, 25)]);
      }
      return [[["DetectSquares", "count", "add", "count"], [[], [[1, 1]], [[1, 1]], [[1, 1]]]], [ops, args]];
    },
    solve: class DetectSquares {
      constructor() {
        this.points = [];
        this.copies = new Map();
      }
      add([x, y]) {
        this.points.push([x, y]);
        this.copies.set(`${x},${y}`, (this.copies.get(`${x},${y}`) || 0) + 1);
      }
      count([x, y]) {
        let total = 0;
        for (const [a, b] of this.points) {
          if (a === x || Math.abs(a - x) !== Math.abs(b - y)) continue;
          total += (this.copies.get(`${a},${y}`) || 0) * (this.copies.get(`${x},${b}`) || 0);
        }
        return total;
      }
    },
    how: "Treat every stored point as the opposite corner. If it lies on a diagonal, multiply the number of copies of the other two corners.",
    cost: "Time O(1) for add, O(n) for count. Space O(n)",
  },
  {
    n: 190, t: "Reverse Bits", d: "E", p: ["Bit Manipulation"], tags: ["Bit Manipulation"],
    fn: "reverseBits", args: { n: "int" }, ret: "int",
    about: "Write <code>n</code> as 32 bits, reverse their order, and return the resulting integer.",
    c: ["0 ≤ n ≤ 2³¹ - 2", "n is even, so the result fits in a signed 32-bit integer"],
    s: [S(964176192, 43261596), S(1073741822, 2147483644)],
    h: () => [[0], [2], [1073741824], [123456788]],
    check: (n) => {
      if (n < 0 || n % 2) return "n must be even and not negative";
    },
    solve(n) {
      let out = 0;
      for (let i = 0; i < 32; i++) {
        out = out * 2 + (n & 1);
        n >>>= 1;
      }
      return out;
    },
    how: "Take the last bit of n 32 times and append it to the result after shifting the result left.",
    cost: "Time O(32), space O(1)",
  },
  {
    n: 371, t: "Sum of Two Integers", d: "M", p: ["Bit Manipulation", "Math"], tags: ["Bit Manipulation", "Math"],
    fn: "getSum", args: { a: "int", b: "int" }, ret: "int",
    about: "Return the sum of <code>a</code> and <code>b</code> without using the operators <code>+</code> and <code>-</code>.",
    c: ["-1000 ≤ a, b ≤ 1000"],
    s: [S(3, 1, 2), S(5, 2, 3)],
    h: () => [[0, 0], [-1, 1], [-5, 3], [1000, 999], [-1000, -1000]],
    check: (a, b) => {
      if (Math.abs(a) > 1000 || Math.abs(b) > 1000) return "a and b must be between -1000 and 1000";
    },
    solve(a, b) {
      while (b) [a, b] = [a ^ b, (a & b) << 1];
      return a;
    },
    how: "XOR adds without carry, and AND shifted left gives the carry. Repeat until there is no carry. In Python, limit values to 32 bits with a mask.",
    cost: "Time O(32), space O(1)",
  },
].map(problem);
