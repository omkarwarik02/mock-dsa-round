// Hashing, two pointers, sliding window, prefix sum, Kadane, sorting, intervals, greedy, matrix.
const { S, problem, ascending, rectangular, LOWER } = require("./util");

module.exports = [
  // ------------------------------------------------------------ Hashing
  {
    n: 1, t: "Two Sum", d: "E", p: ["Hashing"], tags: ["Array", "Hash Table"],
    fn: "twoSum", args: { nums: "int[]", target: "int" }, ret: "int[]", compare: "unordered",
    about: "Given an integer array <code>nums</code> and an integer <code>target</code>, return the indices of the two different elements that add up to <code>target</code>. Exactly one such pair exists. The two indices may be in any order.",
    c: ["2 ≤ nums.length ≤ 10⁴", "-10⁹ ≤ nums[i], target ≤ 10⁹", "Exactly one answer exists"],
    s: [S([0, 1], [2, 7, 11, 15], 9), S([1, 2], [3, 2, 4], 6), S([0, 1], [3, 3], 6)],
    h: () => {
      const big = Array.from({ length: 10000 }, (_, i) => i * 2);
      big[4000] = -5;
      big[9000] = -8;
      return [[[-1, -2, -3, -4, -5], -8], [[0, 4, 3, 0], 0], [[-3, 4, 3, 90], 0], [[1, 5], 6], [big, -13]];
    },
    check: (nums, target) => {
      let pairs = 0;
      const seen = new Map();
      for (const x of nums) {
        pairs += seen.get(target - x) || 0;
        seen.set(x, (seen.get(x) || 0) + 1);
      }
      if (pairs !== 1) return "exactly one pair must add up to target";
    },
    solve(nums, target) {
      const seen = new Map();
      for (let i = 0; i < nums.length; i++) {
        if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i];
        seen.set(nums[i], i);
      }
    },
    how: "Walk once and store each value's index in a hash map. Before storing, look up target minus the current value.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 217, t: "Contains Duplicate", d: "E", p: ["Hashing"], tags: ["Array", "Hash Table"],
    fn: "containsDuplicate", args: { nums: "int[]" }, ret: "bool",
    about: "Return <code>true</code> if any value appears at least twice in <code>nums</code>, and <code>false</code> if all values are different.",
    c: ["1 ≤ nums.length ≤ 10⁵"],
    s: [S(true, [1, 2, 3, 1]), S(false, [1, 2, 3, 4])],
    h: (r) => [[[1]], [[0, 0]], [[-1, 1]], [r.distinct(100000)], [[...r.distinct(99999), 5]]],
    solve: (nums) => new Set(nums).size < nums.length,
    how: "Put values in a hash set. A value that is already in the set is a duplicate.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 242, t: "Valid Anagram", d: "E", p: ["Hashing", "String Handling"], tags: ["String", "Hash Table"],
    fn: "isAnagram", args: { s: "string", t: "string" }, ret: "bool",
    about: "Return <code>true</code> if <code>t</code> is a rearrangement of all the letters of <code>s</code>, otherwise <code>false</code>.",
    c: ["1 ≤ s.length, t.length ≤ 5 · 10⁴", "Lowercase English letters"],
    s: [S(true, "anagram", "nagaram"), S(false, "rat", "car")],
    h: (r) => {
      const a = r.str(50000);
      return [["a", "ab"], ["aacc", "ccac"], ["ab", "a"], ["z", "z"], [a, [...a].reverse().join("")], [a, a.slice(1) + "q"]];
    },
    solve(s, t) {
      if (s.length !== t.length) return false;
      const count = {};
      for (const c of s) count[c] = (count[c] || 0) + 1;
      for (const c of t) {
        if (!count[c]) return false;
        count[c]--;
      }
      return true;
    },
    how: "Lengths must match. Count letters of s, then use the counts up with t.",
    cost: "Time O(n), space O(26)",
  },
  {
    n: 128, t: "Longest Consecutive Sequence", d: "M", p: ["Hashing"], tags: ["Array", "Hash Table"],
    fn: "longestConsecutive", args: { nums: "int[]" }, ret: "int",
    about: "Given an unsorted array <code>nums</code>, return the length of the longest run of consecutive integers that it contains. The run's values can be anywhere in the array. Aim for <code>O(n)</code> time.",
    c: ["0 ≤ nums.length ≤ 10⁵", "-10⁹ ≤ nums[i] ≤ 10⁹"],
    s: [S(4, [100, 4, 200, 1, 3, 2]), S(9, [0, 3, 7, 2, 5, 8, 4, 6, 0, 1])],
    h: (r) => [[[]], [[5]], [[1, 1, 1]], [[1, 2, 0, 1]], [[-1, 0, -2, 9]], [r.distinct(100000)], [r.ints(100000, -1000000, 1000000)]],
    solve(nums) {
      const all = new Set(nums);
      let best = 0;
      for (const x of all) {
        if (all.has(x - 1)) continue;
        let end = x;
        while (all.has(end + 1)) end++;
        best = Math.max(best, end - x + 1);
      }
      return best;
    },
    how: "Put all values in a set. Only start counting at values whose predecessor is missing, so each run is walked once.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 169, t: "Majority Element", d: "E", p: ["Hashing"], tags: ["Array", "Hash Table"],
    fn: "majorityElement", args: { nums: "int[]" }, ret: "int",
    about: "Return the element that appears more than <code>n / 2</code> times in <code>nums</code>, where <code>n</code> is the array's length. Such an element always exists.",
    c: ["1 ≤ nums.length ≤ 5 · 10⁴", "A majority element exists"],
    s: [S(3, [3, 2, 3]), S(2, [2, 2, 1, 1, 1, 2, 2])],
    h: (r) => [[[7]], [[6, 5, 5]], [[-1, -1, 4]], [r.shuffle([...new Array(25001).fill(9), ...r.ints(24999, 10, 999)])]],
    check: (nums) => {
      const m = new Map();
      for (const x of nums) m.set(x, (m.get(x) || 0) + 1);
      if (Math.max(...m.values()) * 2 <= nums.length) return "one element must appear more than n / 2 times";
    },
    solve(nums) {
      let pick = null, votes = 0;
      for (const x of nums) {
        if (votes === 0) pick = x;
        votes += x === pick ? 1 : -1;
      }
      return pick;
    },
    how: "A hash map of counts works. Boyer-Moore voting needs no extra space: different elements cancel out, and the majority survives.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 349, t: "Intersection of Two Arrays", d: "E", p: ["Hashing"], tags: ["Array", "Hash Table"],
    fn: "intersection", args: { nums1: "int[]", nums2: "int[]" }, ret: "int[]", compare: "unordered",
    about: "Return the distinct values that appear in both <code>nums1</code> and <code>nums2</code>, in any order.",
    c: ["1 ≤ nums1.length, nums2.length ≤ 5 · 10⁴"],
    s: [S([2], [1, 2, 2, 1], [2, 2]), S([9, 4], [4, 9, 5], [9, 4, 9, 8, 4])],
    h: (r) => [[[1], [2]], [[1], [1]], [[3, 3, 3], [3, 3]], [r.ints(50000, 0, 90000), r.ints(50000, 0, 90000)]],
    solve(nums1, nums2) {
      const first = new Set(nums1);
      return [...new Set(nums2)].filter((x) => first.has(x));
    },
    how: "Store one array in a set and keep the distinct values of the other that are in it.",
    cost: "Time O(n + m), space O(n + m)",
  },
  {
    n: 205, t: "Isomorphic Strings", d: "E", p: ["Hashing"], tags: ["String", "Hash Table"],
    fn: "isIsomorphic", args: { s: "string", t: "string" }, ret: "bool",
    about: "Two strings are isomorphic when each character of <code>s</code> can be replaced consistently to produce <code>t</code>. Two different characters may not map to the same character, but a character may map to itself. Return whether <code>s</code> and <code>t</code> are isomorphic.",
    c: ["1 ≤ s.length ≤ 5 · 10⁴", "t.length == s.length"],
    s: [S(true, "egg", "add"), S(false, "foo", "bar"), S(true, "paper", "title")],
    h: () => [["badc", "baba"], ["a", "a"], ["ab", "aa"], ["aa", "ab"], ["abc".repeat(16000), "xyz".repeat(16000)], ["abc".repeat(16000) + "a", "xyz".repeat(16000) + "y"]],
    check: (s, t) => {
      if (s.length !== t.length) return "s and t must have the same length";
    },
    solve(s, t) {
      const to = new Map(), from = new Map();
      for (let i = 0; i < s.length; i++) {
        if (!to.has(s[i])) to.set(s[i], t[i]);
        if (!from.has(t[i])) from.set(t[i], s[i]);
        if (to.get(s[i]) !== t[i] || from.get(t[i]) !== s[i]) return false;
      }
      return true;
    },
    how: "Keep two maps, one per direction, and fail as soon as either disagrees with the current pair.",
    cost: "Time O(n), space O(size of alphabet)",
  },
  {
    n: 387, t: "First Unique Character in a String", d: "E", p: ["Hashing", "String Handling"], tags: ["String", "Hash Table"],
    fn: "firstUniqChar", args: { s: "string" }, ret: "int",
    about: "Return the index of the first character of <code>s</code> that occurs only once, or <code>-1</code> if there is none.",
    c: ["1 ≤ s.length ≤ 10⁵", "Lowercase English letters"],
    s: [S(0, "leetcode"), S(2, "loveleetcode"), S(-1, "aabb")],
    h: () => [["z"], ["aab"], ["aadadaad"], ["ab".repeat(49999) + "c"], ["ab".repeat(50000)]],
    solve(s) {
      const count = {};
      for (const c of s) count[c] = (count[c] || 0) + 1;
      for (let i = 0; i < s.length; i++) if (count[s[i]] === 1) return i;
      return -1;
    },
    how: "First pass counts characters. Second pass returns the first index with count 1.",
    cost: "Time O(n), space O(26)",
  },

  // ------------------------------------------------------------ Two pointers
  {
    n: 125, t: "Valid Palindrome", d: "E", p: ["Two Pointers", "String Handling"], tags: ["String"],
    fn: "isPalindrome", args: { s: "string" }, ret: "bool",
    about: "Ignore everything in <code>s</code> except letters and digits, and ignore upper and lower case. Return <code>true</code> if what remains reads the same in both directions. An empty result counts as a palindrome.",
    c: ["1 ≤ s.length ≤ 2 · 10⁵", "Printable ASCII characters"],
    s: [S(true, "A man, a plan, a canal: Panama"), S(false, "race a car"), S(true, " ")],
    h: () => [["0P"], ["a."], [".,"], ["ab_a"], ["1b1"], ["ab ".repeat(30000) + "x" + " BA".repeat(30000)], ["a".repeat(100000) + "b"]],
    solve(s) {
      const t = s.toLowerCase().replace(/[^a-z0-9]/g, "");
      for (let i = 0, j = t.length - 1; i < j; i++, j--) if (t[i] !== t[j]) return false;
      return true;
    },
    how: "Clean the string, or skip unwanted characters on the fly, and compare from both ends towards the middle.",
    cost: "Time O(n), space O(1) when skipping in place",
  },
  {
    n: 167, t: "Two Sum II - Input Array Is Sorted", d: "M", p: ["Two Pointers"], tags: ["Array"],
    fn: "twoSum", args: { numbers: "int[]", target: "int" }, ret: "int[]",
    about: "The array <code>numbers</code> is sorted in non-decreasing order. Find the two different elements that add up to <code>target</code> and return their <strong>1-based</strong> positions, smaller position first. Exactly one answer exists. Use constant extra space.",
    c: ["2 ≤ numbers.length ≤ 3 · 10⁴", "Exactly one answer exists"],
    s: [S([1, 2], [2, 7, 11, 15], 9), S([1, 3], [2, 3, 4], 6), S([1, 2], [-1, 0], -1)],
    h: () => {
      const big = Array.from({ length: 30000 }, (_, i) => i * 2);
      big[29999] = 59999;
      return [[[1, 2, 3, 4, 4, 9, 56, 90], 8], [[-5, -3, 0, 7], -8], [big, 60001]];
    },
    check: (a, target) => {
      if (!ascending(a)) return "numbers must be sorted";
      let pairs = 0;
      const seen = new Map();
      for (const x of a) {
        pairs += seen.get(target - x) || 0;
        seen.set(x, (seen.get(x) || 0) + 1);
      }
      if (pairs !== 1) return "exactly one pair must add up to target";
    },
    solve(numbers, target) {
      let l = 0, r = numbers.length - 1;
      while (l < r) {
        const sum = numbers[l] + numbers[r];
        if (sum === target) return [l + 1, r + 1];
        if (sum < target) l++;
        else r--;
      }
    },
    how: "Start with a pointer at each end. If the sum is too small move the left one, if too large move the right one.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 15, t: "3Sum", d: "M", p: ["Two Pointers", "Sorting"], tags: ["Array"],
    fn: "threeSum", args: { nums: "int[]" }, ret: "int[][]", compare: "groups", lists: true,
    about: "Return all unique triplets of values taken from three different positions of <code>nums</code> that add up to <code>0</code>. The result must not contain the same triplet twice. Any order is accepted.",
    c: ["3 ≤ nums.length ≤ 1500", "-10⁵ ≤ nums[i] ≤ 10⁵"],
    s: [S([[-1, -1, 2], [-1, 0, 1]], [-1, 0, 1, 2, -1, -4]), S([], [0, 1, 1]), S([[0, 0, 0]], [0, 0, 0])],
    h: (r) => [[[0, 0, 0, 0]], [[-2, 0, 1, 1, 2]], [[1, 2, 3]], [[-2, 0, 0, 2, 2]], [r.ints(150, -20, 20)], [r.ints(1500, -100000, 100000)], [new Array(1500).fill(0)]],
    check: (nums) => {
      if (nums.length > 1500) return "nums must have at most 1500 elements";
    },
    solve(nums) {
      const a = [...nums].sort((x, y) => x - y), out = [];
      for (let i = 0; i < a.length - 2 && a[i] <= 0; i++) {
        if (i && a[i] === a[i - 1]) continue;
        let l = i + 1, r = a.length - 1;
        while (l < r) {
          const sum = a[i] + a[l] + a[r];
          if (sum < 0) l++;
          else if (sum > 0) r--;
          else {
            out.push([a[i], a[l], a[r]]);
            l++;
            r--;
            while (l < r && a[l] === a[l - 1]) l++;
          }
        }
      }
      return out;
    },
    how: "Sort. Fix the smallest element and solve Two Sum on the rest with two pointers. Skip equal neighbours to avoid duplicates.",
    cost: "Time O(n²), space O(1) besides sorting",
  },
  {
    n: 11, t: "Container With Most Water", d: "M", p: ["Two Pointers"], tags: ["Array"],
    fn: "maxArea", args: { height: "int[]" }, ret: "int",
    about: "Vertical lines stand at positions <code>0..n-1</code>, and line <code>i</code> has height <code>height[i]</code>. Choose two lines that, together with the x-axis, form a container. Return the largest area of water it can hold. The container is not tilted.",
    c: ["2 ≤ height.length ≤ 10⁵", "0 ≤ height[i] ≤ 10⁴"],
    s: [S(49, [1, 8, 6, 2, 5, 4, 8, 3, 7]), S(1, [1, 1])],
    h: (r) => [[[0, 0]], [[4, 3, 2, 1, 4]], [[1, 2, 1]], [[1, 2, 4, 3]], [r.ints(1000, 0, 500)], [r.ints(100000, 0, 10000)]],
    solve(height) {
      let l = 0, r = height.length - 1, best = 0;
      while (l < r) {
        best = Math.max(best, (r - l) * Math.min(height[l], height[r]));
        if (height[l] < height[r]) l++;
        else r--;
      }
      return best;
    },
    how: "Start with the widest pair and always move the shorter line, because keeping it can never give a larger area.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 26, t: "Remove Duplicates from Sorted Array", d: "E", p: ["Two Pointers"], tags: ["Array"],
    fn: "removeDuplicates", args: { nums: "int[]" }, ret: "int", inplace: "prefix",
    about: "The array <code>nums</code> is sorted. Move its distinct values, in order, to the front of the same array and return how many there are. Whatever lies beyond that count is ignored.",
    notes: ["The judge shows the first k elements of nums, where k is your return value."],
    c: ["1 ≤ nums.length ≤ 3 · 10⁴", "nums is sorted in non-decreasing order"],
    s: [S([1, 2], [1, 1, 2]), S([0, 1, 2, 3, 4], [0, 0, 1, 1, 1, 2, 2, 3, 3, 4])],
    h: (r) => [[[5]], [[1, 2, 3]], [[7, 7, 7]], [r.sorted(30000, -100, 100)], [r.sorted(30000, -100000, 100000)]],
    check: (a) => {
      if (!ascending(a)) return "nums must be sorted";
    },
    solve(nums) {
      let k = 0;
      for (const x of nums) if (k === 0 || x !== nums[k - 1]) nums[k++] = x;
      return k;
    },
    how: "One pointer reads, the other marks where the next distinct value is written.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 283, t: "Move Zeroes", d: "E", p: ["Two Pointers"], tags: ["Array"],
    fn: "moveZeroes", args: { nums: "int[]" }, ret: "void", inplace: true,
    about: "Move every <code>0</code> in <code>nums</code> to the end and keep the order of the other elements. Change the array in place; do not return anything.",
    c: ["1 ≤ nums.length ≤ 10⁴"],
    s: [S([1, 3, 12, 0, 0], [0, 1, 0, 3, 12]), S([0], [0])],
    h: (r) => [[[1]], [[1, 0]], [[0, 0, 1]], [[4, 2, 4, 0, 0, 3, 0, 5, 1, 0]], [r.ints(10000, -1, 1)]],
    solve(nums) {
      let k = 0;
      for (let i = 0; i < nums.length; i++) if (nums[i] !== 0) [nums[k++], nums[i]] = [nums[i], nums[k]];
    },
    how: "Keep a write position for the next non-zero value and swap each non-zero element into it.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 977, t: "Squares of a Sorted Array", d: "E", p: ["Two Pointers"], tags: ["Array"],
    fn: "sortedSquares", args: { nums: "int[]" }, ret: "int[]",
    about: "The array <code>nums</code> is sorted in non-decreasing order and may contain negative numbers. Return the squares of all its elements, also sorted in non-decreasing order. Aim for <code>O(n)</code>.",
    c: ["1 ≤ nums.length ≤ 10⁴", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    s: [S([0, 1, 9, 16, 100], [-4, -1, 0, 3, 10]), S([4, 9, 9, 49, 121], [-7, -3, 2, 3, 11])],
    h: (r) => [[[-5]], [[-3, -2, -1]], [[1, 2]], [[0, 0]], [r.sorted(10000, -10000, 10000)]],
    check: (a) => {
      if (!ascending(a)) return "nums must be sorted";
    },
    solve(nums) {
      const out = new Array(nums.length);
      let l = 0, r = nums.length - 1;
      for (let k = r; k >= 0; k--) {
        out[k] = Math.abs(nums[l]) > Math.abs(nums[r]) ? nums[l++] ** 2 : nums[r--] ** 2;
      }
      return out;
    },
    how: "The largest square is at one of the ends. Compare both ends and fill the result from the back.",
    cost: "Time O(n), space O(n) for the output",
  },
  {
    n: 189, t: "Rotate Array", d: "M", p: ["Two Pointers"], tags: ["Array"],
    fn: "rotate", args: { nums: "int[]", k: "int" }, ret: "void", inplace: true,
    about: "Rotate <code>nums</code> to the right by <code>k</code> steps, in place. Elements pushed off the end come back at the front. Do not return anything.",
    c: ["1 ≤ nums.length ≤ 10⁵", "0 ≤ k ≤ 10⁵"],
    s: [S([5, 6, 7, 1, 2, 3, 4], [1, 2, 3, 4, 5, 6, 7], 3), S([3, 99, -1, -100], [-1, -100, 3, 99], 2)],
    h: (r) => [[[1], 5], [[1, 2], 3], [[1, 2, 3], 0], [[1, 2, 3], 3], [r.ints(100000, -99, 99), 54321]],
    check: (a, k) => {
      if (k < 0) return "k must not be negative";
    },
    solve(nums, k) {
      k %= nums.length;
      const reverse = (l, r) => {
        while (l < r) {
          [nums[l], nums[r]] = [nums[r], nums[l]];
          l++;
          r--;
        }
      };
      reverse(0, nums.length - 1);
      reverse(0, k - 1);
      reverse(k, nums.length - 1);
    },
    how: "Reduce k modulo n. Reverse the whole array, then the first k elements, then the rest.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 88, t: "Merge Sorted Array", d: "E", p: ["Two Pointers", "Sorting"], tags: ["Array"],
    fn: "merge", args: { nums1: "int[]", m: "int", nums2: "int[]", n: "int" }, ret: "void", inplace: true,
    about: "<code>nums1</code> and <code>nums2</code> are sorted. <code>nums1</code> has length <code>m + n</code>: its first <code>m</code> elements are real and the last <code>n</code> are placeholders set to <code>0</code>. Merge the <code>n</code> elements of <code>nums2</code> into <code>nums1</code> so that it is sorted, in place.",
    c: ["nums1.length == m + n", "nums2.length == n", "0 ≤ m, 1 ≤ n", "m + n ≤ 2 · 10⁴"],
    s: [S([1, 2, 2, 3, 5, 6], [1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3), S([1], [0], 0, [1], 1)],
    h: (r) => [[[2, 0], 1, [1], 1], [[4, 5, 6, 0, 0, 0], 3, [1, 2, 3], 3], [[-1, 0, 0, 0], 2, [-5, 7], 2],
      [[...r.sorted(10000, -9999, 9999), ...new Array(10000).fill(0)], 10000, r.sorted(10000, -9999, 9999), 10000]],
    check: (a, m, b, n) => {
      if (m < 0 || n !== b.length || a.length !== m + n) return "nums1 must have length m + n and nums2 length n";
      if (!ascending(a.slice(0, m)) || !ascending(b)) return "both arrays must be sorted";
    },
    solve(nums1, m, nums2, n) {
      let i = m - 1, j = n - 1;
      for (let k = m + n - 1; j >= 0; k--) nums1[k] = i >= 0 && nums1[i] > nums2[j] ? nums1[i--] : nums2[j--];
    },
    how: "Merge from the back. The free space is at the end of nums1, so nothing unread gets overwritten.",
    cost: "Time O(m + n), space O(1)",
  },
  {
    n: 31, t: "Next Permutation", d: "M", p: ["Two Pointers"], tags: ["Array"],
    fn: "nextPermutation", args: { nums: "int[]" }, ret: "void", inplace: true,
    about: "Rearrange <code>nums</code> in place into the next larger arrangement in dictionary order. If it already is the largest arrangement, rearrange it into the smallest one (ascending order).",
    c: ["1 ≤ nums.length ≤ 100"],
    s: [S([1, 3, 2], [1, 2, 3]), S([1, 2, 3], [3, 2, 1]), S([1, 5, 1], [1, 1, 5])],
    h: (r) => [[[1]], [[1, 3, 2]], [[2, 3, 1, 3, 3]], [[5, 4, 7, 5, 3, 2]], [[2, 2, 2]], [r.ints(100, 0, 9)]],
    solve(nums) {
      let i = nums.length - 2;
      while (i >= 0 && nums[i] >= nums[i + 1]) i--;
      if (i >= 0) {
        let j = nums.length - 1;
        while (nums[j] <= nums[i]) j--;
        [nums[i], nums[j]] = [nums[j], nums[i]];
      }
      for (let l = i + 1, r = nums.length - 1; l < r; l++, r--) [nums[l], nums[r]] = [nums[r], nums[l]];
    },
    how: "From the right, find the first element smaller than its right neighbour. Swap it with the next larger element to its right, then reverse the tail.",
    cost: "Time O(n), space O(1)",
  },

  // ------------------------------------------------------------ Sliding window
  {
    n: null, t: "Maximum Sum Subarray of Size K", d: "E", p: ["Sliding Window"], tags: ["Array"],
    fn: "maxSubarraySum", args: { nums: "int[]", k: "int" }, ret: "int",
    about: "Return the largest sum of any contiguous subarray of <code>nums</code> with exactly <code>k</code> elements.",
    c: ["1 ≤ k ≤ nums.length ≤ 10⁵", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    s: [S(9, [2, 1, 5, 1, 3, 2], 3), S(7, [2, 3, 4, 1, 5], 2)],
    h: (r) => [[[-5], 1], [[-1, -2, -3], 2], [[4, 4, 4], 3], [r.ints(100000, -10000, 10000), 50000], [r.ints(100000, -10000, 10000), 1]],
    check: (a, k) => {
      if (k < 1 || k > a.length) return "k must be between 1 and nums.length";
    },
    solve(nums, k) {
      let sum = 0, best = -Infinity;
      for (let i = 0; i < nums.length; i++) {
        sum += nums[i];
        if (i >= k) sum -= nums[i - k];
        if (i >= k - 1) best = Math.max(best, sum);
      }
      return best;
    },
    how: "Fixed window: add the entering element, subtract the leaving one, and track the best sum.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 121, t: "Best Time to Buy and Sell Stock", d: "E", p: ["Sliding Window", "Greedy"], tags: ["Array"],
    fn: "maxProfit", args: { prices: "int[]" }, ret: "int",
    about: "<code>prices[i]</code> is a stock's price on day <code>i</code>. Buy once and sell once on a later day. Return the largest possible profit, or <code>0</code> if no profit is possible.",
    c: ["1 ≤ prices.length ≤ 10⁵", "0 ≤ prices[i] ≤ 10⁴"],
    s: [S(5, [7, 1, 5, 3, 6, 4]), S(0, [7, 6, 4, 3, 1])],
    h: (r) => [[[5]], [[1, 2]], [[2, 4, 1]], [[3, 3]], [r.ints(100000, 0, 10000)], [Array.from({ length: 100000 }, (_, i) => 10000 - Math.floor(i / 10))]],
    solve(prices) {
      let low = Infinity, best = 0;
      for (const p of prices) {
        low = Math.min(low, p);
        best = Math.max(best, p - low);
      }
      return best;
    },
    how: "Track the lowest price so far and the best profit from selling today.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 209, t: "Minimum Size Subarray Sum", d: "M", p: ["Sliding Window"], tags: ["Array"],
    fn: "minSubArrayLen", args: { target: "int", nums: "int[]" }, ret: "int",
    about: "All elements of <code>nums</code> are positive. Return the length of the shortest contiguous subarray whose sum is at least <code>target</code>, or <code>0</code> if there is none.",
    c: ["1 ≤ target ≤ 10⁹", "1 ≤ nums.length ≤ 10⁵", "1 ≤ nums[i] ≤ 10⁴"],
    s: [S(2, 7, [2, 3, 1, 2, 4, 3]), S(1, 4, [1, 4, 4]), S(0, 11, [1, 1, 1, 1, 1, 1, 1, 1])],
    h: (r) => [[1, [1]], [2, [1]], [15, [1, 2, 3, 4, 5]], [5000000, r.ints(100000, 1, 100)], [90000, new Array(100000).fill(1)]],
    check: (t, a) => {
      if (a.some((x) => x < 1)) return "all numbers must be positive";
    },
    solve(target, nums) {
      let left = 0, sum = 0, best = Infinity;
      for (let i = 0; i < nums.length; i++) {
        sum += nums[i];
        while (sum >= target) {
          best = Math.min(best, i - left + 1);
          sum -= nums[left++];
        }
      }
      return best === Infinity ? 0 : best;
    },
    how: "Grow the window to the right. While its sum is large enough, record the length and shrink from the left.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 567, t: "Permutation in String", d: "M", p: ["Sliding Window"], tags: ["String", "Hash Table"],
    fn: "checkInclusion", args: { s1: "string", s2: "string" }, ret: "bool",
    about: "Return <code>true</code> if some contiguous block of <code>s2</code> is a rearrangement of <code>s1</code>.",
    c: ["1 ≤ s1.length, s2.length ≤ 10⁴", "Lowercase English letters"],
    s: [S(true, "ab", "eidbaooo"), S(false, "ab", "eidboaoo")],
    h: (r) => [["a", "a"], ["abc", "ab"], ["adc", "dcda"], ["hello", "ooolleoooleh"], ["a".repeat(5000) + "b", "a".repeat(10000)], ["abcde", r.str(10000, "abcdef")]],
    check: (a, b) => {
      if (!/^[a-z]+$/.test(a + b)) return "use lowercase letters only";
    },
    solve(s1, s2) {
      const need = {};
      for (const c of s1) need[c] = (need[c] || 0) + 1;
      let missing = s1.length;
      for (let i = 0; i < s2.length; i++) {
        if (need[s2[i]] > 0) missing--;
        need[s2[i]] = (need[s2[i]] || 0) - 1;
        if (i >= s1.length) {
          const out = s2[i - s1.length];
          if (need[out] >= 0) missing++;
          need[out]++;
        }
        if (missing === 0) return true;
      }
      return false;
    },
    how: "Slide a window of length s1 over s2 and keep letter counts. All needs met means a match.",
    cost: "Time O(n), space O(26)",
  },
  {
    n: 1004, t: "Max Consecutive Ones III", d: "M", p: ["Sliding Window"], tags: ["Array"],
    fn: "longestOnes", args: { nums: "int[]", k: "int" }, ret: "int",
    about: "<code>nums</code> contains only <code>0</code> and <code>1</code>. You may change at most <code>k</code> zeros to ones. Return the length of the longest run of consecutive ones you can get.",
    c: ["1 ≤ nums.length ≤ 10⁵", "0 ≤ k ≤ nums.length"],
    s: [S(6, [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2), S(10, [0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1], 3)],
    h: (r) => [[[0], 0], [[0], 1], [[1, 1], 0], [[0, 0, 0, 1], 4], [r.ints(100000, 0, 1), 20000]],
    check: (a, k) => {
      if (a.some((x) => x !== 0 && x !== 1) || k < 0) return "nums may contain only 0 and 1, and k must not be negative";
    },
    solve(nums, k) {
      let left = 0, zeros = 0, best = 0;
      for (let i = 0; i < nums.length; i++) {
        if (nums[i] === 0) zeros++;
        while (zeros > k) if (nums[left++] === 0) zeros--;
        best = Math.max(best, i - left + 1);
      }
      return best;
    },
    how: "Longest window that contains at most k zeros.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 239, t: "Sliding Window Maximum", d: "H", p: ["Sliding Window", "Monotonic Stack"], tags: ["Array", "Queue"],
    fn: "maxSlidingWindow", args: { nums: "int[]", k: "int" }, ret: "int[]",
    about: "A window of <code>k</code> elements moves over <code>nums</code> from left to right, one position at a time. Return the maximum of every window.",
    c: ["1 ≤ k ≤ nums.length ≤ 10⁵"],
    s: [S([3, 3, 5, 5, 6, 7], [1, 3, -1, -3, 5, 3, 6, 7], 3), S([1], [1], 1)],
    h: (r) => [[[1, -1], 1], [[9, 11], 2], [[4, 3, 2, 1], 2], [r.ints(100000, -10000, 10000), 30000], [Array.from({ length: 100000 }, (_, i) => -i), 50000]],
    check: (a, k) => {
      if (k < 1 || k > a.length) return "k must be between 1 and nums.length";
    },
    solve(nums, k) {
      const queue = [], out = [];
      let head = 0;
      for (let i = 0; i < nums.length; i++) {
        while (queue.length > head && nums[queue[queue.length - 1]] <= nums[i]) queue.pop();
        queue.push(i);
        if (queue[head] <= i - k) head++;
        if (i >= k - 1) out.push(nums[queue[head]]);
      }
      return out;
    },
    how: "Keep a deque of indices with decreasing values. The front is the maximum; drop it once it leaves the window.",
    cost: "Time O(n), space O(k)",
  },

  // ------------------------------------------------------------ Prefix sum
  {
    n: 724, t: "Find Pivot Index", d: "E", p: ["Prefix Sum"], tags: ["Array"],
    fn: "pivotIndex", args: { nums: "int[]" }, ret: "int",
    about: "Return the leftmost index where the sum of all elements to its left equals the sum of all elements to its right, or <code>-1</code> if there is none. The sum beyond an edge is <code>0</code>.",
    c: ["1 ≤ nums.length ≤ 10⁴", "-1000 ≤ nums[i] ≤ 1000"],
    s: [S(3, [1, 7, 3, 6, 5, 6]), S(-1, [1, 2, 3]), S(0, [2, 1, -1])],
    h: (r) => [[[5]], [[0, 0]], [[-1, -1, 0, 1, 1, 0]], [r.ints(10000, -1000, 1000)], [new Array(9999).fill(1)]],
    solve(nums) {
      const total = nums.reduce((a, b) => a + b, 0);
      let left = 0;
      for (let i = 0; i < nums.length; i++) {
        if (left === total - left - nums[i]) return i;
        left += nums[i];
      }
      return -1;
    },
    how: "With the total known, the right sum is total minus left sum minus the current element.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 525, t: "Contiguous Array", d: "M", p: ["Prefix Sum", "Hashing"], tags: ["Array", "Hash Table"],
    fn: "findMaxLength", args: { nums: "int[]" }, ret: "int",
    about: "<code>nums</code> contains only <code>0</code> and <code>1</code>. Return the length of the longest contiguous subarray with as many zeros as ones.",
    c: ["1 ≤ nums.length ≤ 10⁵"],
    s: [S(2, [0, 1]), S(2, [0, 1, 0])],
    h: (r) => [[[1]], [[0, 0, 1, 0, 0, 0, 1, 1]], [[1, 1, 1]], [r.ints(100000, 0, 1)], [[...new Array(50000).fill(0), ...new Array(50000).fill(1)]]],
    check: (a) => {
      if (a.some((x) => x !== 0 && x !== 1)) return "nums may contain only 0 and 1";
    },
    solve(nums) {
      const first = new Map([[0, -1]]);
      let sum = 0, best = 0;
      nums.forEach((x, i) => {
        sum += x ? 1 : -1;
        if (first.has(sum)) best = Math.max(best, i - first.get(sum));
        else first.set(sum, i);
      });
      return best;
    },
    how: "Count zeros as -1. Two equal prefix sums enclose a balanced block, so store the first index of each prefix sum.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: null, t: "Longest Subarray with Sum K", d: "M", p: ["Prefix Sum", "Hashing"], tags: ["Array", "Hash Table"],
    fn: "longestSubarray", args: { nums: "int[]", k: "int" }, ret: "int",
    about: "Return the length of the longest contiguous subarray of <code>nums</code> whose sum is exactly <code>k</code>, or <code>0</code> if there is none. The numbers may be negative.",
    c: ["1 ≤ nums.length ≤ 10⁵", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    s: [S(4, [10, 5, 2, 7, 1, 9], 15), S(5, [-1, 1, 0, 2, -2, 3], 0)],
    h: (r) => [[[1], 1], [[1], 2], [[0, 0, 0], 0], [[5, -5, 5], 5], [r.ints(100000, -10000, 10000), 7], [new Array(100000).fill(1), 60000]],
    solve(nums, k) {
      const first = new Map([[0, -1]]);
      let sum = 0, best = 0;
      nums.forEach((x, i) => {
        sum += x;
        if (first.has(sum - k)) best = Math.max(best, i - first.get(sum - k));
        if (!first.has(sum)) first.set(sum, i);
      });
      return best;
    },
    how: "Store the first index of every prefix sum. At index i, an earlier prefix of sum - k gives a block with sum k.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 974, t: "Subarray Sums Divisible by K", d: "M", p: ["Prefix Sum", "Hashing"], tags: ["Array", "Hash Table"],
    fn: "subarraysDivByK", args: { nums: "int[]", k: "int" }, ret: "int",
    about: "Count the contiguous, non-empty subarrays of <code>nums</code> whose sum is divisible by <code>k</code>.",
    c: ["1 ≤ nums.length ≤ 3 · 10⁴", "-10⁴ ≤ nums[i] ≤ 10⁴", "2 ≤ k ≤ 10⁴"],
    s: [S(7, [4, 5, 0, -2, -3, 1], 5), S(0, [5], 9)],
    h: (r) => [[[-1, 2, 9], 2], [[0], 2], [[-5, -5], 5], [r.ints(30000, -10000, 10000), 10], [r.ints(30000, -10000, 10000), 9973]],
    check: (a, k) => {
      if (k < 2) return "k must be at least 2";
    },
    solve(nums, k) {
      const seen = new Map([[0, 1]]);
      let rest = 0, count = 0;
      for (const x of nums) {
        rest = (((rest + x) % k) + k) % k;
        count += seen.get(rest) || 0;
        seen.set(rest, (seen.get(rest) || 0) + 1);
      }
      return count;
    },
    how: "Two prefix sums with the same remainder enclose a divisible block. Count remainders and keep them non-negative.",
    cost: "Time O(n), space O(k)",
  },

  // ------------------------------------------------------------ Kadane
  {
    n: 53, t: "Maximum Subarray", d: "M", p: ["Kadane's Algorithm"], tags: ["Array", "Dynamic Programming"],
    fn: "maxSubArray", args: { nums: "int[]" }, ret: "int",
    about: "Return the largest sum of any contiguous, non-empty subarray of <code>nums</code>.",
    c: ["1 ≤ nums.length ≤ 10⁵", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    s: [S(6, [-2, 1, -3, 4, -1, 2, 1, -5, 4]), S(1, [1]), S(23, [5, 4, -1, 7, 8])],
    h: (r) => [[[-1]], [[-3, -2, -5]], [[0, -1]], [r.ints(100000, -10000, 10000)], [r.ints(100000, -10000, -1)]],
    solve(nums) {
      let current = -Infinity, best = -Infinity;
      for (const x of nums) {
        current = Math.max(x, current + x);
        best = Math.max(best, current);
      }
      return best;
    },
    how: "The best sum ending here is either the element alone or the element added to the best sum ending just before it.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 152, t: "Maximum Product Subarray", d: "M", p: ["Kadane's Algorithm"], tags: ["Array", "Dynamic Programming"],
    fn: "maxProduct", args: { nums: "int[]" }, ret: "int",
    about: "Return the largest product of any contiguous, non-empty subarray of <code>nums</code>.",
    c: ["1 ≤ nums.length ≤ 2 · 10⁴", "-10 ≤ nums[i] ≤ 10", "Every subarray product fits in a 32-bit integer"],
    s: [S(6, [2, 3, -2, 4]), S(0, [-2, 0, -1])],
    h: (r) => [[[-2]], [[-2, 3, -4]], [[0, 2]], [[2, -5, -2, -4, 3]], [r.ints(20000, -1, 1)], [[...r.ints(9999, -1, 1).map((x) => x || 1), 7, -3]]],
    check: (a) => {
      if (a.length > 20000 || a.some((x) => Math.abs(x) > 10)) return "nums[i] must be between -10 and 10";
      let p = 1;
      for (const x of a) {
        p = x === 0 ? 1 : p * x;
        if (Math.abs(p) > 2147483647) return "a product does not fit in 32 bits";
      }
    },
    solve(nums) {
      let hi = nums[0], lo = nums[0], best = nums[0];
      for (const x of nums.slice(1)) {
        [hi, lo] = [Math.max(x, hi * x, lo * x), Math.min(x, hi * x, lo * x)];
        best = Math.max(best, hi);
      }
      return best + 0;
    },
    how: "Like Kadane, but track both the largest and the smallest product ending here, because a negative number swaps them.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 918, t: "Maximum Sum Circular Subarray", d: "M", p: ["Kadane's Algorithm"], tags: ["Array", "Dynamic Programming"],
    fn: "maxSubarraySumCircular", args: { nums: "int[]" }, ret: "int",
    about: "The array <code>nums</code> is circular: its end connects to its beginning. Return the largest sum of a contiguous, non-empty subarray, using each element at most once.",
    c: ["1 ≤ nums.length ≤ 3 · 10⁴", "-3 · 10⁴ ≤ nums[i] ≤ 3 · 10⁴"],
    s: [S(3, [1, -2, 3, -2]), S(10, [5, -3, 5]), S(-2, [-3, -2, -3])],
    h: (r) => [[[-5]], [[3, -1, 2, -1]], [[3, -2, 2, -3]], [r.ints(30000, -30000, 30000)]],
    solve(nums) {
      let total = 0, hi = 0, lo = 0, best = -Infinity, worst = Infinity;
      for (const x of nums) {
        total += x;
        hi = Math.max(hi + x, x);
        best = Math.max(best, hi);
        lo = Math.min(lo + x, x);
        worst = Math.min(worst, lo);
      }
      return best < 0 ? best : Math.max(best, total - worst);
    },
    how: "A wrapping block is the total minus the smallest inner block. Run Kadane for both maximum and minimum. If all numbers are negative, use the normal maximum.",
    cost: "Time O(n), space O(1)",
  },

  // ------------------------------------------------------------ Sorting
  {
    n: 75, t: "Sort Colors", d: "M", p: ["Sorting", "Two Pointers"], tags: ["Array"],
    fn: "sortColors", args: { nums: "int[]" }, ret: "void", inplace: true,
    about: "<code>nums</code> contains only <code>0</code>, <code>1</code> and <code>2</code>. Sort it in place in one pass, without a library sort function.",
    c: ["1 ≤ nums.length ≤ 10⁴"],
    s: [S([0, 0, 1, 1, 2, 2], [2, 0, 2, 1, 1, 0]), S([0, 1, 2], [2, 0, 1])],
    h: (r) => [[[0]], [[2, 2]], [[1, 0]], [[1, 2, 0]], [r.ints(10000, 0, 2)]],
    check: (a) => {
      if (a.some((x) => x < 0 || x > 2)) return "nums may contain only 0, 1 and 2";
    },
    solve(nums) {
      let low = 0, i = 0, high = nums.length - 1;
      while (i <= high) {
        if (nums[i] === 0) {
          [nums[i], nums[low]] = [nums[low], nums[i]];
          low++;
          i++;
        } else if (nums[i] === 2) {
          [nums[i], nums[high]] = [nums[high], nums[i]];
          high--;
        } else i++;
      }
    },
    how: "Dutch national flag: swap zeros to the left border and twos to the right border while scanning.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 912, t: "Sort an Array", d: "M", p: ["Sorting"], tags: ["Array"],
    fn: "sortArray", args: { nums: "int[]" }, ret: "int[]",
    about: "Return <code>nums</code> sorted in ascending order. Write the sort yourself, without library sort functions, in <code>O(n log n)</code> time.",
    c: ["1 ≤ nums.length ≤ 5 · 10⁴"],
    s: [S([1, 2, 3, 5], [5, 2, 3, 1]), S([0, 0, 1, 1, 2, 5], [5, 1, 1, 2, 0, 0])],
    h: (r) => [[[1]], [[-1, -2]], [[2, 2]], [r.ints(50000, -50000, 50000)], [Array.from({ length: 50000 }, (_, i) => i)], [new Array(50000).fill(3)]],
    solve(nums) {
      if (nums.length < 2) return nums;
      const mid = nums.length >> 1, a = this.solve(nums.slice(0, mid)), b = this.solve(nums.slice(mid)), out = [];
      let i = 0, j = 0;
      while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
      while (i < a.length) out.push(a[i++]);
      while (j < b.length) out.push(b[j++]);
      return out;
    },
    how: "Merge sort: sort both halves recursively, then merge them. Plain quicksort slows down to O(n²) on sorted or repeated input.",
    cost: "Time O(n log n), space O(n)",
  },
  {
    n: 179, t: "Largest Number", d: "M", p: ["Sorting", "Greedy"], tags: ["Array", "String"],
    fn: "largestNumber", args: { nums: "int[]" }, ret: "string",
    about: "Arrange the non-negative integers in <code>nums</code> so that writing them one after another forms the largest possible number. Return it as a string without extra leading zeros.",
    c: ["1 ≤ nums.length ≤ 100", "0 ≤ nums[i] ≤ 10⁹"],
    s: [S("210", [10, 2]), S("9534330", [3, 30, 34, 5, 9])],
    h: (r) => [[[0, 0]], [[1]], [[432, 43243]], [[111311, 1113]], [r.ints(100, 0, 1000000000)], [r.ints(100, 0, 120)]],
    check: (a) => {
      if (a.some((x) => x < 0)) return "numbers must not be negative";
    },
    solve(nums) {
      const out = nums.map(String).sort((a, b) => (a + b < b + a ? 1 : a + b > b + a ? -1 : 0)).join("");
      return out[0] === "0" ? "0" : out;
    },
    how: "Sort as strings, putting a before b when a+b is larger than b+a. If the result begins with 0, everything is 0.",
    cost: "Time O(n log n), space O(n)",
  },
  {
    n: null, t: "Count Inversions", d: "M", p: ["Sorting"], tags: ["Array"],
    fn: "countInversions", args: { nums: "int[]" }, ret: "int",
    about: "An inversion is a pair of positions <code>i &lt; j</code> with <code>nums[i] &gt; nums[j]</code>. Return the number of inversions in <code>nums</code>.",
    c: ["1 ≤ nums.length ≤ 6 · 10⁴", "The answer fits in a 32-bit integer"],
    s: [S(3, [2, 4, 1, 3, 5]), S(0, [2, 3, 4]), S(0, [10, 10, 10])],
    h: (r) => [[[1]], [[3, 2, 1]], [[5, 1, 5, 1]], [r.ints(60000, -1000000, 1000000)], [Array.from({ length: 60000 }, (_, i) => 60000 - i)]],
    check: (a) => {
      if (a.length > 60000) return "nums must have at most 60000 elements";
    },
    solve(nums) {
      const sort = (a) => {
        if (a.length < 2) return [a, 0];
        const mid = a.length >> 1;
        const [l, x] = sort(a.slice(0, mid)), [r, y] = sort(a.slice(mid));
        const out = [];
        let i = 0, j = 0, count = x + y;
        while (i < l.length || j < r.length) {
          if (j === r.length || (i < l.length && l[i] <= r[j])) out.push(l[i++]);
          else {
            out.push(r[j++]);
            count += l.length - i;
          }
        }
        return [out, count];
      };
      return sort(nums)[1];
    },
    how: "Merge sort. When an element of the right half is taken first, it forms an inversion with everything left in the left half.",
    cost: "Time O(n log n), space O(n)",
  },

  // ------------------------------------------------------------ Intervals
  {
    n: 57, t: "Insert Interval", d: "M", p: ["Intervals"], tags: ["Array"],
    fn: "insert", args: { intervals: "int[][]", newInterval: "int[]" }, ret: "int[][]",
    about: "<code>intervals</code> is sorted by start and its intervals do not overlap. Add <code>newInterval</code>, merging where needed, and return the result sorted and without overlaps. Intervals that touch count as overlapping.",
    c: ["0 ≤ intervals.length ≤ 10⁴", "start ≤ end"],
    s: [S([[1, 5], [6, 9]], [[1, 3], [6, 9]], [2, 5]), S([[1, 2], [3, 10], [12, 16]], [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8])],
    h: () => {
      const many = Array.from({ length: 10000 }, (_, i) => [i * 10, i * 10 + 5]);
      return [[[], [5, 7]], [[[1, 5]], [6, 8]], [[[3, 5]], [1, 2]], [[[1, 5]], [0, 9]], [[[1, 5]], [5, 7]], [many, [50003, 70001]]];
    },
    check: (iv, x) => {
      if (![...iv, x].every((a) => a.length === 2 && a[0] <= a[1])) return "intervals must be [start, end] with start <= end";
      if (iv.some((a, i) => i && iv[i - 1][1] >= a[0])) return "intervals must be sorted and must not overlap";
    },
    solve(intervals, newInterval) {
      let [start, end] = newInterval;
      const before = [], after = [];
      for (const [a, b] of intervals) {
        if (b < start) before.push([a, b]);
        else if (a > end) after.push([a, b]);
        else {
          start = Math.min(start, a);
          end = Math.max(end, b);
        }
      }
      return [...before, [start, end], ...after];
    },
    how: "Split intervals into those fully before, those fully after, and those that overlap. Overlapping ones extend the new interval.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 435, t: "Non-overlapping Intervals", d: "M", p: ["Intervals", "Greedy"], tags: ["Array"],
    fn: "eraseOverlapIntervals", args: { intervals: "int[][]" }, ret: "int",
    about: "Return the smallest number of intervals to remove so that the remaining ones do not overlap. Intervals that only touch at an endpoint do not overlap.",
    c: ["1 ≤ intervals.length ≤ 5 · 10⁴", "start < end"],
    s: [S(1, [[1, 2], [2, 3], [3, 4], [1, 3]]), S(2, [[1, 2], [1, 2], [1, 2]]), S(0, [[1, 2], [2, 3]])],
    h: (r) => [[[[1, 5]]], [[[1, 100], [11, 22], [1, 11], [2, 12]]], [[[-5, 0], [-3, 1]]],
      [r.ints(50000, -40000, 40000).map((a) => [a, a + r.int(1, 50)])]],
    check: (iv) => {
      if (!iv.every((a) => a.length === 2 && a[0] < a[1])) return "intervals must be [start, end] with start < end";
    },
    solve(intervals) {
      const sorted = [...intervals].sort((a, b) => a[1] - b[1]);
      let end = -Infinity, kept = 0;
      for (const [a, b] of sorted) {
        if (a >= end) {
          kept++;
          end = b;
        }
      }
      return intervals.length - kept;
    },
    how: "Sort by end. Keep each interval that starts at or after the last kept end: finishing early leaves the most room.",
    cost: "Time O(n log n), space O(n)",
  },
  {
    n: 253, t: "Meeting Rooms II", d: "M", p: ["Intervals", "Heap / Top K"], tags: ["Array", "Heap"],
    fn: "minMeetingRooms", args: { intervals: "int[][]" }, ret: "int",
    about: "Each entry <code>[start, end]</code> is a meeting. Return the smallest number of rooms needed to hold all meetings. A room is free again at the moment a meeting ends.",
    c: ["1 ≤ intervals.length ≤ 10⁴", "0 ≤ start < end ≤ 10⁶"],
    s: [S(2, [[0, 30], [5, 10], [15, 20]]), S(1, [[7, 10], [2, 4]])],
    h: (r) => [[[[1, 2]]], [[[1, 5], [5, 9]]], [[[1, 5], [1, 5], [1, 5]]], [r.ints(10000, 0, 900000).map((a) => [a, a + r.int(1, 5000)])]],
    check: (iv) => {
      if (!iv.every((a) => a.length === 2 && a[0] < a[1])) return "intervals must be [start, end] with start < end";
    },
    solve(intervals) {
      const starts = intervals.map((x) => x[0]).sort((a, b) => a - b);
      const ends = intervals.map((x) => x[1]).sort((a, b) => a - b);
      let rooms = 0, free = 0;
      for (const s of starts) {
        if (s >= ends[free]) free++;
        else rooms++;
      }
      return rooms;
    },
    how: "Sort starts and ends separately. Each start either reuses a room whose meeting has ended or needs a new one. A min-heap of end times also works.",
    cost: "Time O(n log n), space O(n)",
  },

  // ------------------------------------------------------------ Greedy
  {
    n: 55, t: "Jump Game", d: "M", p: ["Greedy"], tags: ["Array"],
    fn: "canJump", args: { nums: "int[]" }, ret: "bool",
    about: "You start at index <code>0</code>. From index <code>i</code> you can jump forward at most <code>nums[i]</code> positions. Return whether you can reach the last index.",
    c: ["1 ≤ nums.length ≤ 10⁵", "0 ≤ nums[i] ≤ 10⁵"],
    s: [S(true, [2, 3, 1, 1, 4]), S(false, [3, 2, 1, 0, 4])],
    h: () => [[[0]], [[1, 0]], [[0, 1]], [[2, 0, 0]], [new Array(100000).fill(1)], [[...new Array(50000).fill(1), 0, ...new Array(40000).fill(1)]]],
    check: (a) => {
      if (a.some((x) => x < 0)) return "numbers must not be negative";
    },
    solve(nums) {
      let reach = 0;
      for (let i = 0; i < nums.length && i <= reach; i++) reach = Math.max(reach, i + nums[i]);
      return reach >= nums.length - 1;
    },
    how: "Track the farthest reachable index. If you ever stand beyond it, the end is out of reach.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 45, t: "Jump Game II", d: "M", p: ["Greedy"], tags: ["Array"],
    fn: "jump", args: { nums: "int[]" }, ret: "int",
    about: "You start at index <code>0</code>. From index <code>i</code> you can jump forward at most <code>nums[i]</code> positions. Return the smallest number of jumps needed to reach the last index. It is always reachable.",
    c: ["1 ≤ nums.length ≤ 10⁴", "The last index is reachable"],
    s: [S(2, [2, 3, 1, 1, 4]), S(2, [2, 3, 0, 1, 4])],
    h: (r) => [[[0]], [[1, 2]], [[3, 2, 1]], [r.ints(10000, 1, 30)], [new Array(10000).fill(1)]],
    check: (a) => {
      let reach = 0;
      for (let i = 0; i < a.length && i <= reach; i++) reach = Math.max(reach, i + a[i]);
      if (reach < a.length - 1) return "the last index must be reachable";
    },
    solve(nums) {
      let jumps = 0, end = 0, far = 0;
      for (let i = 0; i < nums.length - 1; i++) {
        far = Math.max(far, i + nums[i]);
        if (i === end) {
          jumps++;
          end = far;
        }
      }
      return jumps;
    },
    how: "Treat indices as levels: everything reachable with j jumps. When the current level ends, take one more jump to the farthest point seen.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 134, t: "Gas Station", d: "M", p: ["Greedy"], tags: ["Array"],
    fn: "canCompleteCircuit", args: { gas: "int[]", cost: "int[]" }, ret: "int",
    about: "Stations stand on a circle. Station <code>i</code> gives <code>gas[i]</code> fuel, and driving to the next station uses <code>cost[i]</code>. Starting with an empty tank, return the station index from which you can drive the full circle, or <code>-1</code>. If an answer exists, it is unique.",
    c: ["1 ≤ gas.length == cost.length ≤ 10⁵", "0 ≤ gas[i], cost[i] ≤ 10⁴"],
    s: [S(3, [1, 2, 3, 4, 5], [3, 4, 5, 1, 2]), S(-1, [2, 3, 4], [3, 4, 3])],
    h: () => {
      const n = 100000, gas = new Array(n).fill(1), cost = new Array(n).fill(1);
      cost[70000] = 2;
      gas[70001] = 2;
      return [[[5], [4]], [[1], [2]], [[5, 1, 2, 3, 4], [4, 4, 1, 5, 1]], [gas, cost]];
    },
    check: (g, c) => {
      if (g.length !== c.length) return "gas and cost must have the same length";
    },
    solve(gas, cost) {
      let total = 0, tank = 0, start = 0;
      for (let i = 0; i < gas.length; i++) {
        total += gas[i] - cost[i];
        tank += gas[i] - cost[i];
        if (tank < 0) {
          start = i + 1;
          tank = 0;
        }
      }
      return total < 0 ? -1 : start;
    },
    how: "If the tank runs dry at i, no station up to i can be the start, so restart at i + 1. A solution exists exactly when total gas covers total cost.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 455, t: "Assign Cookies", d: "E", p: ["Greedy", "Sorting"], tags: ["Array"],
    fn: "findContentChildren", args: { g: "int[]", s: "int[]" }, ret: "int",
    about: "Child <code>i</code> is content with a cookie of size at least <code>g[i]</code>. Cookie <code>j</code> has size <code>s[j]</code>. Each child gets at most one cookie. Return the largest number of content children.",
    c: ["1 ≤ g.length ≤ 3 · 10⁴", "0 ≤ s.length ≤ 3 · 10⁴"],
    s: [S(1, [1, 2, 3], [1, 1]), S(2, [1, 2], [1, 2, 3])],
    h: (r) => [[[5], []], [[10, 9, 8, 7], [5, 6, 7, 8]], [[1], [1]], [r.ints(30000, 1, 1000000), r.ints(30000, 1, 1000000)]],
    solve(g, s) {
      const need = [...g].sort((a, b) => a - b), sizes = [...s].sort((a, b) => a - b);
      let fed = 0;
      for (const size of sizes) if (fed < need.length && size >= need[fed]) fed++;
      return fed;
    },
    how: "Sort both. Give each cookie, smallest first, to the least demanding child still waiting if it is big enough.",
    cost: "Time O(n log n), space O(n)",
  },

  // ------------------------------------------------------------ Matrix
  {
    n: 54, t: "Spiral Matrix", d: "M", p: ["Matrix Traversal"], tags: ["Matrix", "Array"],
    fn: "spiralOrder", args: { matrix: "int[][]" }, ret: "int[]", lists: true,
    about: "Return all elements of <code>matrix</code> in spiral order: clockwise from the top-left corner, moving inwards.",
    c: ["1 ≤ rows, columns ≤ 100"],
    s: [S([1, 2, 3, 6, 9, 8, 7, 4, 5], [[1, 2, 3], [4, 5, 6], [7, 8, 9]]), S([1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7], [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])],
    h: (r) => [[[[7]]], [[[1, 2, 3]]], [[[1], [2], [3]]], [[[1, 2], [3, 4], [5, 6]]], [r.grid(100, 99, -100, 100)]],
    check: (g) => {
      if (!rectangular(g)) return "all rows must have the same non-zero length";
    },
    solve(matrix) {
      const out = [];
      let top = 0, left = 0, bottom = matrix.length - 1, right = matrix[0].length - 1;
      while (top <= bottom && left <= right) {
        for (let j = left; j <= right; j++) out.push(matrix[top][j]);
        top++;
        for (let i = top; i <= bottom; i++) out.push(matrix[i][right]);
        right--;
        if (top <= bottom) for (let j = right; j >= left; j--) out.push(matrix[bottom][j]);
        bottom--;
        if (left <= right) for (let i = bottom; i >= top; i--) out.push(matrix[i][left]);
        left++;
      }
      return out;
    },
    how: "Keep four borders. Walk one side, move that border inwards, and check that rows or columns remain before the return sides.",
    cost: "Time O(m · n), space O(1) besides the output",
  },
  {
    n: 48, t: "Rotate Image", d: "M", p: ["Matrix Traversal"], tags: ["Matrix", "Array"],
    fn: "rotate", args: { matrix: "int[][]" }, ret: "void", inplace: true,
    about: "Rotate the square <code>matrix</code> by 90 degrees clockwise, in place. Do not create another matrix.",
    c: ["1 ≤ n ≤ 100", "matrix is n x n"],
    s: [S([[7, 4, 1], [8, 5, 2], [9, 6, 3]], [[1, 2, 3], [4, 5, 6], [7, 8, 9]]), S([[3, 1], [4, 2]], [[1, 2], [3, 4]])],
    h: (r) => [[[[1]]], [r.grid(4, 4, 0, 99)], [r.grid(100, 100, -1000, 1000)], [r.grid(99, 99, -1000, 1000)]],
    check: (g) => {
      if (g.some((row) => row.length !== g.length)) return "the matrix must be square";
    },
    solve(matrix) {
      const n = matrix.length;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) [matrix[i][j], matrix[j][i]] = [matrix[j][i], matrix[i][j]];
      }
      for (const row of matrix) row.reverse();
    },
    how: "Transpose the matrix, then reverse every row.",
    cost: "Time O(n²), space O(1)",
  },
  {
    n: 73, t: "Set Matrix Zeroes", d: "M", p: ["Matrix Traversal"], tags: ["Matrix", "Array"],
    fn: "setZeroes", args: { matrix: "int[][]" }, ret: "void", inplace: true,
    about: "For every element of <code>matrix</code> that is <code>0</code>, set its whole row and column to <code>0</code>. Work in place. Zeros that you write must not trigger further rows or columns.",
    c: ["1 ≤ rows, columns ≤ 200"],
    s: [S([[1, 0, 1], [0, 0, 0], [1, 0, 1]], [[1, 1, 1], [1, 0, 1], [1, 1, 1]]), S([[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]], [[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]])],
    h: (r) => [[[[0]]], [[[1]]], [[[1, 0]]], [[[1, 2], [0, 3]]], [r.grid(200, 200, 0, 300)]],
    check: (g) => {
      if (!rectangular(g)) return "all rows must have the same non-zero length";
    },
    solve(matrix) {
      const rows = new Set(), cols = new Set();
      matrix.forEach((row, i) => row.forEach((x, j) => {
        if (x === 0) {
          rows.add(i);
          cols.add(j);
        }
      }));
      matrix.forEach((row, i) => row.forEach((_, j) => {
        if (rows.has(i) || cols.has(j)) row[j] = 0;
      }));
    },
    how: "First record which rows and columns contain a zero, then clear them. Using the first row and column as markers brings the extra space down to O(1).",
    cost: "Time O(m · n), space O(m + n)",
  },
].map(problem);
