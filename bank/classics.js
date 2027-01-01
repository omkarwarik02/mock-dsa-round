// The first 14 problems, in the long form described in problems.js.
const { rng } = require("./util");

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const within = (arr, lo, hi) => arr.every((x) => x >= lo && x <= hi);

module.exports = [
  {
    id: "longest-substring-without-repeating-characters",
    number: 3,
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    patterns: ["Sliding Window"],
    topics: ["String", "Hash Table"],
    fn: "lengthOfLongestSubstring",
    params: [["s", "string"]],
    returns: "int",
    description:
      "<p>You are given a string <code>s</code>. Return the length of the longest contiguous block of characters in which <strong>no character appears twice</strong>.</p>",
    notes: [
      "The block \"abc\" has length 3.",
      "Only one distinct character exists, so the best block has length 1.",
      "\"wke\" works. \"pwke\" is a subsequence, not a contiguous block, so it does not count.",
    ],
    constraints: ["0 &le; s.length &le; 10<sup>5</sup>", "<code>s</code> contains English letters, digits, symbols and spaces"],
    samples: [["abcabcbb"], ["bbbbb"], ["pwwkew"]],
    hidden() {
      const r = rng(3);
      return [[""], [" "], ["au"], ["dvdf"], ["abba"], ["tmmzuxt"], ["a1 b2!a"], [r.str(500, LOWER)],
        [r.str(100000, LOWER + LOWER.toUpperCase() + "0123456789")], ["a".repeat(100000)]];
    },
    solve(s) {
      const last = new Map();
      let best = 0, left = 0;
      for (let i = 0; i < s.length; i++) {
        if (last.has(s[i]) && last.get(s[i]) >= left) left = last.get(s[i]) + 1;
        last.set(s[i], i);
        best = Math.max(best, i - left + 1);
      }
      return best;
    },
    approach: "Sliding window. Remember the last index of each character. When the current character already sits inside the window, jump the left edge just past its previous position.",
    complexity: "Time O(n), space O(size of alphabet)",
  },
  {
    id: "subarray-sum-equals-k",
    number: 560,
    title: "Subarray Sum Equals K",
    difficulty: "Medium",
    patterns: ["Prefix Sum", "Hashing"],
    topics: ["Array", "Hash Table"],
    fn: "subarraySum",
    params: [["nums", "int[]"], ["k", "int"]],
    returns: "int",
    description:
      "<p>Given an integer array <code>nums</code> and an integer <code>k</code>, count how many contiguous, non-empty subarrays have a sum of exactly <code>k</code>.</p><p>Subarrays at different positions are counted separately, even if their contents match.</p>",
    notes: ["Indices 0..1 and 1..2 both sum to 2.", "[1, 2] and [3] both sum to 3.", ""],
    constraints: ["1 &le; nums.length &le; 10<sup>5</sup>", "-1000 &le; nums[i] &le; 1000", "-10<sup>7</sup> &le; k &le; 10<sup>7</sup>"],
    samples: [[[1, 1, 1], 2], [[1, 2, 3], 3], [[1, -1, 0], 0]],
    hidden() {
      const r = rng(560);
      return [[[1], 0], [[1], 1], [[-1, -1, 1], 0], [[3, 4, 7, 2, -3, 1, 4, 2], 7], [new Array(200).fill(0), 0],
        [r.ints(1000, -10, 10), 5], [r.ints(100000, -1000, 1000), 42], [r.ints(100000, 1, 1000), 9999999]];
    },
    solve(nums, k) {
      const seen = new Map([[0, 1]]);
      let sum = 0, count = 0;
      for (const x of nums) {
        sum += x;
        count += seen.get(sum - k) || 0;
        seen.set(sum, (seen.get(sum) || 0) + 1);
      }
      return count;
    },
    approach: "Prefix sums with a hash map. A subarray ending here sums to k exactly when an earlier prefix equals currentSum - k, so add how often that prefix has appeared. A sliding window fails because of negative numbers.",
    complexity: "Time O(n), space O(n)",
  },
  {
    id: "product-of-array-except-self",
    number: 238,
    title: "Product of Array Except Self",
    difficulty: "Medium",
    patterns: ["Prefix Sum"],
    topics: ["Array"],
    fn: "productExceptSelf",
    params: [["nums", "int[]"]],
    returns: "int[]",
    description:
      "<p>Given an integer array <code>nums</code>, build an array <code>answer</code> where <code>answer[i]</code> is the product of every element of <code>nums</code> except <code>nums[i]</code>.</p><p>Solve it in <code>O(n)</code> time <strong>without using division</strong>.</p>",
    notes: ["", "Only the position holding the zero gets a non-zero product."],
    constraints: ["2 &le; nums.length &le; 10<sup>5</sup>", "-30 &le; nums[i] &le; 30", "Every prefix and suffix product fits in a 32-bit integer"],
    samples: [[[1, 2, 3, 4]], [[-1, 1, 0, -3, 3]]],
    hidden() {
      const r = rng(238);
      const big = r.ints(100000, 0, 1).map((x) => (x ? 1 : -1));
      big[777] = 7;
      big[50000] = 30;
      return [[[2, 3]], [[0, 0]], [[0, 4, 0]], [[5, -2, 3, -1]], [[1, 1, 1, 1, 1]], [[0, 9, 2]],
        [[2, 2, 2, 2, 2, 2, 2, 2, 2, 2]], [big], [new Array(100000).fill(1)]];
    },
    check: (nums) => {
      if (nums.length < 2) return "nums needs at least 2 elements";
      if (!within(nums, -30, 30)) return "nums[i] must be between -30 and 30";
      const big = (list) => {
        let p = 1;
        return list.some((x) => Math.abs((p *= x)) > 2147483647);
      };
      if (big(nums) || big([...nums].reverse())) return "a prefix or suffix product does not fit in 32 bits";
    },
    solve(nums) {
      const out = new Array(nums.length).fill(1);
      for (let i = 1; i < nums.length; i++) out[i] = out[i - 1] * nums[i - 1];
      let suffix = 1;
      for (let i = nums.length - 1; i >= 0; i--) {
        out[i] *= suffix;
        suffix *= nums[i];
      }
      return out.map((x) => x + 0);
    },
    approach: "Two passes. The first stores the product of everything to the left of each index. The second walks from the right with a running suffix product and multiplies it in.",
    complexity: "Time O(n), space O(1) besides the output",
  },
  {
    id: "group-anagrams",
    number: 49,
    title: "Group Anagrams",
    difficulty: "Medium",
    patterns: ["Hashing"],
    topics: ["String", "Hash Table"],
    fn: "groupAnagrams",
    params: [["strs", "string[]"]],
    returns: "string[][]",
    compare: "groups",
    description:
      "<p>Given an array of strings <code>strs</code>, put all strings that are <strong>anagrams</strong> of each other into the same group and return the groups.</p><p>Two strings are anagrams when one can be rearranged into the other using every letter exactly once. Groups, and the strings inside them, may be returned in any order.</p>",
    notes: ["\"bat\" has no partner, so it forms its own group.", "", ""],
    constraints: ["1 &le; strs.length &le; 10<sup>4</sup>", "0 &le; strs[i].length &le; 100", "<code>strs[i]</code> contains lowercase English letters"],
    samples: [[["eat", "tea", "tan", "ate", "nat", "bat"]], [[""]], [["a"]]],
    hidden() {
      const r = rng(49);
      return [[["", ""]], [["abc", "def", "ghi"]], [["ab", "ba", "ab"]], [["aab", "abb", "bab", "baa"]],
        [["abbbbbbbbbbb", "aaaaaaaaaaab"]], [Array.from({ length: 2000 }, () => r.str(3, "abcd"))],
        [Array.from({ length: 10000 }, () => r.str(r.int(5, 60), LOWER))]];
    },
    solve(strs) {
      const groups = new Map();
      for (const s of strs) {
        const key = [...s].sort().join("");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(s);
      }
      return [...groups.values()];
    },
    approach: "Give every string a key that is identical for all its anagrams, such as its sorted letters or a 26-slot letter count, then bucket strings by key in a hash map.",
    complexity: "Time O(n · L log L) with sorting, or O(n · L) with letter counts. Space O(n · L)",
  },
  {
    id: "top-k-frequent-elements",
    number: 347,
    title: "Top K Frequent Elements",
    difficulty: "Medium",
    patterns: ["Heap / Top K", "Hashing"],
    topics: ["Array", "Hash Table", "Heap"],
    fn: "topKFrequent",
    params: [["nums", "int[]"], ["k", "int"]],
    returns: "int[]",
    compare: "unordered",
    description:
      "<p>Given an integer array <code>nums</code> and an integer <code>k</code>, return the <code>k</code> values that occur most often. The answer may be in any order.</p><p>Aim for something faster than sorting all distinct values: better than <code>O(n log n)</code>.</p>",
    notes: ["1 occurs three times and 2 occurs twice.", ""],
    constraints: ["1 &le; nums.length &le; 10<sup>5</sup>", "-10<sup>4</sup> &le; nums[i] &le; 10<sup>4</sup>", "1 &le; k &le; number of distinct values", "The answer is unique"],
    samples: [[[1, 1, 1, 2, 2, 3], 2], [[1], 1]],
    hidden() {
      // Value v occurs a distinct number of times, which keeps the answer unique.
      const spread = (n, sign) => {
        const out = [];
        for (let v = 1; v <= n; v++) for (let c = 0; c < v; c++) out.push(sign * v);
        return out;
      };
      return [[[4, 4, 4, 6, 6, 9], 1], [[-1, -1, 2], 2], [[5, 5, 5, 5], 1], [[7, 8, 7, 8, 7, 8, 9], 2],
        [spread(20, -1), 7], [spread(440, 1), 10], [spread(440, -1).reverse(), 400]];
    },
    check: (nums, k) => {
      const m = new Map();
      for (const x of nums) m.set(x, (m.get(x) || 0) + 1);
      if (k < 1 || k > m.size) return "k must be between 1 and the number of distinct values";
      const c = [...m.values()].sort((a, b) => b - a);
      if (k < c.length && c[k - 1] === c[k]) return "the answer must be unique, but there is a tie at position k";
    },
    solve(nums, k) {
      const count = new Map();
      for (const x of nums) count.set(x, (count.get(x) || 0) + 1);
      const buckets = Array.from({ length: nums.length + 1 }, () => []);
      for (const [x, c] of count) buckets[c].push(x);
      const out = [];
      for (let c = buckets.length - 1; c > 0 && out.length < k; c--) out.push(...buckets[c]);
      return out.slice(0, k);
    },
    approach: "Count values in a hash map, then bucket sort by frequency: bucket c holds values seen c times. Read buckets from highest to lowest until k values are collected. A min-heap of size k also works.",
    complexity: "Time O(n) with buckets, or O(n log k) with a heap. Space O(n)",
  },
  {
    id: "merge-intervals",
    number: 56,
    title: "Merge Intervals",
    difficulty: "Medium",
    patterns: ["Intervals", "Sorting"],
    topics: ["Array"],
    fn: "merge",
    params: [["intervals", "int[][]"]],
    returns: "int[][]",
    compare: "unordered",
    description:
      "<p>You are given a list of closed intervals, where <code>intervals[i] = [start, end]</code>. Combine all intervals that overlap and return the resulting non-overlapping intervals, which together cover the same ranges as the input.</p><p>Intervals that touch at an endpoint count as overlapping. The result may be in any order.</p>",
    notes: ["[1,3] and [2,6] overlap, so they become [1,6].", "The two intervals touch at 4."],
    constraints: ["1 &le; intervals.length &le; 10<sup>4</sup>", "intervals[i].length == 2", "0 &le; start &le; end &le; 10<sup>6</sup>"],
    samples: [[[[1, 3], [2, 6], [8, 10], [15, 18]]], [[[1, 4], [4, 5]]]],
    hidden() {
      const r = rng(56);
      const make = (n, max, len) => Array.from({ length: n }, () => {
        const a = r.int(0, max);
        return [a, a + r.int(0, len)];
      });
      return [[[[1, 4]]], [[[1, 4], [0, 4]]], [[[1, 4], [2, 3]]], [[[1, 4], [0, 0]]], [[[2, 3], [4, 5], [6, 7], [1, 10]]],
        [[[5, 5], [5, 5]]], [make(200, 2000, 15)], [make(10000, 900000, 100)]];
    },
    check: (iv) => {
      if (!iv.every((x) => x.length === 2 && x[0] <= x[1])) return "each interval must be [start, end] with start <= end";
    },
    solve(intervals) {
      const sorted = intervals.map((x) => [...x]).sort((a, b) => a[0] - b[0]);
      const out = [];
      for (const cur of sorted) {
        const last = out[out.length - 1];
        if (last && cur[0] <= last[1]) last[1] = Math.max(last[1], cur[1]);
        else out.push(cur);
      }
      return out;
    },
    approach: "Sort by start. Then sweep once: if an interval starts at or before the end of the last merged one, extend that end; otherwise begin a new merged interval.",
    complexity: "Time O(n log n), space O(n)",
  },
  {
    id: "daily-temperatures",
    number: 739,
    title: "Daily Temperatures",
    difficulty: "Medium",
    patterns: ["Monotonic Stack"],
    topics: ["Array", "Stack"],
    fn: "dailyTemperatures",
    params: [["temperatures", "int[]"]],
    returns: "int[]",
    description:
      "<p>Given daily temperatures in the array <code>temperatures</code>, return an array <code>answer</code> where <code>answer[i]</code> is the number of days after day <code>i</code> until a <strong>strictly warmer</strong> day. If no warmer day follows, use <code>0</code>.</p>",
    notes: ["Day 2 (75 degrees) waits 4 days for 76.", "", ""],
    constraints: ["1 &le; temperatures.length &le; 10<sup>5</sup>", "30 &le; temperatures[i] &le; 100"],
    samples: [[[73, 74, 75, 71, 69, 72, 76, 73]], [[30, 40, 50, 60]], [[30, 60, 90]]],
    hidden() {
      const r = rng(739);
      const plateau = new Array(100000).fill(99);
      plateau[99999] = 100;
      return [[[50]], [[90, 80, 70]], [[55, 55, 55]], [[40, 40, 41]], [[89, 62, 70, 58, 47, 47, 46, 76, 100, 70]],
        [r.ints(1000, 30, 100)], [r.ints(100000, 30, 100)], [plateau]];
    },
    solve(t) {
      const out = new Array(t.length).fill(0), stack = [];
      for (let i = 0; i < t.length; i++) {
        while (stack.length && t[stack[stack.length - 1]] < t[i]) {
          const j = stack.pop();
          out[j] = i - j;
        }
        stack.push(i);
      }
      return out;
    },
    approach: "Monotonic stack of day indices still waiting for a warmer day. Each new temperature pops every colder day on top and fills in the distance.",
    complexity: "Time O(n), space O(n)",
  },

  {
    id: "number-of-islands",
    number: 200,
    title: "Number of Islands",
    difficulty: "Medium",
    patterns: ["Graph BFS / DFS"],
    topics: ["Graph", "Matrix"],
    fn: "numIslands",
    params: [["grid", "char[][]"]],
    returns: "int",
    description:
      "<p>A map is given as an <code>m x n</code> grid of characters, where <code>\"1\"</code> is land and <code>\"0\"</code> is water. Return the number of islands.</p><p>An island is a maximal group of land cells connected <strong>horizontally or vertically</strong>. Everything outside the grid is water.</p>",
    notes: ["All land cells are connected.", "Diagonal contact does not join islands."],
    constraints: ["1 &le; m, n &le; 100", "grid[i][j] is <code>\"0\"</code> or <code>\"1\"</code>"],
    samples: [
      [[["1", "1", "1", "1", "0"], ["1", "1", "0", "1", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "0", "0", "0"]]],
      [[["1", "1", "0", "0", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "1", "0", "0"], ["0", "0", "0", "1", "1"]]],
    ],
    hidden() {
      const r = rng(200);
      const make = (m, n, alphabet) => Array.from({ length: m }, () => [...r.str(n, alphabet)]);
      return [[[["1"]]], [[["0"]]], [[["1", "0", "1", "0", "1"]]], [[["1"], ["1"], ["0"], ["1"]]],
        [[["1", "1", "1"], ["1", "0", "1"], ["1", "1", "1"]]], [[["1", "0", "1"], ["0", "1", "0"], ["1", "0", "1"]]],
        [make(50, 50, "1")], [make(30, 40, "01")], [make(100, 100, "01")], [make(100, 100, "0001")]];
    },
    check: (g) => {
      if (!g[0].length || g.some((row) => row.length !== g[0].length)) return "all rows must have the same non-zero length";
      if (g.some((row) => row.some((c) => c !== "0" && c !== "1"))) return 'cells must be "0" or "1"';
    },
    solve(grid) {
      const g = grid.map((row) => [...row]);
      let count = 0;
      for (let i = 0; i < g.length; i++) {
        for (let j = 0; j < g[0].length; j++) {
          if (g[i][j] !== "1") continue;
          count++;
          g[i][j] = "0";
          const stack = [[i, j]];
          while (stack.length) {
            const [a, b] = stack.pop();
            for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
              if (g[x] && g[x][y] === "1") {
                g[x][y] = "0";
                stack.push([x, y]);
              }
            }
          }
        }
      }
      return count;
    },
    approach: "Scan the grid. Every unvisited land cell starts a new island: count it, then flood-fill with DFS or BFS and mark each reached cell as visited.",
    complexity: "Time O(m · n), space O(m · n) worst case",
  },
  {
    id: "coin-change",
    number: 322,
    title: "Coin Change",
    difficulty: "Medium",
    patterns: ["1-D DP"],
    topics: ["Dynamic Programming"],
    fn: "coinChange",
    params: [["coins", "int[]"], ["amount", "int"]],
    returns: "int",
    description:
      "<p>You have an unlimited supply of coins in the denominations listed in <code>coins</code>. Return the <strong>fewest</strong> coins needed to total exactly <code>amount</code>, or <code>-1</code> if it cannot be done.</p>",
    notes: ["11 = 5 + 5 + 1", "2 alone can never make 3.", "An amount of 0 needs no coins."],
    constraints: ["1 &le; coins.length &le; 12", "1 &le; coins[i] &le; 2<sup>31</sup> - 1", "0 &le; amount &le; 10<sup>4</sup>"],
    samples: [[[1, 2, 5], 11], [[2], 3], [[1], 0]],
    hidden: () => [[[1], 1], [[1], 2], [[1, 3, 4], 6], [[2, 5, 10, 1], 27], [[186, 419, 83, 408], 6249],
      [[2147483647], 2], [[1, 2147483647], 2], [[3, 7, 405, 436], 8839], [[2, 4, 6, 8, 10], 9999], [[411, 412, 413, 414, 415, 416, 417, 418, 419, 420, 421, 422], 9864]],
    check: (coins, amount) => {
      if (!coins.length || !within(coins, 1, 2147483647)) return "coins must be positive";
      if (amount < 0 || amount > 10000) return "amount must be between 0 and 10000";
    },
    solve(coins, amount) {
      const dp = new Array(amount + 1).fill(Infinity);
      dp[0] = 0;
      for (let a = 1; a <= amount; a++) for (const c of coins) if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
      return dp[amount] === Infinity ? -1 : dp[amount];
    },
    approach: "Bottom-up DP. dp[a] is the fewest coins for amount a, and dp[a] = 1 + min(dp[a - c]) over all coins c ≤ a. Always taking the largest coin is wrong: coins [1,3,4] with amount 6 needs 3+3.",
    complexity: "Time O(amount · coins), space O(amount)",
  },
  {
    id: "course-schedule",
    number: 207,
    title: "Course Schedule",
    difficulty: "Medium",
    patterns: ["Topological Sort"],
    topics: ["Graph"],
    fn: "canFinish",
    params: [["numCourses", "int"], ["prerequisites", "int[][]"]],
    returns: "bool",
    description:
      "<p>There are <code>numCourses</code> courses, numbered from <code>0</code> to <code>numCourses - 1</code>. Each pair <code>prerequisites[i] = [a, b]</code> means course <code>b</code> must be completed before course <code>a</code>.</p><p>Return <code>true</code> if every course can be completed, otherwise <code>false</code>.</p>",
    notes: ["Take course 0, then course 1.", "Each course waits for the other, so neither can start."],
    constraints: ["1 &le; numCourses &le; 2000", "0 &le; prerequisites.length &le; 5000", "0 &le; a, b &lt; numCourses", "All pairs are distinct"],
    samples: [[2, [[1, 0]]], [2, [[1, 0], [0, 1]]]],
    hidden() {
      const r = rng(207);
      const dag = (n, e) => {
        const seen = new Set(), out = [];
        while (out.length < e) {
          const a = r.int(1, n - 1), b = r.int(0, a - 1);
          if (!seen.has(a * n + b)) {
            seen.add(a * n + b);
            out.push([a, b]);
          }
        }
        return out;
      };
      const chain = Array.from({ length: 1999 }, (_, i) => [i + 1, i]);
      return [[1, []], [3, []], [1, [[0, 0]]], [3, [[1, 0], [2, 1], [0, 2]]], [4, [[1, 0], [2, 0], [3, 1], [3, 2]]],
        [5, [[1, 4], [2, 4], [3, 1], [3, 2]]], [20, [[0, 10], [3, 18], [5, 5], [6, 11]]],
        [2000, chain], [2000, [...chain, [0, 1999]]], [2000, dag(2000, 5000)]];
    },
    check: (n, pre) => {
      if (n < 1 || n > 2000) return "numCourses must be between 1 and 2000";
      if (!pre.every((p) => p.length === 2 && within(p, 0, n - 1))) return "each pair must be [a, b] with 0 <= a, b < numCourses";
    },
    solve(n, prerequisites) {
      const next = Array.from({ length: n }, () => []), need = new Array(n).fill(0);
      for (const [a, b] of prerequisites) {
        next[b].push(a);
        need[a]++;
      }
      const queue = [];
      for (let i = 0; i < n; i++) if (!need[i]) queue.push(i);
      for (let i = 0; i < queue.length; i++) for (const a of next[queue[i]]) if (--need[a] === 0) queue.push(a);
      return queue.length === n;
    },
    approach: "All courses can be finished exactly when the prerequisite graph has no cycle. Kahn's algorithm: repeatedly take courses with no remaining prerequisites; if some are never taken, a cycle exists. Three-colour DFS also works.",
    complexity: "Time O(V + E), space O(V + E)",
  },
  {
    id: "rotting-oranges",
    number: 994,
    title: "Rotting Oranges",
    difficulty: "Medium",
    patterns: ["Graph BFS / DFS"],
    topics: ["Graph", "Matrix", "Queue"],
    fn: "orangesRotting",
    params: [["grid", "int[][]"]],
    returns: "int",
    description:
      "<p>Each cell of an <code>m x n</code> grid is <code>0</code> (empty), <code>1</code> (a fresh orange) or <code>2</code> (a rotten orange).</p><p>Every minute, each fresh orange directly above, below, left or right of a rotten one becomes rotten. Return the number of minutes until no fresh orange remains, or <code>-1</code> if that never happens.</p>",
    notes: ["", "The orange in the bottom-left corner has no path to a rotten one.", "There are no fresh oranges to begin with."],
    constraints: ["1 &le; m, n &le; 100", "grid[i][j] is 0, 1 or 2"],
    samples: [[[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], [[[0, 2]]]],
    hidden() {
      const r = rng(994);
      const full = Array.from({ length: 100 }, () => new Array(100).fill(1));
      full[0][0] = 2;
      const two = Array.from({ length: 60 }, () => new Array(60).fill(1));
      two[0][0] = two[59][59] = 2;
      const sparse = Array.from({ length: 80 }, () => r.ints(80, 0, 9).map((x) => (x === 0 ? 2 : x === 1 ? 0 : 1)));
      return [[[[0]]], [[[1]]], [[[2]]], [[[1, 2]]], [[[2, 2], [1, 1], [0, 0], [2, 0]]], [[[2, 0, 1]]],
        [[[2, 1, 1, 1, 1, 2]]], [full], [two], [sparse]];
    },
    check: (g) => {
      if (!g[0].length || g.some((row) => row.length !== g[0].length)) return "all rows must have the same non-zero length";
      if (!g.every((row) => within(row, 0, 2))) return "cells must be 0, 1 or 2";
    },
    solve(grid) {
      const g = grid.map((row) => [...row]);
      let queue = [], fresh = 0, minutes = 0;
      g.forEach((row, i) => row.forEach((v, j) => {
        if (v === 2) queue.push([i, j]);
        if (v === 1) fresh++;
      }));
      while (queue.length && fresh) {
        const next = [];
        for (const [a, b] of queue) {
          for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
            if (g[x] && g[x][y] === 1) {
              g[x][y] = 2;
              fresh--;
              next.push([x, y]);
            }
          }
        }
        queue = next;
        minutes++;
      }
      return fresh ? -1 : minutes;
    },
    approach: "Multi-source BFS. Start with every rotten orange in the queue and process one level per minute while counting down the fresh oranges. Any fresh orange left at the end means -1.",
    complexity: "Time O(m · n), space O(m · n)",
  },
  {
    id: "longest-repeating-character-replacement",
    number: 424,
    title: "Longest Repeating Character Replacement",
    difficulty: "Medium",
    patterns: ["Sliding Window"],
    topics: ["String", "Hash Table"],
    fn: "characterReplacement",
    params: [["s", "string"], ["k", "int"]],
    returns: "int",
    description:
      "<p>You are given a string <code>s</code> of uppercase English letters and an integer <code>k</code>. You may change at most <code>k</code> characters of <code>s</code> to any other uppercase letter.</p><p>Return the length of the longest contiguous block made of a single repeated letter that you can obtain.</p>",
    notes: ["Change both A's to B's, or the reverse.", "Change the A in \"BABB\" to get \"BBBB\"."],
    constraints: ["1 &le; s.length &le; 10<sup>5</sup>", "<code>s</code> contains uppercase English letters", "0 &le; k &le; s.length"],
    samples: [["ABAB", 2], ["AABABBA", 1]],
    hidden() {
      const r = rng(424);
      const U = LOWER.toUpperCase();
      return [["A", 0], ["ABCDE", 1], ["AAAA", 2], ["ABBB", 2], ["BAAAB", 2], ["KRSCDCSONAJNHLBMDQGIFCPEKPOHQIHLTDIQGEKLRLCQNBOHNDQGHJPNDQPERNFSSSRDEQLFPCCCARFMDLHADJADAGNNSBNCJQOF", 4],
        [r.str(1000, "AB"), 50], [r.str(100000, U), 500], [r.str(100000, "AB"), 30000], ["A".repeat(100000), 0]];
    },
    check: (s, k) => {
      if (!/^[A-Z]+$/.test(s)) return "s must contain only uppercase letters";
      if (k < 0 || k > s.length) return "k must be between 0 and s.length";
    },
    solve(s, k) {
      const count = {};
      let left = 0, top = 0, best = 0;
      for (let i = 0; i < s.length; i++) {
        count[s[i]] = (count[s[i]] || 0) + 1;
        top = Math.max(top, count[s[i]]);
        while (i - left + 1 - top > k) count[s[left++]]--;
        best = Math.max(best, i - left + 1);
      }
      return best;
    },
    approach: "Sliding window with letter counts. A window is valid when its length minus the count of its most common letter is at most k. Otherwise move the left edge. The stored maximum count never needs to decrease, because only a higher one can improve the answer.",
    complexity: "Time O(n), space O(26)",
  },
  {
    id: "minimum-window-substring",
    number: 76,
    title: "Minimum Window Substring",
    difficulty: "Hard",
    patterns: ["Sliding Window"],
    topics: ["String", "Hash Table"],
    fn: "minWindow",
    params: [["s", "string"], ["t", "string"]],
    returns: "string",
    description:
      "<p>Given strings <code>s</code> and <code>t</code>, return the shortest contiguous block of <code>s</code> that contains every character of <code>t</code>, <strong>including duplicates</strong>. If there is none, return the empty string <code>\"\"</code>.</p><p>If several blocks share the shortest length, return the leftmost one.</p>",
    notes: ["\"BANC\" contains A, B and C.", "", "Two a's are required but only one exists."],
    constraints: ["1 &le; s.length, t.length &le; 10<sup>5</sup>", "<code>s</code> and <code>t</code> contain uppercase and lowercase English letters"],
    samples: [["ADOBECODEBANC", "ABC"], ["a", "a"], ["a", "aa"]],
    hidden() {
      const r = rng(76);
      return [["ab", "b"], ["abc", "cba"], ["aaflslflsldkalskaaa", "aaa"], ["bba", "ab"], ["abcabdebac", "cda"], ["aA", "AA"],
        [r.str(2000, "abcde"), "aabbccdde"], [r.str(100000, LOWER), LOWER], ["a".repeat(50000) + "b" + "a".repeat(49999), "ab"],
        ["a".repeat(100000), "a".repeat(50000)]];
    },
    check: (s, t) => {
      if (!s || !t) return "s and t must not be empty";
    },
    solve(s, t) {
      const need = new Map();
      for (const c of t) need.set(c, (need.get(c) || 0) + 1);
      let missing = t.length, left = 0, start = 0, best = Infinity;
      for (let i = 0; i < s.length; i++) {
        const n = need.get(s[i]);
        if (n === undefined) continue;
        if (n > 0) missing--;
        need.set(s[i], n - 1);
        while (missing === 0) {
          if (i - left + 1 < best) {
            best = i - left + 1;
            start = left;
          }
          const c = s[left++];
          if (need.has(c)) {
            need.set(c, need.get(c) + 1);
            if (need.get(c) > 0) missing++;
          }
        }
      }
      return best === Infinity ? "" : s.slice(start, start + best);
    },
    approach: "Sliding window with a map of characters still needed. Grow the right edge until nothing is missing, then shrink from the left while the window stays valid, recording the shortest.",
    complexity: "Time O(|s| + |t|), space O(size of alphabet)",
  },
  {
    id: "trapping-rain-water",
    number: 42,
    title: "Trapping Rain Water",
    difficulty: "Hard",
    patterns: ["Two Pointers", "Monotonic Stack"],
    topics: ["Array", "Stack"],
    fn: "trap",
    params: [["height", "int[]"]],
    returns: "int",
    description:
      "<p>The array <code>height</code> describes a row of vertical bars, each of width <code>1</code>; <code>height[i]</code> is the height of bar <code>i</code>. Return how many units of water the bars hold after rain.</p><p>Water above a bar rises to the lower of the tallest bars on its left and right. Water runs off both ends of the row.</p>",
    notes: ["", ""],
    constraints: ["1 &le; height.length &le; 10<sup>5</sup>", "0 &le; height[i] &le; 10<sup>4</sup>", "The answer fits in a 32-bit integer"],
    samples: [[[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], [[4, 2, 0, 3, 2, 5]]],
    hidden() {
      const r = rng(42);
      return [[[5]], [[1, 2, 3]], [[3, 2, 1]], [[2, 0, 2]], [[3, 3, 3]], [[5, 4, 1, 2]], [[0, 0, 0]],
        [r.ints(1000, 0, 100)], [r.ints(100000, 0, 10000)],
        [Array.from({ length: 100000 }, (_, i) => Math.floor(Math.abs(50000 - i) / 5))]];
    },
    check: (h) => {
      if (!within(h, 0, 10000)) return "height[i] must be between 0 and 10000";
    },
    solve(h) {
      let l = 0, r = h.length - 1, lm = 0, rm = 0, total = 0;
      while (l < r) {
        if (h[l] < h[r]) {
          lm = Math.max(lm, h[l]);
          total += lm - h[l++];
        } else {
          rm = Math.max(rm, h[r]);
          total += rm - h[r--];
        }
      }
      return total;
    },
    approach: "Two pointers from both ends with the tallest bar seen on each side. Advance the side with the lower bar: its water level is already decided by that side's maximum. Prefix and suffix maximum arrays are an easier O(n)-space version.",
    complexity: "Time O(n), space O(1)",
  },
];
