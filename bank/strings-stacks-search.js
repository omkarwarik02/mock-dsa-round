// Strings, math, bits, stacks, monotonic stacks, binary search.
const { S, problem, ascending, rectangular } = require("./util");

const sortedOnly = (a) => {
  if (!ascending(a)) return "nums must be sorted";
};
// A sorted array of distinct numbers, rotated by k.
const rotated = (n, k) => Array.from({ length: n }, (_, i) => ((i + k) % n) * 3);
const isRotated = (a) => new Set(a).size === a.length && a.filter((x, i) => x > a[(i + 1) % a.length]).length <= 1;

module.exports = [
  // ------------------------------------------------------------ Strings
  {
    n: 344, t: "Reverse String", d: "E", p: ["String Handling", "Two Pointers"], tags: ["String"],
    fn: "reverseString", args: { s: "char[]" }, ret: "void", inplace: true,
    about: "Reverse the array of characters <code>s</code> in place. Do not return anything.",
    c: ["1 ≤ s.length ≤ 10⁵"],
    s: [S([..."olleh"], [..."hello"]), S([..."hannaH"], [..."Hannah"])],
    h: (r) => [[["a"]], [[..."ab"]], [[...r.str(100000)]]],
    solve(s) {
      for (let i = 0, j = s.length - 1; i < j; i++, j--) [s[i], s[j]] = [s[j], s[i]];
    },
    how: "Swap the first and last characters and move both pointers inwards.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 14, t: "Longest Common Prefix", d: "E", p: ["String Handling"], tags: ["String"],
    fn: "longestCommonPrefix", args: { strs: "string[]" }, ret: "string",
    about: "Return the longest prefix shared by all strings in <code>strs</code>, or <code>\"\"</code> if there is none.",
    c: ["1 ≤ strs.length ≤ 200", "0 ≤ strs[i].length ≤ 200"],
    s: [S("fl", ["flower", "flow", "flight"]), S("", ["dog", "racecar", "car"])],
    h: () => [[["a"]], [["", "b"]], [["ab", "a"]], [["same", "same"]], [Array.from({ length: 200 }, (_, i) => "x".repeat(150) + i)]],
    solve(strs) {
      let prefix = strs[0];
      for (const s of strs) while (!s.startsWith(prefix)) prefix = prefix.slice(0, -1);
      return prefix;
    },
    how: "Start with the first string as the prefix and shorten it until every string begins with it.",
    cost: "Time O(total characters), space O(1)",
  },
  {
    n: 151, t: "Reverse Words in a String", d: "M", p: ["String Handling"], tags: ["String"],
    fn: "reverseWords", args: { s: "string" }, ret: "string",
    about: "Return the words of <code>s</code> in reverse order, separated by single spaces. The input may have extra spaces at the ends or between words; the result must not.",
    c: ["1 ≤ s.length ≤ 10⁴", "s contains at least one word"],
    s: [S("blue is sky the", "the sky is blue"), S("world hello", "  hello world  "), S("example good a", "a good   example")],
    h: (r) => [["one"], [" a "], ["a  b   c"], [Array.from({ length: 1500 }, () => r.str(r.int(1, 5))).join("  ")]],
    solve: (s) => s.trim().split(/ +/).reverse().join(" "),
    how: "Split on spaces, drop the empty parts, reverse and join. Without library calls: scan from the right and collect words.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 28, t: "Find the Index of the First Occurrence in a String", d: "E", p: ["String Handling"], tags: ["String"],
    fn: "strStr", args: { haystack: "string", needle: "string" }, ret: "int",
    about: "Return the index where <code>needle</code> first occurs in <code>haystack</code>, or <code>-1</code> if it does not occur.",
    c: ["1 ≤ haystack.length, needle.length ≤ 10⁴"],
    s: [S(0, "sadbutsad", "sad"), S(-1, "leetcode", "leeto")],
    h: () => [["a", "a"], ["hello", "ll"], ["a", "aa"], ["mississippi", "issip"], ["a".repeat(9999) + "b", "a".repeat(20) + "b"]],
    check: (a, b) => {
      if (!a || !b) return "strings must not be empty";
    },
    solve(haystack, needle) {
      for (let i = 0; i + needle.length <= haystack.length; i++) {
        let j = 0;
        while (j < needle.length && haystack[i + j] === needle[j]) j++;
        if (j === needle.length) return i;
      }
      return -1;
    },
    how: "Try each start position and compare characters. KMP improves the worst case to O(n + m).",
    cost: "Time O(n · m), space O(1)",
  },
  {
    n: 8, t: "String to Integer (atoi)", d: "M", p: ["String Handling"], tags: ["String"],
    fn: "myAtoi", args: { s: "string" }, ret: "int",
    about: "Convert <code>s</code> to an integer. Skip leading spaces, read an optional <code>+</code> or <code>-</code>, then read digits until the first other character. No digits means <code>0</code>. Limit the result to the 32-bit range from <code>-2147483648</code> to <code>2147483647</code>.",
    c: ["0 ≤ s.length ≤ 200"],
    s: [S(42, "42"), S(-42, "   -42"), S(1337, "1337c0d3"), S(0, "words and 987")],
    h: () => [[""], ["+-12"], ["-91283472332"], ["91283472332"], ["  +0 123"], ["-"], ["2147483648"], ["-2147483648"], ["00000-42a1"], ["3.14"]],
    solve(s) {
      let i = 0, sign = 1, value = 0;
      while (s[i] === " ") i++;
      if (s[i] === "+" || s[i] === "-") sign = s[i++] === "-" ? -1 : 1;
      while (s[i] >= "0" && s[i] <= "9") value = value * 10 + Number(s[i++]);
      if (value === 0) return 0;
      return Math.max(-2147483648, Math.min(2147483647, sign * value));
    },
    how: "Handle the phases in order: spaces, sign, digits, limits. In languages with 32-bit integers, check for overflow before multiplying by 10.",
    cost: "Time O(n), space O(1)",
  },

  // ------------------------------------------------------------ Math
  {
    n: 412, t: "Fizz Buzz", d: "E", p: ["Math"], tags: ["Math"],
    fn: "fizzBuzz", args: { n: "int" }, ret: "string[]",
    about: "Return a list of strings for the numbers <code>1</code> to <code>n</code>: <code>\"FizzBuzz\"</code> for multiples of both 3 and 5, <code>\"Fizz\"</code> for multiples of 3, <code>\"Buzz\"</code> for multiples of 5, and the number itself otherwise.",
    c: ["1 ≤ n ≤ 10⁴"],
    s: [S(["1", "2", "Fizz"], 3), S(["1", "2", "Fizz", "4", "Buzz"], 5)],
    h: () => [[1], [15], [30], [10000]],
    check: (n) => {
      if (n < 1 || n > 10000) return "n must be between 1 and 10000";
    },
    solve(n) {
      const out = [];
      for (let i = 1; i <= n; i++) out.push((i % 3 ? "" : "Fizz") + (i % 5 ? "" : "Buzz") || String(i));
      return out;
    },
    how: "Check divisibility by 15 first, or build the word from both parts.",
    cost: "Time O(n), space O(1) besides the output",
  },
  {
    n: 9, t: "Palindrome Number", d: "E", p: ["Math"], tags: ["Math"],
    fn: "isPalindrome", args: { x: "int" }, ret: "bool",
    about: "Return <code>true</code> if the integer <code>x</code> reads the same forwards and backwards. Negative numbers are not palindromes. Try to solve it without converting to a string.",
    c: ["-2³¹ < x < 2³¹"],
    s: [S(true, 121), S(false, -121), S(false, 10)],
    h: () => [[0], [7], [1221], [123], [1000021], [2147447412], [2147483647]],
    solve(x) {
      if (x < 0) return false;
      let rest = x, reversed = 0;
      while (rest > 0) {
        reversed = reversed * 10 + (rest % 10);
        rest = Math.floor(rest / 10);
      }
      return reversed === x;
    },
    how: "Build the reversed number digit by digit and compare. Reversing only half of the digits avoids overflow.",
    cost: "Time O(log x), space O(1)",
  },
  {
    n: 7, t: "Reverse Integer", d: "M", p: ["Math"], tags: ["Math"],
    fn: "reverse", args: { x: "int" }, ret: "int",
    about: "Return <code>x</code> with its digits reversed, keeping the sign. If the result lies outside the signed 32-bit range, return <code>0</code>.",
    c: ["-2³¹ < x < 2³¹"],
    s: [S(321, 123), S(-321, -123), S(21, 120)],
    h: () => [[0], [1534236469], [-2147483647], [1463847412], [-10], [900000]],
    solve(x) {
      let rest = Math.abs(x), out = 0;
      while (rest > 0) {
        out = out * 10 + (rest % 10);
        rest = Math.floor(rest / 10);
      }
      if (out > 2147483647) return 0;
      return x < 0 ? -out : out;
    },
    how: "Pop the last digit and push it onto the result. Check the 32-bit limit before each push in languages that overflow.",
    cost: "Time O(log x), space O(1)",
  },
  {
    n: 13, t: "Roman to Integer", d: "E", p: ["Math", "Hashing"], tags: ["String", "Math"],
    fn: "romanToInt", args: { s: "string" }, ret: "int",
    about: "Convert the Roman numeral <code>s</code> to an integer. Symbols: I=1, V=5, X=10, L=50, C=100, D=500, M=1000. A smaller symbol before a larger one is subtracted, as in IV = 4.",
    c: ["1 ≤ s.length ≤ 15", "s is a valid numeral from 1 to 3999"],
    s: [S(3, "III"), S(58, "LVIII"), S(1994, "MCMXCIV")],
    h: () => [["I"], ["IV"], ["CDXLIV"], ["MMMCMXCIX"], ["DCXXI"]],
    check: (s) => {
      if (!/^[IVXLCDM]+$/.test(s)) return "use only the symbols I V X L C D M";
    },
    solve(s) {
      const value = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
      let total = 0;
      for (let i = 0; i < s.length; i++) total += value[s[i]] < (value[s[i + 1]] || 0) ? -value[s[i]] : value[s[i]];
      return total;
    },
    how: "Add each symbol's value, but subtract it when the next symbol is larger.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 66, t: "Plus One", d: "E", p: ["Math"], tags: ["Array", "Math"],
    fn: "plusOne", args: { digits: "int[]" }, ret: "int[]",
    about: "<code>digits</code> holds the digits of a non-negative integer, most significant first. Add one and return the resulting digits.",
    c: ["1 ≤ digits.length ≤ 100", "No leading zeros, except for 0 itself"],
    s: [S([1, 2, 4], [1, 2, 3]), S([1, 0], [9])],
    h: () => [[[0]], [[1, 9]], [[9, 9, 9]], [[8, 9, 0]], [new Array(100).fill(9)]],
    check: (a) => {
      if (a.some((x) => x < 0 || x > 9)) return "digits must be between 0 and 9";
    },
    solve(digits) {
      const out = [...digits];
      for (let i = out.length - 1; i >= 0; i--) {
        if (out[i] < 9) {
          out[i]++;
          return out;
        }
        out[i] = 0;
      }
      return [1, ...out];
    },
    how: "Go from the right: a 9 becomes 0 and carries on; any other digit is increased and ends the work. All nines need an extra leading 1.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 204, t: "Count Primes", d: "M", p: ["Math"], tags: ["Math", "Array"],
    fn: "countPrimes", args: { n: "int" }, ret: "int",
    about: "Return how many prime numbers are strictly smaller than <code>n</code>.",
    c: ["0 ≤ n ≤ 2 · 10⁶"],
    s: [S(4, 10), S(0, 0), S(0, 1)],
    h: () => [[2], [3], [100], [499979], [2000000]],
    check: (n) => {
      if (n < 0 || n > 2000000) return "n must be between 0 and 2000000";
    },
    solve(n) {
      const composite = new Uint8Array(Math.max(n, 2));
      let count = 0;
      for (let i = 2; i < n; i++) {
        if (composite[i]) continue;
        count++;
        for (let j = i * i; j < n; j += i) composite[j] = 1;
      }
      return count;
    },
    how: "Sieve of Eratosthenes: for each prime, cross out its multiples starting at its square.",
    cost: "Time O(n log log n), space O(n)",
  },

  // ------------------------------------------------------------ Bits
  {
    n: 136, t: "Single Number", d: "E", p: ["Bit Manipulation"], tags: ["Array", "Bit Manipulation"],
    fn: "singleNumber", args: { nums: "int[]" }, ret: "int",
    about: "Every element of <code>nums</code> appears exactly twice, except for one that appears once. Return that one. Use <code>O(n)</code> time and constant extra space.",
    c: ["1 ≤ nums.length ≤ 3 · 10⁴", "Every element appears twice except one"],
    s: [S(1, [2, 2, 1]), S(4, [4, 1, 2, 1, 2])],
    h: (r) => {
      const a = r.distinct(15000);
      return [[[7]], [[-1, 3, 3]], [r.shuffle([...a, ...a.slice(1)])]];
    },
    check: (a) => {
      const m = new Map();
      for (const x of a) m.set(x, (m.get(x) || 0) + 1);
      const c = [...m.values()];
      if (c.filter((x) => x === 1).length !== 1 || c.some((x) => x > 2)) return "all elements but one must appear exactly twice";
    },
    solve: (nums) => nums.reduce((a, b) => a ^ b, 0),
    how: "XOR everything. Equal numbers cancel to 0, so only the single one remains.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 268, t: "Missing Number", d: "E", p: ["Bit Manipulation", "Math", "Hashing"], tags: ["Array", "Bit Manipulation", "Math"],
    fn: "missingNumber", args: { nums: "int[]" }, ret: "int",
    about: "<code>nums</code> contains <code>n</code> different numbers from the range <code>0..n</code>. Return the one number of that range that is missing.",
    c: ["1 ≤ n ≤ 10⁴", "All numbers are different"],
    s: [S(2, [3, 0, 1]), S(2, [0, 1]), S(8, [9, 6, 4, 2, 3, 5, 7, 0, 1])],
    h: (r) => [[[0]], [[1]], [r.distinct(10000)], [r.distinct(10000).map((x) => (x === 5000 ? 0 : x))]],
    check: (a) => {
      if (new Set(a).size !== a.length || a.some((x) => x < 0 || x > a.length)) return "nums must hold different numbers from 0 to n";
    },
    solve: (nums) => (nums.length * (nums.length + 1)) / 2 - nums.reduce((a, b) => a + b, 0),
    how: "Subtract the actual sum from n(n+1)/2. XOR of all indices and values also works and cannot overflow.",
    cost: "Time O(n), space O(1)",
  },
  {
    n: 191, t: "Number of 1 Bits", d: "E", p: ["Bit Manipulation"], tags: ["Bit Manipulation"],
    fn: "hammingWeight", args: { n: "int" }, ret: "int",
    about: "Return how many bits are set to <code>1</code> in the binary form of the positive integer <code>n</code>.",
    c: ["1 ≤ n ≤ 2³¹ - 1"],
    s: [S(3, 11), S(1, 128), S(30, 2147483645)],
    h: () => [[1], [2147483647], [1073741824], [123456789]],
    check: (n) => {
      if (n < 1) return "n must be positive";
    },
    solve(n) {
      let count = 0;
      while (n) {
        n &= n - 1;
        count++;
      }
      return count;
    },
    how: "n & (n - 1) clears the lowest set bit. Count how often that is possible.",
    cost: "Time O(number of set bits), space O(1)",
  },
  {
    n: 231, t: "Power of Two", d: "E", p: ["Bit Manipulation", "Math"], tags: ["Bit Manipulation", "Math"],
    fn: "isPowerOfTwo", args: { n: "int" }, ret: "bool",
    about: "Return <code>true</code> if <code>n</code> equals 2 raised to some non-negative integer power.",
    c: ["-2³¹ < n < 2³¹"],
    s: [S(true, 1), S(true, 16), S(false, 3)],
    h: () => [[0], [-16], [1073741824], [1073741825], [2147483647]],
    solve: (n) => n > 0 && (n & (n - 1)) === 0,
    how: "A power of two has exactly one set bit, so n & (n - 1) is 0. Exclude 0 and negative numbers.",
    cost: "Time O(1), space O(1)",
  },
  {
    n: 338, t: "Counting Bits", d: "E", p: ["Bit Manipulation", "1-D DP"], tags: ["Bit Manipulation", "Dynamic Programming"],
    fn: "countBits", args: { n: "int" }, ret: "int[]",
    about: "Return an array of length <code>n + 1</code> whose element <code>i</code> is the number of <code>1</code> bits in the binary form of <code>i</code>. Aim for <code>O(n)</code>.",
    c: ["0 ≤ n ≤ 10⁵"],
    s: [S([0, 1, 1], 2), S([0, 1, 1, 2, 1, 2], 5)],
    h: () => [[0], [1], [16], [100000]],
    check: (n) => {
      if (n < 0 || n > 100000) return "n must be between 0 and 100000";
    },
    solve(n) {
      const out = [0];
      for (let i = 1; i <= n; i++) out.push(out[i >> 1] + (i & 1));
      return out;
    },
    how: "i has the same bits as i >> 1, plus its last bit.",
    cost: "Time O(n), space O(1) besides the output",
  },

  // ------------------------------------------------------------ Stack
  {
    n: 20, t: "Valid Parentheses", d: "E", p: ["Stack"], tags: ["String", "Stack"],
    fn: "isValid", args: { s: "string" }, ret: "bool",
    about: "<code>s</code> contains only the brackets <code>()[]{}</code>. Return <code>true</code> if every opening bracket is closed by the same type and in the correct order.",
    c: ["1 ≤ s.length ≤ 10⁴"],
    s: [S(true, "()"), S(true, "()[]{}"), S(false, "(]"), S(true, "([])")],
    h: () => [["("], ["]"], ["([)]"], ["((("], ["{[]}"], ["(".repeat(5000) + ")".repeat(5000)], ["(".repeat(5000) + ")".repeat(4999)]],
    solve(s) {
      const open = { ")": "(", "]": "[", "}": "{" }, stack = [];
      for (const c of s) {
        if (!open[c]) stack.push(c);
        else if (stack.pop() !== open[c]) return false;
      }
      return stack.length === 0;
    },
    how: "Push opening brackets. Each closing bracket must match the top of the stack, and the stack must be empty at the end.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 150, t: "Evaluate Reverse Polish Notation", d: "M", p: ["Stack"], tags: ["Array", "Stack", "Math"],
    fn: "evalRPN", args: { tokens: "string[]" }, ret: "int",
    about: "Evaluate the expression <code>tokens</code>, written in Reverse Polish notation with the operators <code>+ - * /</code>. Division drops the fraction (rounds towards zero). The expression is valid and never divides by zero.",
    c: ["1 ≤ tokens.length ≤ 10⁴", "All intermediate values fit in 32 bits"],
    s: [S(9, ["2", "1", "+", "3", "*"]), S(6, ["4", "13", "5", "/", "+"]), S(22, ["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"])],
    h: () => [[["18"]], [["7", "-3", "/"]], [["3", "4", "-"]], [["1", ...new Array(4999).fill(["1", "+"]).flat()]]],
    check: (t) => {
      let depth = 0;
      for (const x of t) {
        if (/^-?\d{1,9}$/.test(x)) depth++;
        else if (/^[-+*/]$/.test(x) && depth > 1) depth--;
        else return "the expression is not valid";
      }
      if (depth !== 1) return "the expression is not valid";
    },
    solve(tokens) {
      const stack = [];
      const apply = {
        "+": (a, b) => a + b,
        "-": (a, b) => a - b,
        "*": (a, b) => a * b,
        "/": (a, b) => Math.trunc(a / b) + 0,
      };
      for (const t of tokens) {
        if (!apply[t]) stack.push(Number(t));
        else {
          const b = stack.pop(), a = stack.pop();
          stack.push(apply[t](a, b));
        }
      }
      return stack[0];
    },
    how: "Push numbers. An operator pops two values, and the second one popped is the left operand.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 1047, t: "Remove All Adjacent Duplicates In String", d: "E", p: ["Stack"], tags: ["String", "Stack"],
    fn: "removeDuplicates", args: { s: "string" }, ret: "string",
    about: "Repeatedly remove two equal neighbouring letters from <code>s</code> until no such pair is left. Return the final string.",
    c: ["1 ≤ s.length ≤ 10⁵", "Lowercase English letters"],
    s: [S("ca", "abbaca"), S("ay", "azxxzy")],
    h: (r) => [["a"], ["aa"], ["aaa"], ["abccba"], [r.str(100000, "ab")]],
    solve(s) {
      const stack = [];
      for (const c of s) {
        if (stack[stack.length - 1] === c) stack.pop();
        else stack.push(c);
      }
      return stack.join("");
    },
    how: "Use a stack: an equal letter on top removes the pair, otherwise push the letter.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 394, t: "Decode String", d: "M", p: ["Stack"], tags: ["String", "Stack"],
    fn: "decodeString", args: { s: "string" }, ret: "string",
    about: "In <code>s</code>, the form <code>k[text]</code> means that <code>text</code> is repeated <code>k</code> times. Forms can be nested. Return the decoded string.",
    c: ["1 ≤ s.length ≤ 30", "The input is valid", "The result has at most 10⁵ characters"],
    s: [S("aaabcbc", "3[a]2[bc]"), S("accaccacc", "3[a2[c]]"), S("abcabccdcdcdef", "2[abc]3[cd]ef")],
    h: () => [["abc"], ["10[a]"], ["2[2[2[x]]]"], ["a3[b]c"], ["100[leetcode]"]],
    check: (s) => {
      let depth = 0, size = 1;
      for (const c of s) {
        if (c === "[") depth++;
        if (c === "]") depth--;
        if (depth < 0) return "brackets do not match";
      }
      for (const n of s.match(/\d+/g) || []) size *= Number(n);
      if (depth || !/^(?:[a-z\]]|\d+\[)+$/.test(s)) return "use lowercase letters and the form k[text]";
      if (size * s.length > 100000) return "the result would be too long";
    },
    solve(s) {
      const stack = [];
      let text = "", count = 0;
      for (const c of s) {
        if (c >= "0" && c <= "9") count = count * 10 + Number(c);
        else if (c === "[") {
          stack.push([text, count]);
          text = "";
          count = 0;
        } else if (c === "]") {
          const [before, times] = stack.pop();
          text = before + text.repeat(times);
        } else text += c;
      }
      return text;
    },
    how: "At '[' save the text so far and the count. At ']' repeat the inner text and attach it to the saved text.",
    cost: "Time O(length of the result), space O(length of the result)",
  },

  // ------------------------------------------------------------ Monotonic stack
  {
    n: 496, t: "Next Greater Element I", d: "E", p: ["Monotonic Stack", "Stack"], tags: ["Array", "Stack", "Hash Table"],
    fn: "nextGreaterElement", args: { nums1: "int[]", nums2: "int[]" }, ret: "int[]",
    about: "All values are distinct, and every value of <code>nums1</code> also appears in <code>nums2</code>. For each value of <code>nums1</code>, return the first larger value to its right in <code>nums2</code>, or <code>-1</code>.",
    c: ["1 ≤ nums1.length ≤ nums2.length ≤ 5 · 10⁴", "All values in each array are distinct"],
    s: [S([-1, 3, -1], [4, 1, 2], [1, 3, 4, 2]), S([3, -1], [2, 4], [1, 2, 3, 4])],
    h: (r) => {
      const down = Array.from({ length: 50000 }, (_, i) => 50000 - i);
      return [[[1], [1]], [[3, 1], [3, 1, 2]], [r.distinct(50000), r.distinct(50000)], [down, down]];
    },
    check: (a, b) => {
      const all = new Set(b);
      if (all.size !== b.length || a.some((x) => !all.has(x))) return "values must be distinct and nums1 must be part of nums2";
    },
    solve(nums1, nums2) {
      const next = new Map(), stack = [];
      for (const x of nums2) {
        while (stack.length && stack[stack.length - 1] < x) next.set(stack.pop(), x);
        stack.push(x);
      }
      return nums1.map((x) => next.get(x) ?? -1);
    },
    how: "Scan nums2 with a decreasing stack. A larger value is the answer for everything it pops. Look the answers up with a map.",
    cost: "Time O(n + m), space O(n)",
  },
  {
    n: 503, t: "Next Greater Element II", d: "M", p: ["Monotonic Stack", "Stack"], tags: ["Array", "Stack"],
    fn: "nextGreaterElements", args: { nums: "int[]" }, ret: "int[]",
    about: "The array <code>nums</code> is circular. For each element, return the first larger value found when moving forward and wrapping around at the end, or <code>-1</code> if there is none.",
    c: ["1 ≤ nums.length ≤ 10⁴"],
    s: [S([2, -1, 2], [1, 2, 1]), S([2, 3, 4, -1, 4], [1, 2, 3, 4, 3])],
    h: (r) => [[[5]], [[3, 3]], [[5, 4, 3, 2, 1]], [r.ints(10000, -100000, 100000)], [Array.from({ length: 10000 }, (_, i) => -i)]],
    solve(nums) {
      const n = nums.length, out = new Array(n).fill(-1), stack = [];
      for (let i = 0; i < 2 * n; i++) {
        while (stack.length && nums[stack[stack.length - 1]] < nums[i % n]) out[stack.pop()] = nums[i % n];
        if (i < n) stack.push(i);
      }
      return out;
    },
    how: "Same decreasing stack as the normal version, but go through the array twice. Push indices only in the first pass.",
    cost: "Time O(n), space O(n)",
  },
  {
    n: 84, t: "Largest Rectangle in Histogram", d: "H", p: ["Monotonic Stack", "Stack"], tags: ["Array", "Stack"],
    fn: "largestRectangleArea", args: { heights: "int[]" }, ret: "int",
    about: "<code>heights</code> describes neighbouring bars of width <code>1</code>. Return the area of the largest rectangle that fits inside the histogram.",
    c: ["1 ≤ heights.length ≤ 10⁵", "0 ≤ heights[i] ≤ 10⁴"],
    s: [S(10, [2, 1, 5, 6, 2, 3]), S(4, [2, 4])],
    h: (r) => [[[0]], [[3]], [[2, 1, 2]], [[4, 4, 4]], [r.ints(100000, 0, 10000)], [Array.from({ length: 100000 }, (_, i) => Math.floor(i / 10))]],
    check: (a) => {
      if (a.some((x) => x < 0)) return "heights must not be negative";
    },
    solve(heights) {
      const stack = [];
      let best = 0;
      for (let i = 0; i <= heights.length; i++) {
        const h = i === heights.length ? -1 : heights[i];
        while (stack.length && heights[stack[stack.length - 1]] > h) {
          const top = heights[stack.pop()];
          const left = stack.length ? stack[stack.length - 1] + 1 : 0;
          best = Math.max(best, top * (i - left));
        }
        stack.push(i);
      }
      return best;
    },
    how: "Keep indices of increasing bars. A lower bar ends the rectangles of the bars it pops: each reaches from just after the new stack top to the current index.",
    cost: "Time O(n), space O(n)",
  },

  // ------------------------------------------------------------ Binary search
  {
    n: 704, t: "Binary Search", d: "E", p: ["Binary Search"], tags: ["Array"],
    fn: "search", args: { nums: "int[]", target: "int" }, ret: "int",
    about: "<code>nums</code> is sorted in ascending order and has distinct values. Return the index of <code>target</code>, or <code>-1</code> if it is missing. Use <code>O(log n)</code> time.",
    c: ["1 ≤ nums.length ≤ 10⁴", "Values are distinct and ascending"],
    s: [S(4, [-1, 0, 3, 5, 9, 12], 9), S(-1, [-1, 0, 3, 5, 9, 12], 2)],
    h: () => [[[5], 5], [[5], -5], [[2, 5], 5], [rotated(10000, 0), 0], [rotated(10000, 0), 29997], [rotated(10000, 0), 20000]],
    check: (a) => {
      if (!ascending(a) || new Set(a).size !== a.length) return "nums must be ascending and distinct";
    },
    solve(nums, target) {
      let l = 0, r = nums.length - 1;
      while (l <= r) {
        const mid = (l + r) >> 1;
        if (nums[mid] === target) return mid;
        if (nums[mid] < target) l = mid + 1;
        else r = mid - 1;
      }
      return -1;
    },
    how: "Compare with the middle element and discard the half that cannot hold the target.",
    cost: "Time O(log n), space O(1)",
  },
  {
    n: 35, t: "Search Insert Position", d: "E", p: ["Binary Search"], tags: ["Array"],
    fn: "searchInsert", args: { nums: "int[]", target: "int" }, ret: "int",
    about: "<code>nums</code> is sorted and has distinct values. Return the index of <code>target</code>, or the index where it would be inserted to keep the array sorted. Use <code>O(log n)</code> time.",
    c: ["1 ≤ nums.length ≤ 10⁴"],
    s: [S(2, [1, 3, 5, 6], 5), S(1, [1, 3, 5, 6], 2), S(4, [1, 3, 5, 6], 7)],
    h: () => [[[1], 0], [[1], 1], [[1], 2], [rotated(10000, 0), 15001], [rotated(10000, 0), 99999]],
    check: sortedOnly,
    solve(nums, target) {
      let l = 0, r = nums.length;
      while (l < r) {
        const mid = (l + r) >> 1;
        if (nums[mid] < target) l = mid + 1;
        else r = mid;
      }
      return l;
    },
    how: "Lower bound: find the first index whose value is at least the target.",
    cost: "Time O(log n), space O(1)",
  },
  {
    n: 34, t: "Find First and Last Position of Element in Sorted Array", d: "M", p: ["Binary Search"], tags: ["Array"],
    fn: "searchRange", args: { nums: "int[]", target: "int" }, ret: "int[]",
    about: "<code>nums</code> is sorted in non-decreasing order. Return the first and last index of <code>target</code>, or <code>[-1, -1]</code> if it is missing. Use <code>O(log n)</code> time.",
    c: ["0 ≤ nums.length ≤ 10⁵"],
    s: [S([3, 4], [5, 7, 7, 8, 8, 10], 8), S([-1, -1], [5, 7, 7, 8, 8, 10], 6), S([-1, -1], [], 0)],
    h: (r) => [[[1], 1], [[2, 2], 2], [[1, 2, 3], 4], [new Array(100000).fill(8), 8], [r.sorted(100000, 0, 50), 25]],
    check: sortedOnly,
    solve(nums, target) {
      const lower = (x) => {
        let l = 0, r = nums.length;
        while (l < r) {
          const mid = (l + r) >> 1;
          if (nums[mid] < x) l = mid + 1;
          else r = mid;
        }
        return l;
      };
      const first = lower(target);
      return nums[first] === target ? [first, lower(target + 1) - 1] : [-1, -1];
    },
    how: "Two lower-bound searches: one for target, one for target + 1. The last position is just before the second.",
    cost: "Time O(log n), space O(1)",
  },
  {
    n: 33, t: "Search in Rotated Sorted Array", d: "M", p: ["Binary Search"], tags: ["Array"],
    fn: "search", args: { nums: "int[]", target: "int" }, ret: "int",
    about: "An ascending array of distinct values was rotated at an unknown position, for example <code>[0,1,2,4,5]</code> into <code>[4,5,0,1,2]</code>. Return the index of <code>target</code> in the rotated array <code>nums</code>, or <code>-1</code>. Use <code>O(log n)</code> time.",
    c: ["1 ≤ nums.length ≤ 5000", "Values are distinct"],
    s: [S(4, [4, 5, 6, 7, 0, 1, 2], 0), S(-1, [4, 5, 6, 7, 0, 1, 2], 3), S(-1, [1], 0)],
    h: () => [[[1], 1], [[3, 1], 1], [[1, 3], 3], [[5, 1, 3], 5], [rotated(5000, 1700), 3], [rotated(5000, 1700), 14997], [rotated(5000, 4999), 7]],
    check: (a) => {
      if (!isRotated(a)) return "nums must be a rotated ascending array of distinct values";
    },
    solve(nums, target) {
      let l = 0, r = nums.length - 1;
      while (l <= r) {
        const mid = (l + r) >> 1;
        if (nums[mid] === target) return mid;
        if (nums[l] <= nums[mid]) {
          if (nums[l] <= target && target < nums[mid]) r = mid - 1;
          else l = mid + 1;
        } else if (nums[mid] < target && target <= nums[r]) l = mid + 1;
        else r = mid - 1;
      }
      return -1;
    },
    how: "One half around the middle is always sorted. Check whether the target lies in that half and continue on the correct side.",
    cost: "Time O(log n), space O(1)",
  },
  {
    n: 153, t: "Find Minimum in Rotated Sorted Array", d: "M", p: ["Binary Search"], tags: ["Array"],
    fn: "findMin", args: { nums: "int[]" }, ret: "int",
    about: "<code>nums</code> is an ascending array of distinct values that may have been rotated. Return its smallest element in <code>O(log n)</code> time.",
    c: ["1 ≤ nums.length ≤ 5000", "Values are distinct"],
    s: [S(1, [3, 4, 5, 1, 2]), S(0, [4, 5, 6, 7, 0, 1, 2]), S(11, [11, 13, 15, 17])],
    h: () => [[[1]], [[2, 1]], [[1, 2]], [rotated(5000, 1234)], [rotated(5000, 4999)]],
    check: (a) => {
      if (!isRotated(a)) return "nums must be a rotated ascending array of distinct values";
    },
    solve(nums) {
      let l = 0, r = nums.length - 1;
      while (l < r) {
        const mid = (l + r) >> 1;
        if (nums[mid] > nums[r]) l = mid + 1;
        else r = mid;
      }
      return nums[l];
    },
    how: "Compare the middle with the right end. If it is larger, the minimum is to its right; otherwise it is at the middle or to its left.",
    cost: "Time O(log n), space O(1)",
  },
  {
    n: 162, t: "Find Peak Element", d: "M", p: ["Binary Search"], tags: ["Array"],
    fn: "findPeakElement", args: { nums: "int[]" }, ret: "int",
    about: "A peak is an element strictly larger than its neighbours; positions outside the array count as minus infinity. Return the index of any peak in <code>O(log n)</code> time.",
    c: ["1 ≤ nums.length ≤ 1000", "nums[i] != nums[i + 1]"],
    s: [S(2, [1, 2, 3, 1]), S(5, [1, 2, 1, 3, 5, 6, 4])],
    h: () => [[[1]], [[2, 1]], [[1, 2]], [[3, 2, 1]], [Array.from({ length: 1000 }, (_, i) => (i < 600 ? i : 1200 - i))]],
    accept: ([a], i) => Number.isInteger(i) && i >= 0 && i < a.length && !(a[i - 1] >= a[i]) && !(a[i + 1] >= a[i]),
    check: (a) => {
      if (a.some((x, i) => x === a[i + 1])) return "neighbouring elements must differ";
    },
    solve(nums) {
      let l = 0, r = nums.length - 1;
      while (l < r) {
        const mid = (l + r) >> 1;
        if (nums[mid] < nums[mid + 1]) l = mid + 1;
        else r = mid;
      }
      return l;
    },
    how: "Walk uphill: if the right neighbour is larger, a peak must exist on the right side; otherwise one exists at the middle or to its left.",
    cost: "Time O(log n), space O(1)",
  },
  {
    n: 875, t: "Koko Eating Bananas", d: "M", p: ["Binary Search"], tags: ["Array"],
    fn: "minEatingSpeed", args: { piles: "int[]", h: "int" }, ret: "int",
    about: "Koko eats <code>k</code> bananas per hour. Each hour she picks one pile and eats from it; if fewer than <code>k</code> are left, she finishes that pile and does nothing else in that hour. Return the smallest <code>k</code> with which all <code>piles</code> are eaten within <code>h</code> hours.",
    c: ["1 ≤ piles.length ≤ 10⁴", "piles.length ≤ h ≤ 10⁹", "1 ≤ piles[i] ≤ 10⁹"],
    s: [S(4, [3, 6, 7, 11], 8), S(30, [30, 11, 23, 4, 20], 5), S(23, [30, 11, 23, 4, 20], 6)],
    h: (r) => [[[1], 1], [[312884470], 968709470], [[1000000000], 2], [r.ints(10000, 1, 1000000000), 1000000]],
    check: (a, h) => {
      if (a.some((x) => x < 1) || h < a.length) return "piles must be positive and h at least the number of piles";
    },
    solve(piles, h) {
      let l = 1, r = Math.max(...piles);
      while (l < r) {
        const k = Math.floor((l + r) / 2);
        const hours = piles.reduce((sum, p) => sum + Math.ceil(p / k), 0);
        if (hours <= h) r = k;
        else l = k + 1;
      }
      return l;
    },
    how: "Binary search on the answer: if speed k is enough, every higher speed is too. Find the lowest speed that is enough.",
    cost: "Time O(n log(max pile)), space O(1)",
  },
  {
    n: 74, t: "Search a 2D Matrix", d: "M", p: ["Binary Search", "Matrix Traversal"], tags: ["Matrix", "Array"],
    fn: "searchMatrix", args: { matrix: "int[][]", target: "int" }, ret: "bool",
    about: "Each row of <code>matrix</code> is sorted, and each row starts with a value larger than the last value of the row above. Return whether <code>target</code> is in the matrix. Use <code>O(log(m · n))</code> time.",
    c: ["1 ≤ rows, columns ≤ 100"],
    s: [S(true, [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3), S(false, [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13)],
    h: () => {
      const big = Array.from({ length: 100 }, (_, i) => Array.from({ length: 100 }, (_, j) => (i * 100 + j) * 2));
      return [[[[1]], 1], [[[1]], 2], [[[1], [3]], 3], [big, 19998], [big, 7777], [big, 0]];
    },
    check: (g) => {
      if (!rectangular(g)) return "all rows must have the same non-zero length";
      if (!ascending(g.flat())) return "the matrix must be sorted row by row";
    },
    solve(matrix, target) {
      const cols = matrix[0].length;
      let l = 0, r = matrix.length * cols - 1;
      while (l <= r) {
        const mid = (l + r) >> 1, x = matrix[Math.floor(mid / cols)][mid % cols];
        if (x === target) return true;
        if (x < target) l = mid + 1;
        else r = mid - 1;
      }
      return false;
    },
    how: "Treat the matrix as one long sorted array: index i is row i / columns, column i % columns.",
    cost: "Time O(log(m · n)), space O(1)",
  },
  {
    n: 69, t: "Sqrt(x)", d: "E", p: ["Binary Search", "Math"], tags: ["Math"],
    fn: "mySqrt", args: { x: "int" }, ret: "int",
    about: "Return the square root of the non-negative integer <code>x</code>, rounded down. Do not use a built-in power or root function.",
    c: ["0 ≤ x ≤ 2³¹ - 1"],
    s: [S(2, 4), S(2, 8)],
    h: () => [[0], [1], [2147395600], [2147395599], [2147483647]],
    check: (x) => {
      if (x < 0) return "x must not be negative";
    },
    solve(x) {
      let l = 0, r = x;
      while (l < r) {
        const mid = Math.ceil((l + r) / 2);
        if (mid * mid <= x) l = mid;
        else r = mid - 1;
      }
      return l;
    },
    how: "Binary search for the largest number whose square is at most x. Use a 64-bit type for the square in Java.",
    cost: "Time O(log x), space O(1)",
  },
].map(problem);
