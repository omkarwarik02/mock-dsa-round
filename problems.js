// The question bank. Questions live in bank/; this file joins them and lists the patterns.
//
// To add a question, copy an entry in one of the bank files. The short form is described in
// bank/util.js. Expected outputs always come from the reference solution ("solve").
//
// Types: int, bool, double, string, int[], int[][], string[], string[][], char[], char[][],
//        ListNode, ListNode[], TreeNode, node (a node of the first argument, given by value).
// compare  : "unordered" (any order), "groups" (any order at both levels); default is exact
// accept   : function (args, output) for questions with several correct answers
// inplace  : the judge looks at the first argument instead of the return value
//            ("prefix": its first k elements, where k is the return value)
// design   : class questions; testcases are lists of operations and their arguments

const problems = [
  ...require("./bank/classics"),
  ...require("./bank/arrays"),
  ...require("./bank/strings-stacks-search"),
  ...require("./bank/lists-trees-graphs"),
  ...require("./bank/backtracking-dp"),
  ...require("./bank/neetcode"),
];

// Display order, roughly from first to last thing to learn.
const patterns = [
  "Hashing", "Two Pointers", "Sliding Window", "Prefix Sum", "Kadane's Algorithm", "Sorting", "Binary Search",
  "Stack", "Monotonic Stack", "Linked List", "Fast & Slow Pointers", "Intervals", "Greedy",
  "Matrix Traversal", "String Handling", "Math", "Bit Manipulation",
  "Tree DFS", "Tree BFS", "Binary Search Tree", "Heap / Top K", "Backtracking",
  "1-D DP", "2-D DP & Knapsack", "Graph BFS / DFS", "Topological Sort", "Shortest Path", "Union Find", "Design",
];
const topics = [
  "Array", "String", "Hash Table", "Linked List", "Stack", "Queue", "Tree", "BST", "Heap", "Trie",
  "Graph", "Matrix", "Dynamic Programming", "Recursion", "Math", "Bit Manipulation", "Design",
];

// Questions named in at least two of the five fresher question lists given in the README.
const mostAsked = new Set([
  "two-sum", "valid-palindrome", "maximum-subarray", "subarray-sum-equals-k", "3sum", "container-with-most-water",
  "longest-substring-without-repeating-characters", "minimum-window-substring", "reverse-linked-list",
  "linked-list-cycle", "middle-of-the-linked-list", "merge-two-sorted-lists", "lru-cache", "valid-parentheses",
  "implement-queue-using-stacks", "implement-stack-using-queues", "binary-search", "find-peak-element",
  "maximum-depth-of-binary-tree", "balanced-binary-tree", "validate-binary-search-tree",
  "lowest-common-ancestor-of-a-binary-tree", "binary-tree-level-order-traversal", "kth-smallest-element-in-a-bst",
  "kth-largest-element-in-an-array", "find-median-from-data-stream", "number-of-islands",
  "longest-increasing-subsequence", "longest-common-subsequence", "merge-intervals",
  "longest-palindromic-substring", "permutations-of-a-string", "implement-trie-prefix-tree",
  "longest-consecutive-sequence", "valid-anagram", "missing-number", "reverse-string",
]);
mostAsked.add("serialize-and-deserialize-binary-tree");

// LeetCode numbers of the NeetCode 150, from github.com/neetcode-gh/leetcode (.problemSiteData.json),
// without 133 and 138 (see bank/neetcode.js). The Blind 75 is part of it.
const blind75 = new Set([
  217, 242, 1, 49, 347, 238, 271, 128, 125, 15, 11, 121, 3, 424, 76, 20, 153, 33, 206, 21, 143, 19, 141, 23,
  226, 104, 100, 572, 235, 102, 98, 230, 105, 124, 297, 208, 211, 212, 295, 39, 79, 200, 417, 207, 323, 261, 269,
  70, 198, 213, 5, 647, 91, 322, 152, 139, 300, 62, 1143, 53, 55, 57, 56, 435, 252, 253, 48, 54, 73,
  191, 338, 190, 268, 371,
]);
const neetcode150 = new Set([
  ...blind75,
  36, 167, 42, 567, 239, 155, 150, 22, 739, 853, 84, 704, 74, 875, 981, 4, 2, 287, 146, 25,
  543, 110, 199, 1448, 703, 1046, 973, 215, 621, 355, 78, 46, 90, 40, 131, 17, 51, 695, 130, 994, 286, 210, 684,
  127, 332, 1584, 743, 778, 787, 746, 416, 309, 518, 494, 97, 329, 115, 72, 312, 10, 45, 134, 846, 1899, 763, 678,
  1851, 202, 66, 50, 43, 2013, 136, 7,
]);

for (const p of problems) {
  p.lists = {
    asked: mostAsked.has(p.id),
    blind75: blind75.has(p.number),
    neetcode150: neetcode150.has(p.number),
  };
}

module.exports = { problems, patterns, topics, mostAsked, blind75, neetcode150 };
