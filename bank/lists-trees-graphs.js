// Linked lists, fast and slow pointers, trees, BSTs, heaps, graphs, design.
const { ListNode } = require("../nodes");
const { S, problem, ascending, rectangular, LOWER } = require("./util");

const needTree = (root) => {
  if (!root.length) return "the tree must not be empty";
};
const edgesWithin = (n, edges, size = 2) =>
  n >= 1 && edges.every((e) => e.length === size && e[0] >= 0 && e[0] < n && e[1] >= 0 && e[1] < n);
const randomEdges = (r, n, count) => {
  const seen = new Set(), out = [];
  while (out.length < count) {
    const a = r.int(0, n - 1), b = r.int(0, n - 1), key = Math.min(a, b) * n + Math.max(a, b);
    if (a === b || seen.has(key)) continue;
    seen.add(key);
    out.push([a, b]);
  }
  return out;
};
const leftChain = (n) => Array.from({ length: 2 * n - 1 }, (_, i) => (i === 0 ? 1 : i % 2 ? (i + 3) / 2 : null)).slice(0, 2 * n - 2);

module.exports = [
  // ------------------------------------------------------------ Linked list
  {
    n: 206, t: "Reverse Linked List", d: "E", p: ["Linked List"], tags: ["Linked List"],
    fn: "reverseList", args: { head: "ListNode" }, ret: "ListNode",
    about: "Reverse the singly linked list that starts at <code>head</code> and return the new head.",
    c: ["0 ≤ number of nodes ≤ 5000"],
    s: [S([5, 4, 3, 2, 1], [1, 2, 3, 4, 5]), S([2, 1], [1, 2]), S([], [])],
    h: (r) => [[[7]], [[1, 1, 2]], [r.ints(5000, -5000, 5000)]],
    solve(head) {
      let prev = null;
      while (head) {
        const next = head.next;
        head.next = prev;
        prev = head;
        head = next;
      }
      return prev;
    },
    how: "Walk through the list and point each node at the previous one. Save the next node before changing the link.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 21, t: "Merge Two Sorted Lists", d: "E", p: ["Linked List"], tags: ["Linked List"],
    fn: "mergeTwoLists", args: { list1: "ListNode", list2: "ListNode" }, ret: "ListNode",
    about: "Merge two sorted linked lists into one sorted list by relinking their nodes. Return its head.",
    c: ["0 ≤ number of nodes in each list ≤ 2000", "Both lists are sorted"],
    s: [S([1, 1, 2, 3, 4, 4], [1, 2, 4], [1, 3, 4]), S([], [], []), S([0], [], [0])],
    h: (r) => [[[5], [1, 2, 4]], [[1], []], [r.sorted(2000, -999, 999), r.sorted(1500, -999, 999)]],
    check: (a, b) => {
      if (!ascending(a) || !ascending(b)) return "both lists must be sorted";
    },
    solve(list1, list2) {
      const dummy = new ListNode();
      let tail = dummy;
      while (list1 && list2) {
        if (list1.val <= list2.val) {
          tail.next = list1;
          list1 = list1.next;
        } else {
          tail.next = list2;
          list2 = list2.next;
        }
        tail = tail.next;
      }
      tail.next = list1 || list2;
      return dummy.next;
    },
    how: "Use a dummy head, always attach the smaller front node, and attach the rest at the end.",
    cost: "Time O(n + m), space O(1)",
  },
  {
    n: 2, t: "Add Two Numbers", d: "M", p: ["Linked List", "Math"], tags: ["Linked List", "Math"],
    fn: "addTwoNumbers", args: { l1: "ListNode", l2: "ListNode" }, ret: "ListNode",
    about: "Two non-negative integers are stored as linked lists of digits, <strong>last digit first</strong>. Return their sum in the same form.",
    c: ["1 ≤ number of nodes ≤ 100", "0 ≤ digit ≤ 9"],
    s: [S([7, 0, 8], [2, 4, 3], [5, 6, 4]), S([0], [0], [0]), S([8, 9, 9, 9, 0, 0, 0, 1], [9, 9, 9, 9, 9, 9, 9], [9, 9, 9, 9])],
    h: (r) => [[[5], [5]], [[1, 8], [0]], [[...r.ints(99, 0, 9), 5], [...r.ints(60, 0, 9), 1]]],
    check: (a, b) => {
      if (!a.length || !b.length || [...a, ...b].some((x) => x < 0 || x > 9)) return "lists must hold digits from 0 to 9";
    },
    solve(l1, l2) {
      const dummy = new ListNode();
      let tail = dummy, carry = 0;
      while (l1 || l2 || carry) {
        const sum = (l1 ? l1.val : 0) + (l2 ? l2.val : 0) + carry;
        carry = sum > 9 ? 1 : 0;
        tail = tail.next = new ListNode(sum % 10);
        l1 = l1 && l1.next;
        l2 = l2 && l2.next;
      }
      return dummy.next;
    },
    how: "Add digit by digit with a carry. Continue while either list or the carry remains.",
    cost: "Time O(max(n, m)), space O(1) besides the output",
  },
  {
    n: 83, t: "Remove Duplicates from Sorted List", d: "E", p: ["Linked List"], tags: ["Linked List"],
    fn: "deleteDuplicates", args: { head: "ListNode" }, ret: "ListNode",
    about: "The linked list <code>head</code> is sorted. Delete nodes so that each value appears only once, and return the list.",
    c: ["0 ≤ number of nodes ≤ 3000", "The list is sorted"],
    s: [S([1, 2], [1, 1, 2]), S([1, 2, 3], [1, 1, 2, 3, 3])],
    h: (r) => [[[]], [[1, 1, 1]], [[4]], [r.sorted(3000, -500, 500)]],
    check: (a) => {
      if (!ascending(a)) return "the list must be sorted";
    },
    solve(head) {
      let node = head;
      while (node && node.next) {
        if (node.val === node.next.val) node.next = node.next.next;
        else node = node.next;
      }
      return head;
    },
    how: "If the next node has the same value, skip it. Only move on when the values differ.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 24, t: "Swap Nodes in Pairs", d: "M", p: ["Linked List"], tags: ["Linked List"],
    fn: "swapPairs", args: { head: "ListNode" }, ret: "ListNode",
    about: "Swap every two neighbouring nodes of the linked list and return the new head. Change links, not values. A last node without a partner stays where it is.",
    c: ["0 ≤ number of nodes ≤ 1000"],
    s: [S([2, 1, 4, 3], [1, 2, 3, 4]), S([], []), S([1], [1])],
    h: (r) => [[[1, 2, 3]], [[1, 2]], [r.ints(1000, 0, 100)], [r.ints(999, 0, 100)]],
    solve(head) {
      const dummy = new ListNode(0, head);
      let prev = dummy;
      while (prev.next && prev.next.next) {
        const a = prev.next, b = a.next;
        a.next = b.next;
        b.next = a;
        prev.next = b;
        prev = a;
      }
      return dummy.next;
    },
    how: "With a dummy head, relink three pointers per pair, then move on two nodes.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 328, t: "Odd Even Linked List", d: "M", p: ["Linked List"], tags: ["Linked List"],
    fn: "oddEvenList", args: { head: "ListNode" }, ret: "ListNode",
    about: "Place all nodes at odd positions first, followed by all nodes at even positions, keeping the order inside each group. The first node has position 1. Return the list.",
    c: ["0 ≤ number of nodes ≤ 10⁴"],
    s: [S([1, 3, 5, 2, 4], [1, 2, 3, 4, 5]), S([2, 3, 6, 7, 1, 5, 4], [2, 1, 3, 5, 6, 4, 7])],
    h: (r) => [[[]], [[1]], [[1, 2]], [r.ints(10000, 0, 999)], [r.ints(9999, 0, 999)]],
    solve(head) {
      if (!head) return null;
      let odd = head, even = head.next;
      const evenHead = even;
      while (even && even.next) {
        odd.next = even.next;
        odd = odd.next;
        even.next = odd.next;
        even = even.next;
      }
      odd.next = evenHead;
      return head;
    },
    how: "Build two chains while walking, one for odd and one for even positions, then join them.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 92, t: "Reverse Linked List II", d: "M", p: ["Linked List"], tags: ["Linked List"],
    fn: "reverseBetween", args: { head: "ListNode", left: "int", right: "int" }, ret: "ListNode",
    about: "Reverse the nodes from position <code>left</code> to position <code>right</code> (counted from 1) and return the list.",
    c: ["1 ≤ left ≤ right ≤ number of nodes ≤ 500"],
    s: [S([1, 4, 3, 2, 5], [1, 2, 3, 4, 5], 2, 4), S([5], [5], 1, 1)],
    h: (r) => [[[3, 5], 1, 2], [[1, 2, 3], 3, 3], [[1, 2, 3], 1, 3], [r.ints(500, -99, 99), 100, 400]],
    check: (a, l, r) => {
      if (l < 1 || l > r || r > a.length) return "1 <= left <= right <= number of nodes is required";
    },
    solve(head, left, right) {
      const dummy = new ListNode(0, head);
      let before = dummy;
      for (let i = 1; i < left; i++) before = before.next;
      const first = before.next;
      for (let i = left; i < right; i++) {
        const moved = first.next;
        first.next = moved.next;
        moved.next = before.next;
        before.next = moved;
      }
      return dummy.next;
    },
    how: "Stop just before the block. Then repeatedly take the node after the block's original first node and insert it at the block's front.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 148, t: "Sort List", d: "M", p: ["Linked List", "Sorting", "Fast & Slow Pointers"], tags: ["Linked List"],
    fn: "sortList", args: { head: "ListNode" }, ret: "ListNode",
    about: "Sort the linked list in ascending order and return it. Aim for <code>O(n log n)</code> time.",
    c: ["0 ≤ number of nodes ≤ 5 · 10⁴"],
    s: [S([1, 2, 3, 4], [4, 2, 1, 3]), S([-1, 0, 3, 4, 5], [-1, 5, 3, 4, 0]), S([], [])],
    h: (r) => [[[1]], [[2, 1]], [[3, 3, 3]], [r.ints(50000, -100000, 100000)]],
    solve(head) {
      const sort = (node) => {
        if (!node || !node.next) return node;
        let slow = node, fast = node.next;
        while (fast && fast.next) {
          slow = slow.next;
          fast = fast.next.next;
        }
        let b = sort(slow.next);
        slow.next = null;
        let a = sort(node);
        const dummy = new ListNode();
        let tail = dummy;
        while (a && b) {
          if (a.val <= b.val) {
            tail = tail.next = a;
            a = a.next;
          } else {
            tail = tail.next = b;
            b = b.next;
          }
        }
        tail.next = a || b;
        return dummy.next;
      };
      return sort(head);
    },
    how: "Merge sort: split at the middle with slow and fast pointers, sort both parts, and merge them.",
    cost: "Time O(n log n), space O(log n)",
  },

  // ------------------------------------------------------------ Fast and slow pointers
  {
    n: 141, t: "Linked List Cycle", d: "E", p: ["Fast & Slow Pointers", "Linked List"], tags: ["Linked List"],
    fn: "hasCycle", args: { head: "ListNode", pos: "int" }, ret: "bool", cycle: true,
    about: "Return <code>true</code> if the linked list <code>head</code> contains a cycle. In the testcases, <code>pos</code> is the index of the node that the last node points back to, or <code>-1</code> for no cycle. Your function receives only <code>head</code>. Try to use constant space.",
    c: ["0 ≤ number of nodes ≤ 10⁴"],
    s: [S(true, [3, 2, 0, -4], 1), S(true, [1, 2], 0), S(false, [1], -1)],
    h: (r) => [[[], -1], [[1], 0], [[1, 1, 1], -1], [r.ints(10000, 0, 9), 9999], [r.ints(10000, 0, 9), -1], [r.ints(10000, 0, 9), 0]],
    check: (a, pos) => {
      if (pos < -1 || pos >= a.length) return "pos must be -1 or a valid node index";
    },
    solve(head) {
      let slow = head, fast = head;
      while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow === fast) return true;
      }
      return false;
    },
    how: "Floyd's algorithm: a pointer moving two steps catches one moving a single step only if there is a cycle.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 876, t: "Middle of the Linked List", d: "E", p: ["Fast & Slow Pointers", "Linked List"], tags: ["Linked List"],
    fn: "middleNode", args: { head: "ListNode" }, ret: "ListNode",
    about: "Return the middle node of the linked list. With two middle nodes, return the second one. The result is shown as the list that starts at that node.",
    c: ["1 ≤ number of nodes ≤ 1000"],
    s: [S([3, 4, 5], [1, 2, 3, 4, 5]), S([4, 5, 6], [1, 2, 3, 4, 5, 6])],
    h: (r) => [[[1]], [[1, 2]], [r.ints(999, 1, 100)], [r.ints(1000, 1, 100)]],
    check: (a) => (a.length ? undefined : "the list must not be empty"),
    solve(head) {
      let slow = head, fast = head;
      while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
      }
      return slow;
    },
    how: "Move one pointer a single step and the other two steps. When the fast one ends, the slow one is in the middle.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 19, t: "Remove Nth Node From End of List", d: "M", p: ["Fast & Slow Pointers", "Linked List"], tags: ["Linked List"],
    fn: "removeNthFromEnd", args: { head: "ListNode", n: "int" }, ret: "ListNode",
    about: "Remove the <code>n</code>-th node counted from the end of the linked list and return the head. Try to do it in one pass.",
    c: ["1 ≤ n ≤ number of nodes ≤ 1000"],
    s: [S([1, 2, 3, 5], [1, 2, 3, 4, 5], 2), S([], [1], 1), S([1], [1, 2], 1)],
    h: (r) => [[[1, 2], 2], [[1, 2, 3], 3], [r.ints(1000, 0, 100), 1000], [r.ints(1000, 0, 100), 437]],
    check: (a, n) => {
      if (n < 1 || n > a.length) return "n must be between 1 and the number of nodes";
    },
    solve(head, n) {
      const dummy = new ListNode(0, head);
      let fast = dummy, slow = dummy;
      for (let i = 0; i < n; i++) fast = fast.next;
      while (fast.next) {
        fast = fast.next;
        slow = slow.next;
      }
      slow.next = slow.next.next;
      return dummy.next;
    },
    how: "Keep two pointers n nodes apart. When the front one reaches the last node, the back one is just before the node to remove. A dummy head covers removing the first node.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 234, t: "Palindrome Linked List", d: "E", p: ["Fast & Slow Pointers", "Linked List"], tags: ["Linked List"],
    fn: "isPalindrome", args: { head: "ListNode" }, ret: "bool",
    about: "Return <code>true</code> if the values of the linked list read the same in both directions.",
    c: ["1 ≤ number of nodes ≤ 10⁵"],
    s: [S(true, [1, 2, 2, 1]), S(false, [1, 2])],
    h: (r) => {
      const a = r.ints(50000, 0, 9);
      return [[[1]], [[1, 2, 1]], [[1, 1, 2, 1]], [[...a, ...[...a].reverse()]], [[...a, 3, 4, ...[...a].reverse()]]];
    },
    solve(head) {
      let slow = head, fast = head;
      while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
      }
      let back = null;
      while (slow) [slow.next, back, slow] = [back, slow, slow.next];
      for (; back; back = back.next, head = head.next) if (back.val !== head.val) return false;
      return true;
    },
    how: "Find the middle, reverse the second half, and compare both halves. Copying to an array is simpler but uses O(n) space.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 202, t: "Happy Number", d: "E", p: ["Fast & Slow Pointers", "Math", "Hashing"], tags: ["Math", "Hash Table"],
    fn: "isHappy", args: { n: "int" }, ret: "bool",
    about: "Replace a number by the sum of the squares of its digits, again and again. The number is happy if this reaches <code>1</code>; otherwise it loops forever. Return whether <code>n</code> is happy.",
    c: ["1 ≤ n ≤ 2³¹ - 1"],
    s: [S(true, 19), S(false, 2)],
    h: () => [[1], [7], [4], [100], [1999999999], [2147483647]],
    check: (n) => {
      if (n < 1) return "n must be positive";
    },
    solve(n) {
      const next = (x) => {
        let sum = 0;
        for (; x > 0; x = Math.floor(x / 10)) sum += (x % 10) ** 2;
        return sum;
      };
      let slow = n, fast = next(n);
      while (fast !== 1 && slow !== fast) {
        slow = next(slow);
        fast = next(next(fast));
      }
      return fast === 1;
    },
    how: "The sequence either reaches 1 or enters a cycle. Detect the cycle with fast and slow pointers or a set of seen values.",
    cost: "Time O(log n), space O(1)",
  },
  {
    n: 287, t: "Find the Duplicate Number", d: "M", p: ["Fast & Slow Pointers", "Binary Search"], tags: ["Array"],
    fn: "findDuplicate", args: { nums: "int[]" }, ret: "int",
    about: "<code>nums</code> has <code>n + 1</code> integers, all between <code>1</code> and <code>n</code>. Exactly one value is repeated, possibly more than twice. Return it without changing the array and with constant extra space.",
    c: ["1 ≤ n ≤ 10⁵", "Exactly one value is repeated"],
    s: [S(2, [1, 3, 4, 2, 2]), S(3, [3, 1, 3, 4, 2]), S(3, [3, 3, 3, 3, 3])],
    h: (r) => [[[1, 1]], [[2, 2, 2]], [r.shuffle([...r.distinct(100000), 777])]],
    check: (a) => {
      if (a.length < 2 || a.some((x) => x < 1 || x >= a.length)) return "nums must hold n + 1 numbers between 1 and n";
      const seen = new Set(), twice = new Set();
      for (const x of a) (seen.has(x) ? twice : seen).add(x);
      if (twice.size !== 1) return "exactly one value must be repeated";
    },
    solve(nums) {
      let slow = nums[0], fast = nums[nums[0]];
      while (slow !== fast) {
        slow = nums[slow];
        fast = nums[nums[fast]];
      }
      slow = 0;
      while (slow !== fast) {
        slow = nums[slow];
        fast = nums[fast];
      }
      return slow;
    },
    how: "Read i → nums[i] as links. The repeated value is where the cycle begins, so use Floyd's cycle-start algorithm.",
    cost: "Time O(n), space O(1)",
  },

  // ------------------------------------------------------------ Tree DFS
  {
    n: 104, t: "Maximum Depth of Binary Tree", d: "E", p: ["Tree DFS", "Tree BFS"], tags: ["Tree"],
    fn: "maxDepth", args: { root: "TreeNode" }, ret: "int",
    about: "Return the number of nodes on the longest path from the root down to a leaf.",
    c: ["0 ≤ number of nodes ≤ 5000"],
    s: [S(3, [3, 9, 20, null, null, 15, 7]), S(2, [1, null, 2])],
    h: (r) => [[[]], [[1]], [leftChain(1000)], [r.tree(5000, -100, 100)]],
    solve(root) {
      const depth = (n) => (n ? 1 + Math.max(depth(n.left), depth(n.right)) : 0);
      return depth(root);
    },
    how: "An empty tree has depth 0. Otherwise the depth is 1 plus the larger depth of the two subtrees.",
    cost: "Time O(n), space O(height)",
  },
  {
    n: 94, t: "Binary Tree Inorder Traversal", d: "E", p: ["Tree DFS"], tags: ["Tree", "Stack"],
    fn: "inorderTraversal", args: { root: "TreeNode" }, ret: "int[]", lists: true,
    about: "Return the node values in inorder: left subtree, node, right subtree. As a follow-up, solve it without recursion.",
    c: ["0 ≤ number of nodes ≤ 5000"],
    s: [S([1, 3, 2], [1, null, 2, 3]), S([], []), S([1], [1])],
    h: (r) => [[[2, 1, 3]], [leftChain(1000)], [r.tree(5000, -100, 100)]],
    solve(root) {
      const out = [], stack = [];
      while (root || stack.length) {
        for (; root; root = root.left) stack.push(root);
        root = stack.pop();
        out.push(root.val);
        root = root.right;
      }
      return out;
    },
    how: "Push all left nodes, pop and record one, then continue with its right child. The recursive form is three lines.",
    cost: "Time O(n), space O(height)",
  },
  {
    n: 144, t: "Binary Tree Preorder Traversal", d: "E", p: ["Tree DFS"], tags: ["Tree", "Stack"],
    fn: "preorderTraversal", args: { root: "TreeNode" }, ret: "int[]", lists: true,
    about: "Return the node values in preorder: node, left subtree, right subtree.",
    c: ["0 ≤ number of nodes ≤ 5000"],
    s: [S([1, 2, 3], [1, null, 2, 3]), S([], [])],
    h: (r) => [[[1]], [[1, 2, 3, 4, 5, null, 8]], [r.tree(5000, -100, 100)]],
    solve(root) {
      const out = [], stack = [root];
      while (stack.length) {
        const n = stack.pop();
        if (!n) continue;
        out.push(n.val);
        stack.push(n.right, n.left);
      }
      return out;
    },
    how: "Use a stack and push the right child before the left, so the left one is handled first.",
    cost: "Time O(n), space O(height)",
  },
  {
    n: 145, t: "Binary Tree Postorder Traversal", d: "E", p: ["Tree DFS"], tags: ["Tree", "Stack"],
    fn: "postorderTraversal", args: { root: "TreeNode" }, ret: "int[]", lists: true,
    about: "Return the node values in postorder: left subtree, right subtree, node.",
    c: ["0 ≤ number of nodes ≤ 5000"],
    s: [S([3, 2, 1], [1, null, 2, 3]), S([], [])],
    h: (r) => [[[1]], [[1, 2, 3, 4, 5, null, 8]], [r.tree(5000, -100, 100)]],
    solve(root) {
      const out = [];
      const walk = (n) => {
        if (!n) return;
        walk(n.left);
        walk(n.right);
        out.push(n.val);
      };
      walk(root);
      return out;
    },
    how: "Visit both subtrees before recording the node.",
    cost: "Time O(n), space O(height)",
  },
  {
    n: 226, t: "Invert Binary Tree", d: "E", p: ["Tree DFS"], tags: ["Tree"],
    fn: "invertTree", args: { root: "TreeNode" }, ret: "TreeNode",
    about: "Mirror the binary tree, so that every left and right child are swapped, and return its root.",
    c: ["0 ≤ number of nodes ≤ 5000"],
    s: [S([4, 7, 2, 9, 6, 3, 1], [4, 2, 7, 1, 3, 6, 9]), S([2, 3, 1], [2, 1, 3]), S([], [])],
    h: (r) => [[[1, 2]], [[1, null, 2]], [r.tree(5000, -100, 100)]],
    solve(root) {
      const invert = (n) => {
        if (n) [n.left, n.right] = [invert(n.right), invert(n.left)];
        return n;
      };
      return invert(root);
    },
    how: "Swap the children of each node and do the same in both subtrees.",
    cost: "Time O(n), space O(height)",
  },
  {
    n: 100, t: "Same Tree", d: "E", p: ["Tree DFS"], tags: ["Tree"],
    fn: "isSameTree", args: { p: "TreeNode", q: "TreeNode" }, ret: "bool",
    about: "Return <code>true</code> if two binary trees have the same shape and the same values.",
    c: ["0 ≤ number of nodes ≤ 3000"],
    s: [S(true, [1, 2, 3], [1, 2, 3]), S(false, [1, 2], [1, null, 2]), S(false, [1, 2, 1], [1, 1, 2])],
    h: (r) => {
      const t = r.tree(3000, 0, 9);
      return [[[], []], [[1], []], [t, t], [t, [...t.slice(0, -1), 77]]];
    },
    solve(p, q) {
      const same = (a, b) => (!a || !b ? a === b : a.val === b.val && same(a.left, b.left) && same(a.right, b.right));
      return same(p, q);
    },
    how: "Both empty is equal, only one empty is not. Otherwise compare the values and both pairs of subtrees.",
    cost: "Time O(n), space O(height)",
  },
  {
    n: 101, t: "Symmetric Tree", d: "E", p: ["Tree DFS", "Tree BFS"], tags: ["Tree"],
    fn: "isSymmetric", args: { root: "TreeNode" }, ret: "bool",
    about: "Return <code>true</code> if the binary tree is a mirror image of itself around its centre.",
    c: ["1 ≤ number of nodes ≤ 1000"],
    s: [S(true, [1, 2, 2, 3, 4, 4, 3]), S(false, [1, 2, 2, null, 3, null, 3])],
    h: (r) => [[[1]], [[1, 2]], [[1, 2, 2, null, 3, 3]], [new Array(1023).fill(5).slice(0, 511)], [r.tree(1000, 0, 2)]],
    check: needTree,
    solve(root) {
      const mirror = (a, b) => (!a || !b ? a === b : a.val === b.val && mirror(a.left, b.right) && mirror(a.right, b.left));
      return mirror(root.left, root.right);
    },
    how: "Compare the left and right subtree crosswise: outer children with outer, inner with inner.",
    cost: "Time O(n), space O(height)",
  },
  {
    n: 543, t: "Diameter of Binary Tree", d: "E", p: ["Tree DFS"], tags: ["Tree"],
    fn: "diameterOfBinaryTree", args: { root: "TreeNode" }, ret: "int",
    about: "Return the number of edges on the longest path between any two nodes of the tree. The path does not have to pass through the root.",
    c: ["1 ≤ number of nodes ≤ 5000"],
    s: [S(3, [1, 2, 3, 4, 5]), S(1, [1, 2])],
    h: (r) => [[[1]], [[1, 2, null, 3, 4, 5, null, null, 6]], [leftChain(1000)], [r.tree(5000, 0, 9)]],
    check: needTree,
    solve(root) {
      let best = 0;
      const depth = (n) => {
        if (!n) return 0;
        const l = depth(n.left), r = depth(n.right);
        best = Math.max(best, l + r);
        return 1 + Math.max(l, r);
      };
      depth(root);
      return best;
    },
    how: "While computing depths, the longest path through a node is left depth plus right depth. Keep the maximum.",
    cost: "Time O(n), space O(height)",
  },
  {
    n: 110, t: "Balanced Binary Tree", d: "E", p: ["Tree DFS"], tags: ["Tree"],
    fn: "isBalanced", args: { root: "TreeNode" }, ret: "bool",
    about: "A tree is height-balanced when, at every node, the depths of the two subtrees differ by at most <code>1</code>. Return whether the given tree is.",
    c: ["0 ≤ number of nodes ≤ 5000"],
    s: [S(true, [3, 9, 20, null, null, 15, 7]), S(false, [1, 2, 2, 3, 3, null, null, 4, 4]), S(true, [])],
    h: (r) => [[[1]], [[1, null, 2, null, 3]], [[1, 2, 2, 3, null, null, 3, 4, null, null, 4]], [new Array(4095).fill(1)], [r.tree(5000, 0, 9)]],
    solve(root) {
      const depth = (n) => {
        if (!n) return 0;
        const l = depth(n.left), r = depth(n.right);
        return l < 0 || r < 0 || Math.abs(l - r) > 1 ? -1 : 1 + Math.max(l, r);
      };
      return depth(root) >= 0;
    },
    how: "Compute depths bottom-up and return -1 as soon as a subtree is unbalanced.",
    cost: "Time O(n), space O(height)",
  },
  {
    n: 112, t: "Path Sum", d: "E", p: ["Tree DFS"], tags: ["Tree"],
    fn: "hasPathSum", args: { root: "TreeNode", targetSum: "int" }, ret: "bool",
    about: "Return <code>true</code> if some path from the root to a <strong>leaf</strong> has values that add up to <code>targetSum</code>.",
    c: ["0 ≤ number of nodes ≤ 5000"],
    s: [S(true, [5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1], 22), S(false, [1, 2, 3], 5), S(false, [], 0)],
    h: (r) => [[[1, 2], 1], [[1], 1], [[-2, null, -3], -5], [r.tree(5000, -50, 50), 123], [r.tree(5000, 1, 50), 100000]],
    solve(root, targetSum) {
      const find = (n, left) => {
        if (!n) return false;
        if (!n.left && !n.right) return left === n.val;
        return find(n.left, left - n.val) || find(n.right, left - n.val);
      };
      return find(root, targetSum);
    },
    how: "Subtract the node's value on the way down and check the remainder only at leaves.",
    cost: "Time O(n), space O(height)",
  },
  {
    n: 236, t: "Lowest Common Ancestor of a Binary Tree", d: "M", p: ["Tree DFS"], tags: ["Tree"],
    fn: "lowestCommonAncestor", args: { root: "TreeNode", p: "node", q: "node" }, ret: "node",
    about: "Return the lowest node of the tree that has both <code>p</code> and <code>q</code> in its subtree. A node counts as part of its own subtree. All values are distinct. Testcases give <code>p</code> and <code>q</code> by value; your function receives the nodes and returns a node.",
    c: ["2 ≤ number of nodes ≤ 5000", "p and q are different and exist in the tree"],
    s: [S(3, [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 1), S(5, [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 4), S(1, [1, 2], 1, 2)],
    h: (r) => [[[1, 2, 3], 2, 3], [leftChain(1000), 999, 1000], [r.uniqueTree(5000), 17, 4242], [r.uniqueTree(5000), 1, 2]],
    check: (t, p, q) => {
      const v = t.filter((x) => x !== null);
      if (new Set(v).size !== v.length) return "all values must be distinct";
      if (p === q || !v.includes(p) || !v.includes(q)) return "p and q must be different values of the tree";
    },
    solve(root, p, q) {
      const find = (n) => {
        if (!n || n === p || n === q) return n;
        const l = find(n.left), r = find(n.right);
        return l && r ? n : l || r;
      };
      return find(root);
    },
    how: "Search both subtrees. If each side finds one of the nodes, the current node is the answer; otherwise pass up whatever was found.",
    cost: "Time O(n), space O(height)",
  },
  {
    n: 124, t: "Binary Tree Maximum Path Sum", d: "H", p: ["Tree DFS"], tags: ["Tree", "Dynamic Programming"],
    fn: "maxPathSum", args: { root: "TreeNode" }, ret: "int",
    about: "A path is a chain of connected nodes that visits each node at most once. It needs at least one node and does not have to pass through the root. Return the largest sum of values on any path.",
    c: ["1 ≤ number of nodes ≤ 5000", "-1000 ≤ value ≤ 1000"],
    s: [S(6, [1, 2, 3]), S(42, [-10, 9, 20, null, null, 15, 7])],
    h: (r) => [[[-3]], [[2, -1]], [[-2, -1]], [[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1]], [r.tree(5000, -1000, 1000)]],
    check: needTree,
    solve(root) {
      let best = -Infinity;
      const gain = (n) => {
        if (!n) return 0;
        const l = Math.max(0, gain(n.left)), r = Math.max(0, gain(n.right));
        best = Math.max(best, n.val + l + r);
        return n.val + Math.max(l, r);
      };
      gain(root);
      return best;
    },
    how: "Each node returns the best downward path starting at it. The best path bending at a node uses both sides; ignore negative sides.",
    cost: "Time O(n), space O(height)",
  },

  // ------------------------------------------------------------ Tree BFS
  {
    n: 102, t: "Binary Tree Level Order Traversal", d: "M", p: ["Tree BFS"], tags: ["Tree", "Queue"],
    fn: "levelOrder", args: { root: "TreeNode" }, ret: "int[][]", lists: true,
    about: "Return the node values level by level, from top to bottom and left to right, as one list per level.",
    c: ["0 ≤ number of nodes ≤ 5000"],
    s: [S([[3], [9, 20], [15, 7]], [3, 9, 20, null, null, 15, 7]), S([[1]], [1]), S([], [])],
    h: (r) => [[[1, 2, 3, 4, null, null, 5]], [leftChain(1000)], [r.tree(5000, -99, 99)]],
    solve(root) {
      const out = [];
      let level = root ? [root] : [];
      while (level.length) {
        out.push(level.map((n) => n.val));
        level = level.flatMap((n) => [n.left, n.right]).filter(Boolean);
      }
      return out;
    },
    how: "BFS with a queue. Handle all nodes that are in the queue at the start of a round as one level.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 103, t: "Binary Tree Zigzag Level Order Traversal", d: "M", p: ["Tree BFS"], tags: ["Tree", "Queue"],
    fn: "zigzagLevelOrder", args: { root: "TreeNode" }, ret: "int[][]", lists: true,
    about: "Return the values level by level in zigzag order: first level left to right, second level right to left, and so on.",
    c: ["0 ≤ number of nodes ≤ 5000"],
    s: [S([[3], [20, 9], [15, 7]], [3, 9, 20, null, null, 15, 7]), S([], [])],
    h: (r) => [[[1]], [[1, 2, 3, 4, null, null, 5]], [r.tree(5000, -99, 99)]],
    solve(root) {
      const out = [];
      let level = root ? [root] : [];
      while (level.length) {
        const values = level.map((n) => n.val);
        out.push(out.length % 2 ? values.reverse() : values);
        level = level.flatMap((n) => [n.left, n.right]).filter(Boolean);
      }
      return out;
    },
    how: "Normal level-order BFS, but reverse the values of every second level.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 199, t: "Binary Tree Right Side View", d: "M", p: ["Tree BFS", "Tree DFS"], tags: ["Tree", "Queue"],
    fn: "rightSideView", args: { root: "TreeNode" }, ret: "int[]", lists: true,
    about: "Imagine looking at the tree from its right side. Return the values you see, from top to bottom: the last node of each level.",
    c: ["0 ≤ number of nodes ≤ 5000"],
    s: [S([1, 3, 4], [1, 2, 3, null, 5, null, 4]), S([1, 3], [1, null, 3]), S([], [])],
    h: (r) => [[[1, 2]], [[1, 2, 3, 4]], [r.tree(5000, -99, 99)]],
    solve(root) {
      const out = [];
      let level = root ? [root] : [];
      while (level.length) {
        out.push(level[level.length - 1].val);
        level = level.flatMap((n) => [n.left, n.right]).filter(Boolean);
      }
      return out;
    },
    how: "BFS and keep the last node of each level. DFS that visits the right child first also works.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 111, t: "Minimum Depth of Binary Tree", d: "E", p: ["Tree BFS", "Tree DFS"], tags: ["Tree", "Queue"],
    fn: "minDepth", args: { root: "TreeNode" }, ret: "int",
    about: "Return the number of nodes on the shortest path from the root to the nearest <strong>leaf</strong>.",
    c: ["0 ≤ number of nodes ≤ 5000"],
    s: [S(2, [3, 9, 20, null, null, 15, 7]), S(5, [2, null, 3, null, 4, null, 5, null, 6])],
    h: (r) => [[[]], [[1]], [[1, 2]], [leftChain(1000)], [r.tree(5000, 0, 9)]],
    solve(root) {
      let level = root ? [root] : [], depth = 0;
      while (level.length) {
        depth++;
        if (level.some((n) => !n.left && !n.right)) return depth;
        level = level.flatMap((n) => [n.left, n.right]).filter(Boolean);
      }
      return 0;
    },
    how: "BFS finds the nearest leaf first. With recursion, take care: a node with one child is not a leaf.",
    cost: "Time O(n), space O(n)",
  },

  // ------------------------------------------------------------ BST
  {
    n: 700, t: "Search in a Binary Search Tree", d: "E", p: ["Binary Search Tree"], tags: ["Tree", "BST"],
    fn: "searchBST", args: { root: "TreeNode", val: "int" }, ret: "TreeNode",
    about: "Find the node with value <code>val</code> in the binary search tree and return it. The result is shown as its subtree. Return <code>null</code> if the value is missing.",
    c: ["1 ≤ number of nodes ≤ 5000", "The tree is a BST"],
    s: [S([2, 1, 3], [4, 2, 7, 1, 3], 2), S([], [4, 2, 7, 1, 3], 5)],
    h: (r) => [[[1], 1], [r.bst(5000), 2500], [r.bst(5000), 6000]],
    solve(root, val) {
      while (root && root.val !== val) root = val < root.val ? root.left : root.right;
      return root;
    },
    how: "Go left for smaller and right for larger values.",
    cost: "Time O(height), space O(1)",
  },
  {
    n: 98, t: "Validate Binary Search Tree", d: "M", p: ["Binary Search Tree", "Tree DFS"], tags: ["Tree", "BST"],
    fn: "isValidBST", args: { root: "TreeNode" }, ret: "bool",
    about: "Return <code>true</code> if the tree is a valid binary search tree: everything in a node's left subtree is strictly smaller than the node, and everything in its right subtree strictly larger.",
    c: ["1 ≤ number of nodes ≤ 5000"],
    s: [S(true, [2, 1, 3]), S(false, [5, 1, 4, null, null, 3, 6])],
    h: (r) => [[[1]], [[2, 2, 2]], [[5, 4, 6, null, null, 3, 7]], [[2147483647]], [r.bst(5000)], [r.uniqueTree(5000)]],
    check: needTree,
    solve(root) {
      const valid = (n, low, high) => !n || (n.val > low && n.val < high && valid(n.left, low, n.val) && valid(n.right, n.val, high));
      return valid(root, -Infinity, Infinity);
    },
    how: "Pass down the allowed range. Comparing only with direct children is the usual mistake. Alternatively, the inorder traversal must be strictly increasing.",
    cost: "Time O(n), space O(height)",
  },
  {
    n: 230, t: "Kth Smallest Element in a BST", d: "M", p: ["Binary Search Tree", "Tree DFS"], tags: ["Tree", "BST"],
    fn: "kthSmallest", args: { root: "TreeNode", k: "int" }, ret: "int",
    about: "Return the <code>k</code>-th smallest value (counted from 1) in the binary search tree.",
    c: ["1 ≤ k ≤ number of nodes ≤ 5000"],
    s: [S(1, [3, 1, 4, null, 2], 1), S(3, [5, 3, 6, 2, 4, null, null, 1], 3)],
    h: (r) => [[[1], 1], [r.bst(5000), 1], [r.bst(5000), 5000], [r.bst(5000), 2345]],
    check: (t, k) => {
      if (k < 1 || k > t.filter((x) => x !== null).length) return "k must be between 1 and the number of nodes";
    },
    solve(root, k) {
      const stack = [];
      for (;;) {
        for (; root; root = root.left) stack.push(root);
        root = stack.pop();
        if (--k === 0) return root.val;
        root = root.right;
      }
    },
    how: "Inorder traversal visits a BST in ascending order, so stop at the k-th node.",
    cost: "Time O(height + k), space O(height)",
  },
  {
    n: 235, t: "Lowest Common Ancestor of a Binary Search Tree", d: "M", p: ["Binary Search Tree"], tags: ["Tree", "BST"],
    fn: "lowestCommonAncestor", args: { root: "TreeNode", p: "node", q: "node" }, ret: "node",
    about: "Return the lowest node of the binary search tree that has both <code>p</code> and <code>q</code> in its subtree. A node counts as part of its own subtree. Testcases give <code>p</code> and <code>q</code> by value; your function receives the nodes and returns a node.",
    c: ["2 ≤ number of nodes ≤ 5000", "p and q are different and exist in the tree"],
    s: [S(6, [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 8), S(2, [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 4)],
    h: (r) => [[[2, 1], 2, 1], [r.bst(5000), 1, 5000], [r.bst(5000), 1200, 1210], [r.bst(5000), 4001, 4000]],
    check: (t, p, q) => {
      if (p === q || !t.includes(p) || !t.includes(q)) return "p and q must be different values of the tree";
    },
    solve(root, p, q) {
      while (root) {
        if (p.val < root.val && q.val < root.val) root = root.left;
        else if (p.val > root.val && q.val > root.val) root = root.right;
        else return root;
      }
      return null;
    },
    how: "If both values are on the same side, go there. The first node where they separate is the answer.",
    cost: "Time O(height), space O(1)",
  },

  // ------------------------------------------------------------ Heap
  {
    n: 215, t: "Kth Largest Element in an Array", d: "M", p: ["Heap / Top K", "Sorting"], tags: ["Array", "Heap"],
    fn: "findKthLargest", args: { nums: "int[]", k: "int" }, ret: "int",
    about: "Return the <code>k</code>-th largest element of <code>nums</code> in sorted order. Duplicates count separately. Try to do better than sorting everything.",
    c: ["1 ≤ k ≤ nums.length ≤ 10⁵", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    s: [S(5, [3, 2, 1, 5, 6, 4], 2), S(4, [3, 2, 3, 1, 2, 4, 5, 5, 6], 4)],
    h: (r) => [[[1], 1], [[2, 2], 2], [[-1, -5], 2], [r.ints(100000, -10000, 10000), 50000], [r.ints(100000, -10000, 10000), 3]],
    check: (a, k) => {
      if (k < 1 || k > a.length) return "k must be between 1 and nums.length";
    },
    solve(nums, k) {
      const a = [...nums].sort((x, y) => y - x);
      return a[k - 1];
    },
    how: "Sorting works in O(n log n). Better: keep a min-heap of the k largest values, whose top is the answer, or use quickselect.",
    cost: "Time O(n log k) with a heap, space O(k)",
  },
  {
    n: 1046, t: "Last Stone Weight", d: "E", p: ["Heap / Top K"], tags: ["Array", "Heap"],
    fn: "lastStoneWeight", args: { stones: "int[]" }, ret: "int",
    about: "Repeatedly smash the two heaviest stones together. Equal stones both vanish; otherwise the heavier one keeps the difference as its weight. Return the weight of the last stone, or <code>0</code> if none is left.",
    c: ["1 ≤ stones.length ≤ 1000", "1 ≤ stones[i] ≤ 1000"],
    s: [S(1, [2, 7, 4, 1, 8, 1]), S(1, [1])],
    h: (r) => [[[2, 2]], [[3, 7, 2]], [[10, 4, 2, 10]], [r.ints(1000, 1, 1000)]],
    check: (a) => {
      if (a.length > 1000 || a.some((x) => x < 1)) return "use at most 1000 stones with positive weights";
    },
    solve(stones) {
      const a = [...stones].sort((x, y) => x - y);
      while (a.length > 1) {
        const rest = a.pop() - a.pop();
        if (rest === 0) continue;
        let i = a.length;
        while (i > 0 && a[i - 1] > rest) i--;
        a.splice(i, 0, rest);
      }
      return a[0] || 0;
    },
    how: "Use a max-heap: pop two stones and push back the difference. This version keeps a sorted array instead, as JavaScript has no built-in heap.",
    cost: "Time O(n log n) with a heap, space O(n)",
  },
  {
    n: 973, t: "K Closest Points to Origin", d: "M", p: ["Heap / Top K", "Sorting"], tags: ["Array", "Heap", "Math"],
    fn: "kClosest", args: { points: "int[][]", k: "int" }, ret: "int[][]", compare: "unordered",
    about: "Return the <code>k</code> points of <code>points</code> that are closest to <code>(0, 0)</code>, in any order. The answer is unique.",
    c: ["1 ≤ k ≤ points.length ≤ 10⁴", "-10⁴ ≤ x, y ≤ 10⁴"],
    s: [S([[-2, 2]], [[1, 3], [-2, 2]], 1), S([[3, 3], [-2, 4]], [[3, 3], [5, -1], [-2, 4]], 2)],
    h: (r) => [[[[0, 0]], 1], [[[1, 0], [0, 2]], 2], [r.distinct(10000).map((x) => [x % 2 ? x : -x, 0]), 4000]],
    check: (a, k) => {
      if (a.some((p) => p.length !== 2) || k < 1 || k > a.length) return "points must be [x, y] and k between 1 and their number";
      const d = a.map(([x, y]) => x * x + y * y).sort((x, y) => x - y);
      if (d[k - 1] === d[k]) return "the answer must be unique, but there is a tie at position k";
    },
    solve: (points, k) => [...points].sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2).slice(0, k),
    how: "Compare squared distances; no root is needed. Sort, or keep a max-heap of size k and drop the farthest point.",
    cost: "Time O(n log k) with a heap, space O(k)",
  },
  {
    n: 23, t: "Merge k Sorted Lists", d: "H", p: ["Heap / Top K", "Linked List"], tags: ["Linked List", "Heap"],
    fn: "mergeKLists", args: { lists: "ListNode[]" }, ret: "ListNode",
    about: "<code>lists</code> is an array of sorted linked lists. Merge them all into one sorted linked list and return its head.",
    c: ["0 ≤ lists.length ≤ 2000", "At most 10⁴ nodes in total"],
    s: [S([1, 1, 2, 3, 4, 4, 5, 6], [[1, 4, 5], [1, 3, 4], [2, 6]]), S([], []), S([], [[]])],
    h: (r) => [[[[1]]], [[[], [1], []]], [[[2], [1]]], [Array.from({ length: 2000 }, () => r.sorted(r.int(0, 9), -9999, 9999))]],
    check: (a) => {
      if (!a.every(ascending)) return "every list must be sorted";
    },
    solve(lists) {
      const merge = (a, b) => {
        const dummy = new ListNode();
        let tail = dummy;
        while (a && b) {
          if (a.val <= b.val) {
            tail = tail.next = a;
            a = a.next;
          } else {
            tail = tail.next = b;
            b = b.next;
          }
        }
        tail.next = a || b;
        return dummy.next;
      };
      while (lists.length > 1) {
        const next = [];
        for (let i = 0; i < lists.length; i += 2) next.push(merge(lists[i], lists[i + 1] || null));
        lists = next;
      }
      return lists[0] || null;
    },
    how: "Merge lists in pairs until one remains. Or keep the front node of every list in a min-heap and always take the smallest.",
    cost: "Time O(n log k), space O(1)",
  },
  {
    n: 703, t: "Kth Largest Element in a Stream", d: "E", p: ["Heap / Top K", "Design"], tags: ["Heap", "Design"],
    design: { name: "KthLargest", ctor: { k: "int", nums: "int[]" }, methods: { add: [{ val: "int" }, "int"] } },
    about: "Design a class that reports the <code>k</code>-th largest value of a growing collection. The constructor receives <code>k</code> and the first values <code>nums</code>. <code>add(val)</code> adds a value and returns the current <code>k</code>-th largest. Duplicates count separately.",
    c: ["1 ≤ k ≤ nums.length + 1", "At most 2000 calls to add"],
    s: [S([null, 4, 5, 5, 8, 8], ["KthLargest", "add", "add", "add", "add", "add"], [[3, [4, 5, 8, 2]], [3], [5], [10], [9], [4]])],
    h: (r) => [[["KthLargest", "add", "add"], [[1, []], [-3], [-2]]],
      [["KthLargest", ...new Array(2000).fill("add")], [[500, r.ints(1000, -9999, 9999)], ...r.ints(2000, -9999, 9999).map((x) => [x])]]],
    solve: class KthLargest {
      constructor(k, nums) {
        this.k = k;
        this.top = [...nums].sort((a, b) => b - a).slice(0, k);
      }
      add(val) {
        let i = this.top.length;
        while (i > 0 && this.top[i - 1] < val) i--;
        this.top.splice(i, 0, val);
        if (this.top.length > this.k) this.top.pop();
        return this.top[this.k - 1];
      }
    },
    how: "Only the k largest values matter. Keep them in a min-heap of size k; its top is the answer. This version keeps a sorted array instead.",
    cost: "Time O(log k) per add with a heap, space O(k)",
  },
  {
    n: 295, t: "Find Median from Data Stream", d: "H", p: ["Heap / Top K", "Design"], tags: ["Heap", "Design"],
    design: { name: "MedianFinder", ctor: {}, methods: { addNum: [{ num: "int" }, "void"], findMedian: [{}, "double"] } },
    about: "Design a class that receives numbers one at a time. <code>addNum(num)</code> adds a number. <code>findMedian()</code> returns the median of all numbers so far; with an even count, that is the average of the two middle ones.",
    c: ["findMedian is called only after at least one number", "At most 10⁴ calls"],
    s: [S([null, null, null, 1.5, null, 2], ["MedianFinder", "addNum", "addNum", "findMedian", "addNum", "findMedian"], [[], [1], [2], [], [3], []])],
    h: (r) => {
      const ops = ["MedianFinder"], args = [[]];
      for (let i = 0; i < 5000; i++) {
        ops.push("addNum", "findMedian");
        args.push([r.int(-100000, 100000)], []);
      }
      return [[["MedianFinder", "addNum", "findMedian"], [[], [-5], []]], [ops, args]];
    },
    solve: class MedianFinder {
      constructor() {
        this.a = [];
      }
      addNum(num) {
        let l = 0, r = this.a.length;
        while (l < r) {
          const mid = (l + r) >> 1;
          if (this.a[mid] < num) l = mid + 1;
          else r = mid;
        }
        this.a.splice(l, 0, num);
      }
      findMedian() {
        const n = this.a.length, mid = n >> 1;
        return n % 2 ? this.a[mid] : (this.a[mid - 1] + this.a[mid]) / 2;
      }
    },
    how: "Keep a max-heap with the smaller half and a min-heap with the larger half, equal in size up to one. The median is at the tops. The JavaScript version inserts into a sorted array by binary search.",
    cost: "Time O(log n) per add with heaps, O(1) for the median. Space O(n)",
  },

  // ------------------------------------------------------------ Graph BFS / DFS
  {
    n: 733, t: "Flood Fill", d: "E", p: ["Graph BFS / DFS", "Matrix Traversal"], tags: ["Graph", "Matrix"],
    fn: "floodFill", args: { image: "int[][]", sr: "int", sc: "int", color: "int" }, ret: "int[][]",
    about: "Start at pixel <code>image[sr][sc]</code>. Recolour it, and all pixels connected to it horizontally or vertically through pixels of the same original colour, to <code>color</code>. Return the image.",
    c: ["1 ≤ rows, columns ≤ 50", "0 ≤ colour < 2¹⁶"],
    s: [S([[2, 2, 2], [2, 2, 0], [2, 0, 1]], [[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2), S([[0, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 0, 0]], 0, 0, 0)],
    h: (r) => [[[[5]], 0, 0, 6], [[[0, 0, 0], [0, 1, 1]], 1, 1, 1], [r.grid(50, 50, 0, 1), 25, 25, 7], [new Array(50).fill(new Array(50).fill(3)), 0, 0, 4]],
    check: (g, a, b) => {
      if (!rectangular(g)) return "all rows must have the same non-zero length";
      if (!g[a] || g[a][b] === undefined) return "sr and sc must lie inside the image";
    },
    solve(image, sr, sc, color) {
      const old = image[sr][sc];
      if (old === color) return image;
      const fill = (i, j) => {
        if (!image[i] || image[i][j] !== old) return;
        image[i][j] = color;
        fill(i + 1, j);
        fill(i - 1, j);
        fill(i, j + 1);
        fill(i, j - 1);
      };
      fill(sr, sc);
      return image;
    },
    how: "DFS or BFS from the start pixel. If the new colour equals the old one, return at once, or the search never ends.",
    cost: "Time O(m · n), space O(m · n)",
  },
  {
    n: 695, t: "Max Area of Island", d: "M", p: ["Graph BFS / DFS", "Matrix Traversal"], tags: ["Graph", "Matrix"],
    fn: "maxAreaOfIsland", args: { grid: "int[][]" }, ret: "int",
    about: "In <code>grid</code>, <code>1</code> is land and <code>0</code> is water. An island is a group of land cells connected horizontally or vertically. Return the number of cells of the largest island, or <code>0</code>.",
    c: ["1 ≤ rows, columns ≤ 50"],
    s: [S(4, [[1, 1, 0, 0, 0], [1, 1, 0, 0, 0], [0, 0, 0, 1, 1], [0, 0, 0, 1, 0]]), S(0, [[0, 0, 0, 0]])],
    h: (r) => [[[[1]]], [[[1, 0, 1], [1, 1, 1]]], [r.grid(50, 50, 0, 1)], [new Array(50).fill(new Array(50).fill(1))]],
    check: (g) => {
      if (!rectangular(g)) return "all rows must have the same non-zero length";
    },
    solve(grid) {
      const area = (i, j) => {
        if (!grid[i] || grid[i][j] !== 1) return 0;
        grid[i][j] = 0;
        return 1 + area(i + 1, j) + area(i - 1, j) + area(i, j + 1) + area(i, j - 1);
      };
      let best = 0;
      for (let i = 0; i < grid.length; i++) for (let j = 0; j < grid[0].length; j++) best = Math.max(best, area(i, j));
      return best;
    },
    how: "Flood-fill each island once: mark the cell as visited, then add up the areas of its 4 neighbours.",
    cost: "Time O(m · n), space O(m · n)",
  },
  {
    n: 1971, t: "Find if Path Exists in Graph", d: "E", p: ["Graph BFS / DFS", "Union Find"], tags: ["Graph"],
    fn: "validPath", args: { n: "int", edges: "int[][]", source: "int", destination: "int" }, ret: "bool",
    about: "An undirected graph has nodes <code>0..n-1</code>, and each <code>edges[i] = [a, b]</code> connects two of them. Return whether a path leads from <code>source</code> to <code>destination</code>.",
    c: ["1 ≤ n ≤ 2 · 10⁴", "0 ≤ edges.length ≤ 2 · 10⁴"],
    s: [S(true, 3, [[0, 1], [1, 2], [2, 0]], 0, 2), S(false, 6, [[0, 1], [0, 2], [3, 5], [5, 4], [4, 3]], 0, 5)],
    h: (r) => [[1, [], 0, 0], [2, [], 0, 1], [20000, Array.from({ length: 19999 }, (_, i) => [i, i + 1]), 0, 19999], [20000, randomEdges(r, 20000, 9000), 5, 19000]],
    check: (n, e, a, b) => {
      if (!edgesWithin(n, [...e, [a, b]])) return "nodes must be between 0 and n - 1";
    },
    solve(n, edges, source, destination) {
      const next = Array.from({ length: n }, () => []);
      for (const [a, b] of edges) {
        next[a].push(b);
        next[b].push(a);
      }
      const seen = new Set([source]);
      for (const node of seen) for (const other of next[node]) seen.add(other);
      return seen.has(destination);
    },
    how: "Build an adjacency list and run BFS or DFS from the source. Union Find also works.",
    cost: "Time O(V + E), space O(V + E)",
  },
  {
    n: 785, t: "Is Graph Bipartite?", d: "M", p: ["Graph BFS / DFS"], tags: ["Graph"],
    fn: "isBipartite", args: { graph: "int[][]" }, ret: "bool",
    about: "<code>graph[i]</code> lists the neighbours of node <code>i</code> in an undirected graph. Return whether the nodes can be split into two groups so that every edge connects nodes of different groups. The graph may have several parts.",
    c: ["1 ≤ number of nodes ≤ 1000"],
    s: [S(false, [[1, 2, 3], [0, 2], [0, 1, 3], [0, 2]]), S(true, [[1, 3], [0, 2], [1, 3], [0, 2]])],
    h: () => {
      const ring = (n) => Array.from({ length: n }, (_, i) => [(i + 1) % n, (i + n - 1) % n]);
      return [[[[]]], [[[], [2], [1]]], [ring(1000)], [ring(999)], [[[1], [0], [3, 4], [2, 4], [2, 3]]]];
    },
    check: (g) => {
      if (!g.every((list, i) => list.every((j) => g[j] && g[j].includes(i)))) return "if a lists b, then b must list a";
    },
    solve(graph) {
      const color = new Array(graph.length).fill(0);
      for (let i = 0; i < graph.length; i++) {
        if (color[i]) continue;
        color[i] = 1;
        const stack = [i];
        while (stack.length) {
          const a = stack.pop();
          for (const b of graph[a]) {
            if (color[b] === color[a]) return false;
            if (!color[b]) {
              color[b] = -color[a];
              stack.push(b);
            }
          }
        }
      }
      return true;
    },
    how: "Colour nodes alternately with BFS or DFS. Two neighbours with the same colour mean no. Start again for every uncoloured part.",
    cost: "Time O(V + E), space O(V)",
  },

  // ------------------------------------------------------------ Topological sort
  {
    n: 210, t: "Course Schedule II", d: "M", p: ["Topological Sort", "Graph BFS / DFS"], tags: ["Graph"],
    fn: "findOrder", args: { numCourses: "int", prerequisites: "int[][]" }, ret: "int[]",
    about: "Courses are numbered <code>0..numCourses-1</code>, and <code>[a, b]</code> means that <code>b</code> must be taken before <code>a</code>. Return any order in which all courses can be taken, or an empty array if it is impossible.",
    c: ["1 ≤ numCourses ≤ 2000", "0 ≤ prerequisites.length ≤ 5000"],
    s: [S([0, 1], 2, [[1, 0]]), S([0, 1, 2, 3], 4, [[1, 0], [2, 0], [3, 1], [3, 2]]), S([0], 1, [])],
    h: (r) => [[2, [[0, 1], [1, 0]]], [3, [[1, 0], [1, 2], [0, 1]]], [3, []], [2000, randomEdges(r, 2000, 5000).map(([a, b]) => [Math.max(a, b), Math.min(a, b)])]],
    accept([n, pre], out) {
      const expected = this.solve(n, pre);
      if (!Array.isArray(out) || out.length !== expected.length) return false;
      if (!expected.length) return true;
      const at = new Map(out.map((x, i) => [x, i]));
      return at.size === n && out.every((x) => Number.isInteger(x) && x >= 0 && x < n) && pre.every(([a, b]) => at.get(b) < at.get(a));
    },
    check: (n, e) => {
      if (n > 2000 || !edgesWithin(n, e)) return "courses must be between 0 and numCourses - 1";
    },
    solve(numCourses, prerequisites) {
      const next = Array.from({ length: numCourses }, () => []), need = new Array(numCourses).fill(0);
      for (const [a, b] of prerequisites) {
        next[b].push(a);
        need[a]++;
      }
      const order = [];
      for (let i = 0; i < numCourses; i++) if (!need[i]) order.push(i);
      for (const b of order) for (const a of next[b]) if (--need[a] === 0) order.push(a);
      return order.length === numCourses ? order : [];
    },
    how: "Kahn's algorithm: take courses with no open prerequisites and release the ones that depend on them. If some are never released, there is a cycle.",
    cost: "Time O(V + E), space O(V + E)",
  },
  {
    n: 802, t: "Find Eventual Safe States", d: "M", p: ["Topological Sort", "Graph BFS / DFS"], tags: ["Graph"],
    fn: "eventualSafeNodes", args: { graph: "int[][]" }, ret: "int[]", lists: true,
    about: "<code>graph[i]</code> lists the nodes that node <code>i</code> points to in a directed graph. A node is safe if every walk starting from it must end after finitely many steps. Return all safe nodes in ascending order.",
    c: ["1 ≤ number of nodes ≤ 2000"],
    s: [S([2, 4, 5, 6], [[1, 2], [2, 3], [5], [0], [5], [], []]), S([4], [[1, 2, 3, 4], [1, 2], [3, 4], [0, 4], []])],
    h: (r) => {
      const g = Array.from({ length: 2000 }, () => []);
      for (const [a, b] of randomEdges(r, 2000, 2500)) g[a].push(b);
      return [[[[]]], [[[0]]], [[[1], []]], [g]];
    },
    check: (g) => {
      if (!g.every((list) => list.every((j) => g[j]))) return "every listed node must exist";
    },
    solve(graph) {
      const state = new Array(graph.length).fill(0); // 1: in progress or unsafe, 2: safe
      const safe = (i) => {
        if (state[i]) return state[i] === 2;
        state[i] = 1;
        for (const j of graph[i]) if (!safe(j)) return false;
        state[i] = 2;
        return true;
      };
      return graph.map((_, i) => i).filter(safe);
    },
    how: "A node is unsafe if it can reach a cycle. DFS with three states finds this; topological sort on the reversed graph also works.",
    cost: "Time O(V + E), space O(V)",
  },

  // ------------------------------------------------------------ Shortest path
  {
    n: 1091, t: "Shortest Path in Binary Matrix", d: "M", p: ["Shortest Path", "Graph BFS / DFS"], tags: ["Graph", "Matrix", "Queue"],
    fn: "shortestPathBinaryMatrix", args: { grid: "int[][]" }, ret: "int",
    about: "Walk through the square <code>grid</code> from the top-left to the bottom-right cell, using only cells with value <code>0</code>. You may move in all 8 directions. Return the number of cells on the shortest path, or <code>-1</code>.",
    c: ["1 ≤ n ≤ 100", "grid is n x n and holds 0 and 1"],
    s: [S(2, [[0, 1], [1, 0]]), S(4, [[0, 0, 0], [1, 1, 0], [1, 1, 0]]), S(-1, [[1, 0, 0], [1, 1, 0], [1, 1, 0]])],
    h: (r) => {
      const g = r.grid(100, 100, 0, 3).map((row) => row.map((x) => (x === 0 ? 1 : 0)));
      g[0][0] = g[99][99] = 0;
      return [[[[0]]], [[[1]]], [[[0, 0], [0, 1]]], [new Array(100).fill(new Array(100).fill(0))], [g]];
    },
    check: (g) => {
      if (g.some((row) => row.length !== g.length || row.some((x) => x !== 0 && x !== 1))) return "the grid must be square and hold only 0 and 1";
    },
    solve(grid) {
      const n = grid.length;
      if (grid[0][0] || grid[n - 1][n - 1]) return -1;
      let level = [[0, 0]], steps = 1;
      grid[0][0] = 1;
      while (level.length) {
        const next = [];
        for (const [i, j] of level) {
          if (i === n - 1 && j === n - 1) return steps;
          for (let a = i - 1; a <= i + 1; a++) {
            for (let b = j - 1; b <= j + 1; b++) {
              if (grid[a] && grid[a][b] === 0) {
                grid[a][b] = 1;
                next.push([a, b]);
              }
            }
          }
        }
        level = next;
        steps++;
      }
      return -1;
    },
    how: "All moves cost the same, so BFS finds the shortest path. Mark cells as visited when they enter the queue.",
    cost: "Time O(n²), space O(n²)",
  },
  {
    n: 743, t: "Network Delay Time", d: "M", p: ["Shortest Path", "Heap / Top K"], tags: ["Graph", "Heap"],
    fn: "networkDelayTime", args: { times: "int[][]", n: "int", k: "int" }, ret: "int",
    about: "A network has nodes <code>1..n</code>. Each <code>times[i] = [u, v, w]</code> is a one-way link from <code>u</code> to <code>v</code> that takes <code>w</code> time. A signal starts at node <code>k</code>. Return the time until all nodes have received it, or <code>-1</code> if some never do.",
    c: ["1 ≤ k ≤ n ≤ 100", "1 ≤ times.length ≤ 6000", "0 ≤ w ≤ 100"],
    s: [S(2, [[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2), S(1, [[1, 2, 1]], 2, 1), S(-1, [[1, 2, 1]], 2, 2)],
    h: (r) => [[[[1, 2, 1], [2, 3, 2], [1, 3, 4]], 3, 1], [[[1, 2, 1], [2, 1, 3]], 2, 2], [randomEdges(r, 100, 2000).map(([a, b]) => [a + 1, b + 1, r.int(1, 100)]), 100, 7]],
    check: (t, n, k) => {
      if (n < 1 || n > 100 || k < 1 || k > n || !t.every((e) => e.length === 3 && e[0] >= 1 && e[0] <= n && e[1] >= 1 && e[1] <= n && e[2] >= 0)) return "links must be [u, v, w] with nodes between 1 and n";
    },
    solve(times, n, k) {
      const dist = new Array(n + 1).fill(Infinity), done = new Set([0]);
      dist[k] = 0;
      while (done.size <= n) {
        let u = 0;
        for (let i = 1; i <= n; i++) if (!done.has(i) && (u === 0 || dist[i] < dist[u])) u = i;
        if (dist[u] === Infinity) return -1;
        done.add(u);
        for (const [a, b, w] of times) if (a === u) dist[b] = Math.min(dist[b], dist[u] + w);
      }
      return Math.max(...dist.slice(1));
    },
    how: "Dijkstra from k: always settle the closest open node and relax its links. Usually written with a min-heap; this version scans for the minimum.",
    cost: "Time O(E log V) with a heap, space O(V + E)",
  },
  {
    n: 787, t: "Cheapest Flights Within K Stops", d: "M", p: ["Shortest Path"], tags: ["Graph", "Dynamic Programming"],
    fn: "findCheapestPrice", args: { n: "int", flights: "int[][]", src: "int", dst: "int", k: "int" }, ret: "int",
    about: "Cities are numbered <code>0..n-1</code>, and <code>flights[i] = [from, to, price]</code>. Return the cheapest price from <code>src</code> to <code>dst</code> with at most <code>k</code> stops in between, or <code>-1</code>.",
    c: ["2 ≤ n ≤ 100", "0 ≤ k < n", "src != dst"],
    s: [S(700, 4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1), S(200, 3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1), S(500, 3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0)],
    h: (r) => [[2, [[1, 0, 5]], 0, 1, 1], [100, randomEdges(r, 100, 1500).map(([a, b]) => [a, b, r.int(1, 10000)]), 3, 77, 3], [100, randomEdges(r, 100, 400).map(([a, b]) => [a, b, r.int(1, 10000)]), 3, 77, 60]],
    check: (n, f, a, b, k) => {
      if (n > 100 || !edgesWithin(n, f, 3) || !edgesWithin(n, [[a, b]]) || a === b || k < 0 || k >= n) return "check the city numbers and k";
    },
    solve(n, flights, src, dst, k) {
      let cost = new Array(n).fill(Infinity);
      cost[src] = 0;
      for (let i = 0; i <= k; i++) {
        const next = [...cost];
        for (const [a, b, price] of flights) next[b] = Math.min(next[b], cost[a] + price);
        cost = next;
      }
      return cost[dst] === Infinity ? -1 : cost[dst];
    },
    how: "Bellman-Ford with k + 1 rounds. Each round uses only the previous round's prices, so round i covers routes with at most i flights.",
    cost: "Time O(k · E), space O(V)",
  },

  // ------------------------------------------------------------ Union find
  {
    n: 547, t: "Number of Provinces", d: "M", p: ["Union Find", "Graph BFS / DFS"], tags: ["Graph", "Matrix"],
    fn: "findCircleNum", args: { isConnected: "int[][]" }, ret: "int",
    about: "<code>isConnected[i][j]</code> is <code>1</code> if cities <code>i</code> and <code>j</code> are directly connected. A province is a group of cities connected directly or through other cities. Return the number of provinces.",
    c: ["1 ≤ n ≤ 200", "The matrix is symmetric with ones on the diagonal"],
    s: [S(2, [[1, 1, 0], [1, 1, 0], [0, 0, 1]]), S(3, [[1, 0, 0], [0, 1, 0], [0, 0, 1]])],
    h: (r) => {
      const g = Array.from({ length: 200 }, (_, i) => Array.from({ length: 200 }, (_, j) => (i === j ? 1 : 0)));
      for (const [a, b] of randomEdges(r, 200, 120)) g[a][b] = g[b][a] = 1;
      return [[[[1]]], [[[1, 1], [1, 1]]], [g]];
    },
    check: (g) => {
      if (!g.every((row, i) => row.length === g.length && row[i] === 1 && row.every((x, j) => (x === 0 || x === 1) && g[j][i] === x))) return "the matrix must be symmetric with ones on the diagonal";
    },
    solve(isConnected) {
      const parent = isConnected.map((_, i) => i);
      const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
      let groups = parent.length;
      isConnected.forEach((row, i) => row.forEach((x, j) => {
        if (x && find(i) !== find(j)) {
          parent[find(i)] = find(j);
          groups--;
        }
      }));
      return groups;
    },
    how: "Start with n groups and join connected cities with Union Find; every successful join removes one group. DFS from each unvisited city also works.",
    cost: "Time O(n²), space O(n)",
  },
  {
    n: 684, t: "Redundant Connection", d: "M", p: ["Union Find", "Graph BFS / DFS"], tags: ["Graph"],
    fn: "findRedundantConnection", args: { edges: "int[][]" }, ret: "int[]",
    about: "A tree with nodes <code>1..n</code> got one extra edge, so <code>edges</code> has <code>n</code> undirected edges. Return an edge whose removal leaves a tree again. If several are possible, return the one that appears last in <code>edges</code>.",
    c: ["3 ≤ n ≤ 1000"],
    s: [S([2, 3], [[1, 2], [1, 3], [2, 3]]), S([1, 4], [[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]])],
    h: (r) => {
      const tree = Array.from({ length: 999 }, (_, i) => [r.int(1, i + 1), i + 2]);
      tree.splice(600, 0, [3, 500]);
      if (tree.some((e, i) => i !== 600 && e[0] === 3 && e[1] === 500)) tree[600] = [4, 501];
      return [[[[1, 2], [2, 3], [3, 1]]], [tree]];
    },
    check: (e) => {
      const parent = Array.from({ length: e.length + 1 }, (_, i) => i);
      const find = (x) => {
        while (parent[x] !== x) x = parent[x];
        return x;
      };
      if (!e.every((x) => x.length === 2 && x[0] >= 1 && x[1] >= 1 && x[0] <= e.length && x[1] <= e.length)) return "nodes must be between 1 and n";
      let extra = 0;
      for (const [a, b] of e) {
        if (find(a) === find(b)) extra++;
        else parent[find(a)] = find(b);
      }
      if (extra !== 1) return "the edges must form a tree plus exactly one extra edge";
    },
    solve(edges) {
      const parent = Array.from({ length: edges.length + 1 }, (_, i) => i);
      const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
      for (const [a, b] of edges) {
        if (find(a) === find(b)) return [a, b];
        parent[find(a)] = find(b);
      }
    },
    how: "Add edges one by one with Union Find. The first edge whose ends are already connected closes the cycle.",
    cost: "Time O(n α(n)), space O(n)",
  },

  // ------------------------------------------------------------ Design
  {
    n: 155, t: "Min Stack", d: "M", p: ["Design", "Stack"], tags: ["Stack", "Design"],
    design: { name: "MinStack", ctor: {}, methods: { push: [{ val: "int" }, "void"], pop: [{}, "void"], top: [{}, "int"], getMin: [{}, "int"] } },
    about: "Design a stack with <code>push(val)</code>, <code>pop()</code>, <code>top()</code> and <code>getMin()</code>, which returns the smallest element currently in the stack. Every operation must take constant time. <code>pop</code>, <code>top</code> and <code>getMin</code> are only called on a non-empty stack.",
    c: ["At most 3 · 10⁴ calls"],
    s: [S([null, null, null, null, -3, null, 0, -2], ["MinStack", "push", "push", "push", "getMin", "pop", "top", "getMin"], [[], [-2], [0], [-3], [], [], [], []])],
    h: (r) => {
      const ops = ["MinStack"], args = [[]];
      for (let i = 0; i < 7000; i++) {
        ops.push("push", "push", "pop", "getMin");
        args.push([r.int(-99999, 99999)], [r.int(-99999, 99999)], [], []);
      }
      return [[["MinStack", "push", "push", "getMin", "pop", "getMin"], [[], [1], [1], [], [], []]], [ops, args]];
    },
    solve: class MinStack {
      constructor() {
        this.items = [];
      }
      push(val) {
        this.items.push([val, this.items.length ? Math.min(val, this.getMin()) : val]);
      }
      pop() {
        this.items.pop();
      }
      top() {
        return this.items[this.items.length - 1][0];
      }
      getMin() {
        return this.items[this.items.length - 1][1];
      }
    },
    how: "Store with each element the minimum of the stack up to that point.",
    cost: "Time O(1) per operation, space O(n)",
  },
  {
    n: 232, t: "Implement Queue using Stacks", d: "E", p: ["Design", "Stack"], tags: ["Stack", "Queue", "Design"],
    design: { name: "MyQueue", ctor: {}, methods: { push: [{ x: "int" }, "void"], pop: [{}, "int"], peek: [{}, "int"], empty: [{}, "bool"] } },
    about: "Build a first-in-first-out queue using only two stacks. Support <code>push(x)</code>, <code>pop()</code>, which removes and returns the front element, <code>peek()</code>, which returns it, and <code>empty()</code>. <code>pop</code> and <code>peek</code> are only called on a non-empty queue.",
    c: ["At most 10⁴ calls"],
    s: [S([null, null, null, 1, 1, false], ["MyQueue", "push", "push", "peek", "pop", "empty"], [[], [1], [2], [], [], []])],
    h: (r) => {
      const ops = ["MyQueue"], args = [[]];
      for (let i = 0; i < 2500; i++) {
        ops.push("push", "push", "pop", "peek");
        args.push([r.int(0, 999)], [r.int(0, 999)], [], []);
      }
      return [[["MyQueue", "empty", "push", "pop", "empty"], [[], [], [4], [], []]], [ops, args]];
    },
    solve: class MyQueue {
      constructor() {
        this.in = [];
        this.out = [];
      }
      push(x) {
        this.in.push(x);
      }
      pop() {
        this.peek();
        return this.out.pop();
      }
      peek() {
        if (!this.out.length) while (this.in.length) this.out.push(this.in.pop());
        return this.out[this.out.length - 1];
      }
      empty() {
        return !this.in.length && !this.out.length;
      }
    },
    how: "Push onto one stack. When the other is empty, pour everything over, which reverses the order. Each element moves once.",
    cost: "Time O(1) per operation on average, space O(n)",
  },
  {
    n: 225, t: "Implement Stack using Queues", d: "E", p: ["Design", "Stack"], tags: ["Stack", "Queue", "Design"],
    design: { name: "MyStack", ctor: {}, methods: { push: [{ x: "int" }, "void"], pop: [{}, "int"], top: [{}, "int"], empty: [{}, "bool"] } },
    about: "Build a last-in-first-out stack using only queue operations: add at the back, remove from the front, size, and empty check. Support <code>push(x)</code>, <code>pop()</code>, <code>top()</code> and <code>empty()</code>. <code>pop</code> and <code>top</code> are only called on a non-empty stack.",
    c: ["At most 1000 calls"],
    s: [S([null, null, null, 2, 2, false], ["MyStack", "push", "push", "top", "pop", "empty"], [[], [1], [2], [], [], []])],
    h: (r) => {
      const ops = ["MyStack"], args = [[]];
      for (let i = 0; i < 250; i++) {
        ops.push("push", "push", "pop", "top");
        args.push([r.int(0, 999)], [r.int(0, 999)], [], []);
      }
      return [[["MyStack", "empty", "push", "pop", "empty"], [[], [], [4], [], []]], [ops, args]];
    },
    solve: class MyStack {
      constructor() {
        this.queue = [];
      }
      push(x) {
        this.queue.push(x);
        for (let i = 1; i < this.queue.length; i++) this.queue.push(this.queue.shift());
      }
      pop() {
        return this.queue.shift();
      }
      top() {
        return this.queue[0];
      }
      empty() {
        return this.queue.length === 0;
      }
    },
    how: "After adding an element, rotate the queue until the new element is at the front.",
    cost: "Time O(n) for push, O(1) for the rest. Space O(n)",
  },
  {
    n: 146, t: "LRU Cache", d: "M", p: ["Design", "Hashing", "Linked List"], tags: ["Hash Table", "Linked List", "Design"],
    design: { name: "LRUCache", ctor: { capacity: "int" }, methods: { get: [{ key: "int" }, "int"], put: [{ key: "int", value: "int" }, "void"] } },
    about: "Design a cache that holds at most <code>capacity</code> entries. <code>get(key)</code> returns the stored value or <code>-1</code>. <code>put(key, value)</code> adds or updates an entry; if the cache is then too large, it removes the entry that was used least recently. Both <code>get</code> and <code>put</code> count as use and must take constant time.",
    c: ["1 ≤ capacity ≤ 3000", "At most 5 · 10⁴ calls"],
    s: [S([null, null, null, 1, null, -1, null, -1, 3, 4], ["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"], [[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]])],
    h: (r) => {
      const ops = ["LRUCache"], args = [[3000]];
      for (let i = 0; i < 25000; i++) {
        ops.push("put", "get");
        args.push([r.int(0, 5000), r.int(0, 99999)], [r.int(0, 5000)]);
      }
      return [[["LRUCache", "put", "get", "put", "get", "get"], [[1], [2, 1], [2], [3, 2], [2], [3]]],
        [["LRUCache", "put", "put", "put", "put", "get", "get"], [[2], [2, 1], [1, 1], [2, 3], [4, 1], [1], [2]]], [ops, args]];
    },
    solve: class LRUCache {
      constructor(capacity) {
        this.capacity = capacity;
        this.map = new Map(); // keeps insertion order: the first key is the least recently used
      }
      get(key) {
        if (!this.map.has(key)) return -1;
        const value = this.map.get(key);
        this.map.delete(key);
        this.map.set(key, value);
        return value;
      }
      put(key, value) {
        this.map.delete(key);
        this.map.set(key, value);
        if (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value);
      }
    },
    how: "Hash map for lookup plus a doubly linked list for the order of use. JavaScript's Map keeps insertion order, so re-inserting a key does the same job. Interviewers often ask for the list version.",
    cost: "Time O(1) per operation, space O(capacity)",
  },
  {
    n: 208, t: "Implement Trie (Prefix Tree)", d: "M", p: ["Design"], tags: ["Trie", "String", "Design"],
    design: { name: "Trie", ctor: {}, methods: { insert: [{ word: "string" }, "void"], search: [{ word: "string" }, "bool"], startsWith: [{ prefix: "string" }, "bool"] } },
    about: "Design a prefix tree. <code>insert(word)</code> stores a word, <code>search(word)</code> tells whether exactly that word was stored, and <code>startsWith(prefix)</code> tells whether any stored word begins with <code>prefix</code>.",
    c: ["1 ≤ word.length ≤ 2000", "Lowercase English letters", "At most 3 · 10⁴ calls"],
    s: [S([null, null, true, false, true, null, true], ["Trie", "insert", "search", "search", "startsWith", "insert", "search"], [[], ["apple"], ["apple"], ["app"], ["app"], ["app"], ["app"]])],
    h: (r) => {
      const ops = ["Trie"], args = [[]];
      for (let i = 0; i < 5000; i++) {
        ops.push("insert", "search", "startsWith");
        args.push([r.str(r.int(1, 8), "abcd")], [r.str(r.int(1, 6), "abcd")], [r.str(r.int(1, 7), "abcd")]);
      }
      return [[["Trie", "startsWith", "search"], [[], ["a"], ["a"]]], [ops, args], [["Trie", "insert", "startsWith"], [[], [LOWER.repeat(70)], [LOWER.repeat(69)]]]];
    },
    solve: class Trie {
      constructor() {
        this.root = {};
      }
      insert(word) {
        let node = this.root;
        for (const c of word) node = node[c] = node[c] || {};
        node.end = true;
      }
      find(text) {
        let node = this.root;
        for (const c of text) if (!(node = node[c])) return null;
        return node;
      }
      search(word) {
        const node = this.find(word);
        return Boolean(node && node.end);
      }
      startsWith(prefix) {
        return this.find(prefix) !== null;
      }
    },
    how: "Each node maps a letter to a child node and marks whether a word ends there. Both lookups walk down letter by letter.",
    cost: "Time O(length) per operation, space O(total letters)",
  },
].map(problem);
