// Backtracking and dynamic programming.
const { S, problem, rectangular } = require("./util");

const atMost = (limit) => (a) => {
  if (a.length > limit) return `use at most ${limit} elements, because the result grows very fast`;
};

module.exports = [
  // ------------------------------------------------------------ Backtracking
  {
    n: 78, t: "Subsets", d: "M", p: ["Backtracking"], tags: ["Array", "Recursion"],
    fn: "subsets", args: { nums: "int[]" }, ret: "int[][]", compare: "groups", lists: true,
    about: "All elements of <code>nums</code> are different. Return every possible subset, including the empty one. Any order is accepted.",
    c: ["1 ≤ nums.length ≤ 10", "All elements are different"],
    s: [S([[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]], [1, 2, 3]), S([[], [0]], [0])],
    h: () => [[[5, -5]], [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]]],
    check: (a) => atMost(12)(a) || (new Set(a).size !== a.length ? "all elements must be different" : undefined),
    solve(nums) {
      const out = [], path = [];
      const go = (i) => {
        if (i === nums.length) return out.push([...path]);
        go(i + 1);
        path.push(nums[i]);
        go(i + 1);
        path.pop();
      };
      go(0);
      return out;
    },
    how: "For each element, branch twice: leave it out or take it. Undo the choice after returning.",
    cost: "Time O(n · 2ⁿ), space O(n) besides the output",
  },
  {
    n: 90, t: "Subsets II", d: "M", p: ["Backtracking"], tags: ["Array", "Recursion"],
    fn: "subsetsWithDup", args: { nums: "int[]" }, ret: "int[][]", compare: "groups", lists: true,
    about: "<code>nums</code> may contain duplicates. Return every possible subset, but no subset twice. Any order is accepted.",
    c: ["1 ≤ nums.length ≤ 10"],
    s: [S([[], [1], [1, 2], [1, 2, 2], [2], [2, 2]], [1, 2, 2]), S([[], [0]], [0])],
    h: () => [[[1, 1, 1]], [[4, 1, 4, 4, 1]], [[1, 2, 3, 4, 5, 5, 4, 3, 2, 1]]],
    check: atMost(12),
    solve(nums) {
      const a = [...nums].sort((x, y) => x - y), out = [], path = [];
      const go = (start) => {
        out.push([...path]);
        for (let i = start; i < a.length; i++) {
          if (i > start && a[i] === a[i - 1]) continue;
          path.push(a[i]);
          go(i + 1);
          path.pop();
        }
      };
      go(0);
      return out;
    },
    how: "Sort first. At the same depth, skip a value equal to the one just tried.",
    cost: "Time O(n · 2ⁿ), space O(n) besides the output",
  },
  {
    n: 46, t: "Permutations", d: "M", p: ["Backtracking"], tags: ["Array", "Recursion"],
    fn: "permute", args: { nums: "int[]" }, ret: "int[][]", compare: "unordered", lists: true,
    about: "All elements of <code>nums</code> are different. Return every possible ordering of them. Any order of the results is accepted.",
    c: ["1 ≤ nums.length ≤ 6", "All elements are different"],
    s: [S([[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]], [1, 2, 3]), S([[0, 1], [1, 0]], [0, 1]), S([[1]], [1])],
    h: () => [[[-1, 5, 0, 9]], [[1, 2, 3, 4, 5, 6]]],
    check: (a) => atMost(7)(a) || (new Set(a).size !== a.length ? "all elements must be different" : undefined),
    solve(nums) {
      const out = [], path = [], used = new Set();
      const go = () => {
        if (path.length === nums.length) return out.push([...path]);
        for (const x of nums) {
          if (used.has(x)) continue;
          used.add(x);
          path.push(x);
          go();
          path.pop();
          used.delete(x);
        }
      };
      go();
      return out;
    },
    how: "Fill positions one by one with any unused element, and undo the choice afterwards.",
    cost: "Time O(n · n!), space O(n) besides the output",
  },
  {
    n: null, t: "Permutations of a String", d: "M", p: ["Backtracking", "String Handling"], tags: ["String", "Recursion"],
    fn: "stringPermutations", args: { s: "string" }, ret: "string[]", compare: "unordered",
    about: "Return all different strings that can be made by rearranging the letters of <code>s</code>. The letters may repeat, but each result must appear only once. Any order is accepted.",
    c: ["1 ≤ s.length ≤ 7"],
    s: [S(["abc", "acb", "bac", "bca", "cab", "cba"], "abc"), S(["aab", "aba", "baa"], "aab")],
    h: () => [["a"], ["zzz"], ["abcabc"], ["abcdefg"]],
    check: (s) => {
      if (s.length < 1 || s.length > 7) return "use 1 to 7 characters";
    },
    solve(s) {
      const count = {}, out = [];
      for (const c of s) count[c] = (count[c] || 0) + 1;
      const go = (path) => {
        if (path.length === s.length) return out.push(path);
        for (const c in count) {
          if (!count[c]) continue;
          count[c]--;
          go(path + c);
          count[c]++;
        }
      };
      go("");
      return out;
    },
    how: "Backtrack over letter counts instead of positions. Equal letters are then never tried twice at the same place.",
    cost: "Time O(n · n!), space O(n) besides the output",
  },
  {
    n: 39, t: "Combination Sum", d: "M", p: ["Backtracking"], tags: ["Array", "Recursion"],
    fn: "combinationSum", args: { candidates: "int[]", target: "int" }, ret: "int[][]", compare: "groups", lists: true,
    about: "Return all different combinations of numbers from <code>candidates</code> that add up to <code>target</code>. Each candidate may be used any number of times. Two combinations are the same if they use every number equally often. Any order is accepted.",
    c: ["1 ≤ candidates.length ≤ 30", "2 ≤ candidates[i] ≤ 40, all different", "1 ≤ target ≤ 40"],
    s: [S([[2, 2, 3], [7]], [2, 3, 6, 7], 7), S([[2, 2, 2, 2], [2, 3, 3], [3, 5]], [2, 3, 5], 8), S([], [2], 1)],
    h: () => [[[7, 3, 2], 18], [[8, 4, 11, 10, 9, 3, 12, 7, 6], 22], [[2, 3, 5, 7], 40]],
    check: (a, t) => {
      if (a.length > 30 || a.some((x) => x < 2) || new Set(a).size !== a.length || t < 1 || t > 40) return "candidates must be different and at least 2, and target between 1 and 40";
    },
    solve(candidates, target) {
      const out = [], path = [];
      const go = (start, left) => {
        if (left === 0) return out.push([...path]);
        for (let i = start; i < candidates.length; i++) {
          if (candidates[i] > left) continue;
          path.push(candidates[i]);
          go(i, left - candidates[i]);
          path.pop();
        }
      };
      go(0, target);
      return out;
    },
    how: "Backtrack with a start index. Staying at the same index allows reuse; never going back avoids duplicates.",
    cost: "Exponential time, space O(target / smallest candidate)",
  },
  {
    n: 17, t: "Letter Combinations of a Phone Number", d: "M", p: ["Backtracking"], tags: ["String", "Recursion"],
    fn: "letterCombinations", args: { digits: "string" }, ret: "string[]", compare: "unordered",
    about: "On a phone keypad: 2=abc, 3=def, 4=ghi, 5=jkl, 6=mno, 7=pqrs, 8=tuv, 9=wxyz. Return all letter strings that <code>digits</code> can stand for, in any order. Empty input gives an empty list.",
    c: ["0 ≤ digits.length ≤ 4", "Digits from 2 to 9"],
    s: [S(["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"], "23"), S([], ""), S(["a", "b", "c"], "2")],
    h: () => [["7"], ["99"], ["234"], ["7979"]],
    check: (s) => {
      if (!/^[2-9]{0,6}$/.test(s)) return "use at most 6 digits from 2 to 9";
    },
    solve(digits) {
      const keys = { 2: "abc", 3: "def", 4: "ghi", 5: "jkl", 6: "mno", 7: "pqrs", 8: "tuv", 9: "wxyz" };
      let out = digits ? [""] : [];
      for (const d of digits) out = out.flatMap((s) => [...keys[d]].map((c) => s + c));
      return out;
    },
    how: "Extend every partial string by each letter of the next digit, either recursively or level by level.",
    cost: "Time O(n · 4ⁿ), space O(n) besides the output",
  },
  {
    n: 22, t: "Generate Parentheses", d: "M", p: ["Backtracking"], tags: ["String", "Recursion"],
    fn: "generateParenthesis", args: { n: "int" }, ret: "string[]", compare: "unordered",
    about: "Return all correctly nested strings made of <code>n</code> pairs of round brackets, in any order.",
    c: ["1 ≤ n ≤ 8"],
    s: [S(["((()))", "(()())", "(())()", "()(())", "()()()"], 3), S(["()"], 1)],
    h: () => [[2], [4], [8]],
    check: (n) => {
      if (n < 1 || n > 8) return "n must be between 1 and 8";
    },
    solve(n) {
      const out = [];
      const go = (text, open, close) => {
        if (close === n) return out.push(text);
        if (open < n) go(text + "(", open + 1, close);
        if (close < open) go(text + ")", open, close + 1);
      };
      go("", 0, 0);
      return out;
    },
    how: "Add '(' while fewer than n are used, and ')' only while it has an open partner. Every path then ends in a valid string.",
    cost: "Time O(4ⁿ / √n), space O(n) besides the output",
  },
  {
    n: 79, t: "Word Search", d: "M", p: ["Backtracking", "Matrix Traversal"], tags: ["Matrix", "Recursion"],
    fn: "exist", args: { board: "char[][]", word: "string" }, ret: "bool",
    about: "Return whether <code>word</code> can be read in <code>board</code> by moving between horizontally or vertically neighbouring cells. A cell may be used only once per word.",
    c: ["1 ≤ rows, columns ≤ 6", "1 ≤ word.length ≤ 15"],
    s: [S(true, [[..."ABCE"], [..."SFCS"], [..."ADEE"]], "ABCCED"), S(true, [[..."ABCE"], [..."SFCS"], [..."ADEE"]], "SEE"), S(false, [[..."ABCE"], [..."SFCS"], [..."ADEE"]], "ABCB")],
    h: () => [[[["a"]], "a"], [[["a"]], "ab"], [[["a", "a"]], "aaa"], [[..."abcd"].map((c) => [c]), "dcba"], [new Array(5).fill([..."AAAAA"]), "AAAAAAAAAAB"]],
    check: (g, w) => {
      if (!rectangular(g) || g.length > 6 || g[0].length > 6) return "the board must have 1 to 6 equally long rows of 1 to 6 cells";
      if (!w || w.length > 12) return "the word must have 1 to 12 letters";
    },
    solve(board, word) {
      const go = (i, j, k) => {
        if (k === word.length) return true;
        if (!board[i] || board[i][j] !== word[k]) return false;
        board[i][j] = "";
        const found = go(i + 1, j, k + 1) || go(i - 1, j, k + 1) || go(i, j + 1, k + 1) || go(i, j - 1, k + 1);
        board[i][j] = word[k];
        return found;
      };
      return board.some((row, i) => row.some((_, j) => go(i, j, 0)));
    },
    how: "Start DFS at every cell. Blank out a cell while it is in use and restore it when backtracking.",
    cost: "Time O(m · n · 3ᴸ) for word length L, space O(L)",
  },
  {
    n: 51, t: "N-Queens", d: "H", p: ["Backtracking"], tags: ["Matrix", "Recursion"],
    fn: "solveNQueens", args: { n: "int" }, ret: "string[][]", compare: "unordered",
    about: "Place <code>n</code> queens on an <code>n x n</code> chessboard so that no two share a row, column or diagonal. Return all solutions in any order. Each solution is a list of rows, with <code>Q</code> for a queen and <code>.</code> for an empty field.",
    c: ["1 ≤ n ≤ 8"],
    s: [S([[".Q..", "...Q", "Q...", "..Q."], ["..Q.", "Q...", "...Q", ".Q.."]], 4), S([["Q"]], 1)],
    h: () => [[2], [3], [5], [8]],
    check: (n) => {
      if (n < 1 || n > 8) return "n must be between 1 and 8";
    },
    solve(n) {
      const out = [], rows = [], cols = new Set(), down = new Set(), up = new Set();
      const go = (i) => {
        if (i === n) return out.push([...rows]);
        for (let j = 0; j < n; j++) {
          if (cols.has(j) || down.has(i - j) || up.has(i + j)) continue;
          cols.add(j);
          down.add(i - j);
          up.add(i + j);
          rows.push(".".repeat(j) + "Q" + ".".repeat(n - j - 1));
          go(i + 1);
          rows.pop();
          cols.delete(j);
          down.delete(i - j);
          up.delete(i + j);
        }
      };
      go(0);
      return out;
    },
    how: "Place one queen per row. Sets for columns and both diagonals (i - j and i + j) make each check constant time.",
    cost: "Time O(n!), space O(n) besides the output",
  },

  // ------------------------------------------------------------ 1-D DP
  {
    n: 509, t: "Fibonacci Number", d: "E", p: ["1-D DP", "Math"], tags: ["Dynamic Programming", "Math", "Recursion"],
    fn: "fib", args: { n: "int" }, ret: "int",
    about: "The Fibonacci numbers are <code>F(0) = 0</code>, <code>F(1) = 1</code> and <code>F(n) = F(n-1) + F(n-2)</code>. Return <code>F(n)</code>.",
    c: ["0 ≤ n ≤ 46"],
    s: [S(1, 2), S(2, 3), S(3, 4)],
    h: () => [[0], [1], [10], [46]],
    check: (n) => {
      if (n < 0 || n > 46) return "n must be between 0 and 46";
    },
    solve(n) {
      let a = 0, b = 1;
      for (let i = 0; i < n; i++) [a, b] = [b, a + b];
      return a;
    },
    how: "Keep only the last two numbers. Plain recursion repeats the same work exponentially often.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 70, t: "Climbing Stairs", d: "E", p: ["1-D DP"], tags: ["Dynamic Programming", "Math"],
    fn: "climbStairs", args: { n: "int" }, ret: "int",
    about: "You climb a staircase with <code>n</code> steps, taking <code>1</code> or <code>2</code> steps at a time. Return the number of different ways to reach the top.",
    c: ["1 ≤ n ≤ 45"],
    s: [S(2, 2), S(3, 3)],
    h: () => [[1], [5], [30], [45]],
    check: (n) => {
      if (n < 1 || n > 45) return "n must be between 1 and 45";
    },
    solve(n) {
      let a = 1, b = 1;
      for (let i = 1; i < n; i++) [a, b] = [b, a + b];
      return b;
    },
    how: "The last move came from one or two steps below, so ways(n) = ways(n-1) + ways(n-2).",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 746, t: "Min Cost Climbing Stairs", d: "E", p: ["1-D DP"], tags: ["Array", "Dynamic Programming"],
    fn: "minCostClimbingStairs", args: { cost: "int[]" }, ret: "int",
    about: "Standing on step <code>i</code> costs <code>cost[i]</code>; after paying you may climb one or two steps. You may start on step 0 or step 1. Return the smallest cost to get past the last step.",
    c: ["2 ≤ cost.length ≤ 1000", "0 ≤ cost[i] ≤ 999"],
    s: [S(15, [10, 15, 20]), S(6, [1, 100, 1, 1, 1, 100, 1, 1, 100, 1])],
    h: (r) => [[[0, 0]], [[5, 3]], [r.ints(1000, 0, 999)]],
    check: (a) => {
      if (a.length < 2) return "cost needs at least 2 elements";
    },
    solve(cost) {
      let a = 0, b = 0;
      for (const c of cost) [a, b] = [b, c + Math.min(a, b)];
      return Math.min(a, b);
    },
    how: "The cheapest way to leave step i is its cost plus the cheaper of the two steps before it.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 198, t: "House Robber", d: "M", p: ["1-D DP"], tags: ["Array", "Dynamic Programming"],
    fn: "rob", args: { nums: "int[]" }, ret: "int",
    about: "<code>nums[i]</code> is the amount of money in house <code>i</code> of a street. Two neighbouring houses must not both be robbed. Return the largest total amount you can take.",
    c: ["1 ≤ nums.length ≤ 100", "0 ≤ nums[i] ≤ 400"],
    s: [S(4, [1, 2, 3, 1]), S(12, [2, 7, 9, 3, 1])],
    h: (r) => [[[5]], [[2, 1]], [[2, 1, 1, 2]], [r.ints(100, 0, 400)]],
    solve(nums) {
      let before = 0, best = 0;
      for (const x of nums) [before, best] = [best, Math.max(best, before + x)];
      return best;
    },
    how: "At each house, choose the better of skipping it, or robbing it on top of the best total from two houses back.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 213, t: "House Robber II", d: "M", p: ["1-D DP"], tags: ["Array", "Dynamic Programming"],
    fn: "rob", args: { nums: "int[]" }, ret: "int",
    about: "Like House Robber, but the houses stand in a circle, so the first and the last house are also neighbours. Return the largest total amount you can take without robbing two neighbours.",
    c: ["1 ≤ nums.length ≤ 100", "0 ≤ nums[i] ≤ 1000"],
    s: [S(3, [2, 3, 2]), S(4, [1, 2, 3, 1]), S(3, [1, 2, 3])],
    h: (r) => [[[5]], [[2, 9]], [[0, 0]], [r.ints(100, 0, 1000)]],
    solve(nums) {
      if (nums.length === 1) return nums[0];
      const line = (a) => {
        let before = 0, best = 0;
        for (const x of a) [before, best] = [best, Math.max(best, before + x)];
        return best;
      };
      return Math.max(line(nums.slice(1)), line(nums.slice(0, -1)));
    },
    how: "The first and last house cannot both be used. Solve the straight version twice, leaving out one of them each time.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 300, t: "Longest Increasing Subsequence", d: "M", p: ["1-D DP", "Binary Search"], tags: ["Array", "Dynamic Programming"],
    fn: "lengthOfLIS", args: { nums: "int[]" }, ret: "int",
    about: "Return the length of the longest strictly increasing subsequence of <code>nums</code>. A subsequence keeps the order but may skip elements.",
    c: ["1 ≤ nums.length ≤ 2500", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    s: [S(4, [10, 9, 2, 5, 3, 7, 101, 18]), S(4, [0, 1, 0, 3, 2, 3]), S(1, [7, 7, 7, 7])],
    h: (r) => [[[1]], [[3, 2, 1]], [[4, 10, 4, 3, 8, 9]], [r.ints(2500, -10000, 10000)]],
    solve(nums) {
      const tails = []; // tails[k]: smallest last value of an increasing subsequence of length k + 1
      for (const x of nums) {
        let l = 0, r = tails.length;
        while (l < r) {
          const mid = (l + r) >> 1;
          if (tails[mid] < x) l = mid + 1;
          else r = mid;
        }
        tails[l] = x;
      }
      return tails.length;
    },
    how: "Simple DP: dp[i] = 1 + the best dp[j] with j < i and a smaller value, in O(n²). Faster: keep the smallest tail for each length and place each value by binary search.",
    cost: "Time O(n log n), space O(n)",
  },
  {
    n: 139, t: "Word Break", d: "M", p: ["1-D DP"], tags: ["String", "Dynamic Programming", "Hash Table"],
    fn: "wordBreak", args: { s: "string", wordDict: "string[]" }, ret: "bool",
    about: "Return whether <code>s</code> can be split into words that are all in <code>wordDict</code>. Words may be used more than once.",
    c: ["1 ≤ s.length ≤ 300", "1 ≤ wordDict.length ≤ 1000"],
    s: [S(true, "leetcode", ["leet", "code"]), S(true, "applepenapple", ["apple", "pen"]), S(false, "catsandog", ["cats", "dog", "sand", "and", "cat"])],
    h: () => [["a", ["b"]], ["aaaaaaa", ["aaaa", "aaa"]], ["a".repeat(299) + "b", ["a", "aa", "aaa", "aaaa", "aaaaa"]], ["cars", ["car", "ca", "rs"]]],
    check: (s, w) => {
      if (!s || s.length > 1000 || w.some((x) => !x)) return "s and all words must have at least one letter";
    },
    solve(s, wordDict) {
      const ok = new Array(s.length + 1).fill(false);
      ok[0] = true;
      for (let i = 1; i <= s.length; i++) ok[i] = wordDict.some((w) => ok[i - w.length] && s.startsWith(w, i - w.length));
      return ok[s.length];
    },
    how: "ok[i] tells whether the first i letters can be split. It is true if some word ends at i and ok is true where that word begins.",
    cost: "Time O(n · total word length), space O(n)",
  },
  {
    n: 91, t: "Decode Ways", d: "M", p: ["1-D DP"], tags: ["String", "Dynamic Programming"],
    fn: "numDecodings", args: { s: "string" }, ret: "int",
    about: "Letters are encoded as numbers: A=1, B=2, up to Z=26. Return in how many ways the digit string <code>s</code> can be decoded. A code never starts with <code>0</code>.",
    c: ["1 ≤ s.length ≤ 45", "s contains only digits"],
    s: [S(2, "12"), S(3, "226"), S(0, "06")],
    h: () => [["0"], ["10"], ["27"], ["2101"], ["100"], ["1".repeat(45)]],
    check: (s) => {
      if (!/^\d{1,45}$/.test(s)) return "use 1 to 45 digits";
    },
    solve(s) {
      let before = 0, ways = 1;
      for (let i = 0; i < s.length; i++) {
        const one = s[i] !== "0" ? ways : 0;
        const pair = i ? Number(s[i - 1] + s[i]) : 0;
        [before, ways] = [ways, one + (pair >= 10 && pair <= 26 ? before : 0)];
      }
      return ways;
    },
    how: "Like climbing stairs: add the ways from one digit back if it is not 0, and from two digits back if they form 10 to 26.",
    cost: "Time O(n), space O(1)",
  },

  // ------------------------------------------------------------ 2-D DP
  {
    n: 62, t: "Unique Paths", d: "M", p: ["2-D DP & Knapsack"], tags: ["Dynamic Programming", "Matrix", "Math"],
    fn: "uniquePaths", args: { m: "int", n: "int" }, ret: "int",
    about: "A robot starts in the top-left cell of an <code>m x n</code> grid and can only move right or down. Return the number of different paths to the bottom-right cell.",
    c: ["1 ≤ m, n ≤ 100", "The answer is at most 2 · 10⁹"],
    s: [S(28, 3, 7), S(3, 3, 2)],
    h: () => [[1, 1], [1, 100], [10, 10], [17, 16]],
    check: (m, n) => {
      if (m < 1 || n < 1 || m > 100 || n > 100) return "m and n must be between 1 and 100";
      const row = new Array(n).fill(1);
      for (let i = 1; i < m; i++) for (let j = 1; j < n; j++) row[j] += row[j - 1];
      if (row[n - 1] > 2e9) return "the answer would be too large";
    },
    solve(m, n) {
      const row = new Array(n).fill(1);
      for (let i = 1; i < m; i++) for (let j = 1; j < n; j++) row[j] += row[j - 1];
      return row[n - 1];
    },
    how: "Each cell is reached from above or from the left, so add both counts. One row of memory is enough.",
    cost: "Time O(m · n), space O(n)",
  },
  {
    n: 64, t: "Minimum Path Sum", d: "M", p: ["2-D DP & Knapsack", "Matrix Traversal"], tags: ["Dynamic Programming", "Matrix"],
    fn: "minPathSum", args: { grid: "int[][]" }, ret: "int",
    about: "All numbers in <code>grid</code> are non-negative. Move from the top-left to the bottom-right cell, going only right or down. Return the smallest possible sum of the cells on the path.",
    c: ["1 ≤ rows, columns ≤ 200", "0 ≤ grid[i][j] ≤ 200"],
    s: [S(7, [[1, 3, 1], [1, 5, 1], [4, 2, 1]]), S(12, [[1, 2, 3], [4, 5, 6]])],
    h: (r) => [[[[5]]], [[[1, 2, 3]]], [[[1], [2]]], [r.grid(200, 200, 0, 200)]],
    check: (g) => {
      if (!rectangular(g)) return "all rows must have the same non-zero length";
    },
    solve(grid) {
      const row = new Array(grid[0].length).fill(Infinity);
      row[0] = 0;
      for (const line of grid) line.forEach((x, j) => {
        row[j] = x + Math.min(row[j], j ? row[j - 1] : Infinity);
      });
      return row[row.length - 1];
    },
    how: "The best sum for a cell is its value plus the smaller of the sums above it and to its left.",
    cost: "Time O(m · n), space O(n)",
  },
  {
    n: 1143, t: "Longest Common Subsequence", d: "M", p: ["2-D DP & Knapsack"], tags: ["String", "Dynamic Programming"],
    fn: "longestCommonSubsequence", args: { text1: "string", text2: "string" }, ret: "int",
    about: "Return the length of the longest sequence of characters that appears in both strings in the same order, not necessarily next to each other. Return <code>0</code> if there is none.",
    c: ["1 ≤ text1.length, text2.length ≤ 1000", "Lowercase English letters"],
    s: [S(3, "abcde", "ace"), S(3, "abc", "abc"), S(0, "abc", "def")],
    h: (r) => [["a", "a"], ["bl", "yby"], ["ezupkr", "ubmrapg"], [r.str(1000, "abcd"), r.str(1000, "abcd")]],
    check: (a, b) => {
      if (a.length > 2000 || b.length > 2000) return "use at most 2000 letters";
    },
    solve(text1, text2) {
      const dp = Array.from({ length: text1.length + 1 }, () => new Array(text2.length + 1).fill(0));
      for (let i = 1; i <= text1.length; i++) {
        for (let j = 1; j <= text2.length; j++) {
          dp[i][j] = text1[i - 1] === text2[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
      return dp[text1.length][text2.length];
    },
    how: "Compare prefixes. Equal last letters extend the diagonal result; otherwise drop the last letter of one string and take the better result.",
    cost: "Time O(m · n), space O(m · n)",
  },
  {
    n: 72, t: "Edit Distance", d: "M", p: ["2-D DP & Knapsack"], tags: ["String", "Dynamic Programming"],
    fn: "minDistance", args: { word1: "string", word2: "string" }, ret: "int",
    about: "You may insert, delete or replace one character at a time. Return the smallest number of such steps that turns <code>word1</code> into <code>word2</code>.",
    c: ["0 ≤ word1.length, word2.length ≤ 500", "Lowercase English letters"],
    s: [S(3, "horse", "ros"), S(5, "intention", "execution")],
    h: (r) => [["", ""], ["", "abc"], ["a", "a"], ["a", "b"], [r.str(500, "abc"), r.str(480, "abc")]],
    check: (a, b) => {
      if (a.length > 1000 || b.length > 1000) return "use at most 1000 letters";
    },
    solve(word1, word2) {
      let prev = Array.from({ length: word2.length + 1 }, (_, j) => j);
      for (let i = 1; i <= word1.length; i++) {
        const row = [i];
        for (let j = 1; j <= word2.length; j++) {
          row.push(word1[i - 1] === word2[j - 1] ? prev[j - 1] : 1 + Math.min(prev[j - 1], prev[j], row[j - 1]));
        }
        prev = row;
      }
      return prev[word2.length];
    },
    how: "Compare prefixes. Equal last letters cost nothing; otherwise take 1 plus the best of replace (diagonal), delete (above) and insert (left).",
    cost: "Time O(m · n), space O(n)",
  },
  {
    n: null, t: "0/1 Knapsack", d: "M", p: ["2-D DP & Knapsack"], tags: ["Array", "Dynamic Programming"],
    fn: "knapsack", args: { capacity: "int", weights: "int[]", values: "int[]" }, ret: "int",
    about: "Item <code>i</code> weighs <code>weights[i]</code> and is worth <code>values[i]</code>. Each item can be taken at most once. Return the largest total value whose total weight does not exceed <code>capacity</code>.",
    c: ["0 ≤ capacity ≤ 1000", "1 ≤ number of items ≤ 200", "1 ≤ weights[i], values[i] ≤ 1000"],
    s: [S(3, 4, [4, 5, 1], [1, 2, 3]), S(0, 3, [4, 5, 6], [1, 2, 3]), S(220, 50, [10, 20, 30], [60, 100, 120])],
    h: (r) => [[0, [1], [5]], [5, [5], [7]], [10, [5, 5, 5], [1, 2, 3]], [1000, r.ints(200, 1, 100), r.ints(200, 1, 1000)]],
    check: (c, w, v) => {
      if (w.length !== v.length || w.length > 1000) return "weights and values must have the same length";
      if (c < 0 || c > 10000 || w.some((x) => x < 1)) return "capacity must be between 0 and 10000, and weights positive";
    },
    solve(capacity, weights, values) {
      const best = new Array(capacity + 1).fill(0);
      weights.forEach((w, i) => {
        for (let c = capacity; c >= w; c--) best[c] = Math.max(best[c], best[c - w] + values[i]);
      });
      return best[capacity];
    },
    how: "For every item and capacity, take the better of leaving the item or adding it. With a single row, go through capacities downwards so an item is not used twice.",
    cost: "Time O(items · capacity), space O(capacity)",
  },
  {
    n: 416, t: "Partition Equal Subset Sum", d: "M", p: ["2-D DP & Knapsack"], tags: ["Array", "Dynamic Programming"],
    fn: "canPartition", args: { nums: "int[]" }, ret: "bool",
    about: "All numbers in <code>nums</code> are positive. Return whether they can be split into two groups with the same sum.",
    c: ["1 ≤ nums.length ≤ 200", "1 ≤ nums[i] ≤ 100"],
    s: [S(true, [1, 5, 11, 5]), S(false, [1, 2, 3, 5])],
    h: (r) => [[[1]], [[2, 2]], [[1, 2, 5]], [[...r.ints(199, 1, 50).map((x) => x * 2), 1]], [r.ints(200, 1, 50).map((x) => x * 2)], [[100, ...new Array(99).fill(1), 1]]],
    check: (a) => {
      if (a.length > 200 || a.some((x) => x < 1 || x > 1000)) return "use at most 200 numbers between 1 and 1000";
    },
    solve(nums) {
      const total = nums.reduce((a, b) => a + b, 0);
      if (total % 2) return false;
      const ok = new Array(total / 2 + 1).fill(false);
      ok[0] = true;
      for (const x of nums) for (let s = ok.length - 1; s >= x; s--) ok[s] = ok[s] || ok[s - x];
      return ok[total / 2];
    },
    how: "An odd total is impossible. Otherwise this is a knapsack question: can some numbers reach exactly half of the total?",
    cost: "Time O(n · total), space O(total)",
  },
  {
    n: 5, t: "Longest Palindromic Substring", d: "M", p: ["2-D DP & Knapsack", "Two Pointers", "String Handling"], tags: ["String", "Dynamic Programming"],
    fn: "longestPalindrome", args: { s: "string" }, ret: "string",
    about: "Return the longest contiguous block of <code>s</code> that reads the same in both directions. If several have that length, any of them is accepted.",
    c: ["1 ≤ s.length ≤ 1000"],
    s: [S("bab", "babad"), S("bb", "cbbd")],
    h: (r) => [["a"], ["ac"], ["aaaa"], ["forgeeksskeegfor"], [r.str(1000, "ab")], ["a".repeat(1000)]],
    accept([s], out) {
      return typeof out === "string" && out.length === this.solve(s).length && s.includes(out) && [...out].reverse().join("") === out;
    },
    check: (s) => {
      if (!s || s.length > 2000) return "use 1 to 2000 characters";
    },
    solve(s) {
      let best = "";
      for (let i = 0; i < 2 * s.length; i++) {
        let l = i >> 1, r = (i + 1) >> 1;
        while (l >= 0 && r < s.length && s[l] === s[r]) {
          l--;
          r++;
        }
        if (r - l - 1 > best.length) best = s.slice(l + 1, r);
      }
      return best;
    },
    how: "Grow outwards from every centre: each character, and each gap between two characters.",
    cost: "Time O(n²), space O(1)",
  },
  {
    n: 647, t: "Palindromic Substrings", d: "M", p: ["2-D DP & Knapsack", "Two Pointers", "String Handling"], tags: ["String", "Dynamic Programming"],
    fn: "countSubstrings", args: { s: "string" }, ret: "int",
    about: "Count the contiguous blocks of <code>s</code> that read the same in both directions. Equal blocks at different positions count separately.",
    c: ["1 ≤ s.length ≤ 1000"],
    s: [S(3, "abc"), S(6, "aaa")],
    h: (r) => [["a"], ["abba"], [r.str(1000, "ab")], ["a".repeat(1000)]],
    check: (s) => {
      if (s.length > 2000) return "use at most 2000 characters";
    },
    solve(s) {
      let count = 0;
      for (let i = 0; i < 2 * s.length; i++) {
        let l = i >> 1, r = (i + 1) >> 1;
        while (l >= 0 && r < s.length && s[l--] === s[r++]) count++;
      }
      return count;
    },
    how: "Grow outwards from every centre, including gaps between characters. Each successful step is one palindrome.",
    cost: "Time O(n²), space O(1)",
  },
].map(problem);
