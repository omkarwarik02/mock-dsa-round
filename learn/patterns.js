// One lesson per pattern for the Learn pages. "example" is a question from the bank; test.js runs
// the Java and Python code against its testcases. The JavaScript code is the question's own solution.

module.exports = {
  "Hashing": {
    idea: "A hash map or set answers \"have I seen this?\" in O(1) on average. You trade memory for speed: one pass with a lookup replaces a second loop.",
    signals: ["You search for a partner, duplicate or count of each element", "Order does not matter", "The simple solution compares all pairs"],
    steps: ["Decide what the key is: a value, a remainder, sorted letters, and so on", "Decide what to store: an index, a count, or only that it exists", "Look up first, then insert, so that an element never matches itself"],
    cost: "Time O(n) on average, space O(n)",
    traps: ["Inserting before the lookup", "In Java, comparing Integer objects with == instead of equals", "Using an array as a map key in Java: arrays compare by identity"],
    example: "two-sum",
    java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>(); // value -> index
        for (int i = 0; i < nums.length; i++) {
            Integer j = seen.get(target - nums[i]);
            if (j != null) return new int[] {j, i};
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}`,
    python: `class Solution:
    def twoSum(self, nums, target):
        seen = {}  # value -> index
        for i, x in enumerate(nums):
            if target - x in seen:
                return [seen[target - x], i]
            seen[x] = i
        return []`,
  },
  "Two Pointers": {
    idea: "Two indices move through the data, and each move rules out many pairs at once. They either start at both ends and meet, or run in the same direction as reader and writer.",
    signals: ["The array is sorted, or sorting it does no harm", "You look for a pair or triplet with a condition", "You must change an array in place with O(1) extra space"],
    steps: ["Place the pointers: both ends, or both at the start", "Decide which pointer moves in which case", "Explain why the skipped pairs cannot be the answer", "Stop when the pointers meet"],
    cost: "Time O(n), or O(n log n) with sorting. Space O(1)",
    traps: ["Using it on unsorted data when the move depends on order", "Forgetting to skip equal values when duplicates are not allowed"],
    example: "two-sum-ii-input-array-is-sorted",
    java: `class Solution {
    public int[] twoSum(int[] numbers, int target) {
        int l = 0, r = numbers.length - 1;
        while (l < r) {
            int sum = numbers[l] + numbers[r];
            if (sum == target) return new int[] {l + 1, r + 1};
            if (sum < target) l++; // the left value is too small for every partner
            else r--;              // the right value is too large for every partner
        }
        return new int[0];
    }
}`,
    python: `class Solution:
    def twoSum(self, numbers, target):
        l, r = 0, len(numbers) - 1
        while l < r:
            total = numbers[l] + numbers[r]
            if total == target:
                return [l + 1, r + 1]
            if total < target:
                l += 1  # the left value is too small for every partner
            else:
                r -= 1  # the right value is too large for every partner
        return []`,
  },
  "Sliding Window": {
    idea: "Keep one contiguous block and update it instead of recomputing it. The right edge adds an element, the left edge removes elements when a rule is broken.",
    signals: ["\"Longest\", \"shortest\" or \"number of\" together with substring or subarray", "A fixed length k", "Adding elements changes the condition in one direction only"],
    steps: ["Choose the state of the window: sum, counts, or last positions", "Add the element at the right edge", "While the window is invalid, or while it can still shrink, move the left edge", "Update the answer at the moment the window is valid"],
    cost: "Time O(n), because each edge only moves forward. Space O(1) to O(alphabet)",
    traps: ["Negative numbers: the sum no longer grows with the window, so use prefix sums", "Updating the answer before the window is valid again"],
    example: "longest-substring-without-repeating-characters",
    java: `class Solution {
    public int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int best = 0, left = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            // Jump past the previous c, but never move backwards.
            if (last.containsKey(c)) left = Math.max(left, last.get(c) + 1);
            last.put(c, right);
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
    python: `class Solution:
    def lengthOfLongestSubstring(self, s):
        last = {}
        best = left = 0
        for right, c in enumerate(s):
            if c in last:
                left = max(left, last[c] + 1)  # never move backwards
            last[c] = right
            best = max(best, right - left + 1)
        return best`,
  },
  "Prefix Sum": {
    idea: "The sum of a block is the difference of two running totals. With a map of earlier totals, you can find matching blocks in one pass, even with negative numbers.",
    signals: ["Sum of a subarray equals, or is divisible by, some number", "Many range-sum queries on fixed data", "A balance such as \"equal number of 0 and 1\""],
    steps: ["Keep a running total", "Write the condition as: earlier total = current total minus k", "Store counts of earlier totals, or the first index for \"longest\"", "Start with total 0 already stored"],
    cost: "Time O(n), space O(n)",
    traps: ["Forgetting the empty prefix (total 0)", "Negative remainders in Java and JavaScript: use ((x % k) + k) % k", "Overflow with large sums: use long in Java"],
    example: "subarray-sum-equals-k",
    java: `class Solution {
    public int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>(); // earlier total -> how often
        count.put(0, 1);
        int sum = 0, answer = 0;
        for (int x : nums) {
            sum += x;
            answer += count.getOrDefault(sum - k, 0);
            count.merge(sum, 1, Integer::sum);
        }
        return answer;
    }
}`,
    python: `class Solution:
    def subarraySum(self, nums, k):
        count = {0: 1}  # earlier total -> how often
        total = answer = 0
        for x in nums:
            total += x
            answer += count.get(total - k, 0)
            count[total] = count.get(total, 0) + 1
        return answer`,
  },
  "Kadane's Algorithm": {
    idea: "At each element there are only two options: extend the best block that ends just before it, or start a new block here. The largest value seen is the answer.",
    signals: ["Best sum or product of a contiguous block", "Values can be negative", "Best single buy and sell can be seen as price changes"],
    steps: ["Define \"best block ending here\"", "Extend or restart, whichever is better", "Update the overall best after each element"],
    cost: "Time O(n), space O(1)",
    traps: ["Starting the best value at 0: this fails when all numbers are negative", "Products: keep the minimum too, because a negative number swaps both"],
    example: "maximum-subarray",
    java: `class Solution {
    public int maxSubArray(int[] nums) {
        int here = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            here = Math.max(nums[i], here + nums[i]); // restart or extend
            best = Math.max(best, here);
        }
        return best;
    }
}`,
    python: `class Solution:
    def maxSubArray(self, nums):
        here = best = nums[0]
        for x in nums[1:]:
            here = max(x, here + x)  # restart or extend
            best = max(best, here)
        return best`,
  },
  "Sorting": {
    idea: "Order makes many questions easy: equal values become neighbours, and one pass is often enough afterwards. Merge sort is the version most often asked for, because it always takes O(n log n).",
    signals: ["The order of the input does not matter for the answer", "You compare or group neighbours", "O(n log n) is fast enough for the limits"],
    steps: ["Ask what to sort by: value, start, end, or a custom rule", "Sort", "Solve the rest in one pass or with two pointers"],
    cost: "Time O(n log n). Space O(n) for merge sort, O(log n) for quicksort",
    traps: ["JavaScript sorts numbers as text without a comparator", "a - b in a Java comparator can overflow: use Integer.compare", "Sorting loses the original indices"],
    example: "sort-an-array",
    java: `class Solution {
    public int[] sortArray(int[] nums) {
        sort(nums, new int[nums.length], 0, nums.length - 1);
        return nums;
    }

    private void sort(int[] a, int[] copy, int l, int r) {
        if (l >= r) return;
        int mid = (l + r) / 2;
        sort(a, copy, l, mid);
        sort(a, copy, mid + 1, r);
        for (int i = l; i <= r; i++) copy[i] = a[i];
        int i = l, j = mid + 1;
        for (int k = l; k <= r; k++) {
            if (j > r || (i <= mid && copy[i] <= copy[j])) a[k] = copy[i++];
            else a[k] = copy[j++];
        }
    }
}`,
    python: `class Solution:
    def sortArray(self, nums):
        if len(nums) < 2:
            return nums
        mid = len(nums) // 2
        a, b = self.sortArray(nums[:mid]), self.sortArray(nums[mid:])
        out, i, j = [], 0, 0
        while i < len(a) and j < len(b):
            if a[i] <= b[j]:
                out.append(a[i])
                i += 1
            else:
                out.append(b[j])
                j += 1
        return out + a[i:] + b[j:]`,
  },
  "Binary Search": {
    idea: "If a yes-or-no question changes its answer only once along a range, you can find that point by halving. The range may be an array or the possible answers themselves.",
    signals: ["Sorted input, or O(log n) is asked for", "\"Smallest value that is enough\" or \"largest value that still fits\"", "Testing one candidate is easy"],
    steps: ["Write the question as: first position where ok(x) is true", "Choose borders that surely contain the answer", "If ok(mid), keep mid and go left; otherwise continue after mid", "Stop when both borders are equal"],
    cost: "Time O(log n) tests, space O(1)",
    traps: ["Endless loop: with l = mid, round mid up", "(l + r) can overflow in Java: use l + (r - l) / 2", "Mixing closed and half-open borders"],
    example: "search-insert-position",
    java: `class Solution {
    public int searchInsert(int[] nums, int target) {
        int l = 0, r = nums.length; // the answer can be one past the end
        while (l < r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] >= target) r = mid; // mid may be the answer
            else l = mid + 1;
        }
        return l;
    }
}`,
    python: `class Solution:
    def searchInsert(self, nums, target):
        l, r = 0, len(nums)  # the answer can be one past the end
        while l < r:
            mid = (l + r) // 2
            if nums[mid] >= target:
                r = mid  # mid may be the answer
            else:
                l = mid + 1
        return l`,
  },
  "Stack": {
    idea: "A stack returns the most recent open item first. Use it when something new closes or changes the latest thing that is still unfinished.",
    signals: ["Brackets or nesting", "Undo, or removing neighbours repeatedly", "Evaluating an expression"],
    steps: ["Push items that are still open", "When a closing item arrives, compare it with the top", "At the end, check what is left over"],
    cost: "Time O(n), space O(n)",
    traps: ["Popping from an empty stack", "Forgetting to check that the stack is empty at the end", "In Java, prefer ArrayDeque to the old Stack class"],
    example: "valid-parentheses",
    java: `class Solution {
    public boolean isValid(String s) {
        Deque<Character> expected = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') expected.push(')');
            else if (c == '[') expected.push(']');
            else if (c == '{') expected.push('}');
            else if (expected.isEmpty() || expected.pop() != c) return false;
        }
        return expected.isEmpty();
    }
}`,
    python: `class Solution:
    def isValid(self, s):
        pair = {")": "(", "]": "[", "}": "{"}
        stack = []
        for c in s:
            if c not in pair:
                stack.append(c)
            elif not stack or stack.pop() != pair[c]:
                return False
        return not stack`,
  },
  "Monotonic Stack": {
    idea: "Keep a stack whose values only fall, or only rise. A new element pops everything it beats, and at that moment the popped elements have found their answer.",
    signals: ["Next or previous greater or smaller element", "How far can a bar reach before a lower one comes", "Maximum of a moving window (with a deque)"],
    steps: ["Store indices, not values", "Next greater: keep falling values. Next smaller: keep rising values", "While the new element beats the top, pop and record the answer", "Push the new index"],
    cost: "Time O(n), because each index is pushed and popped at most once. Space O(n)",
    traps: ["Thinking that the inner loop makes it O(n²)", "Strict or non-strict comparison with equal values", "Elements left at the end have no answer"],
    example: "daily-temperatures",
    java: `class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        int[] answer = new int[temperatures.length];
        Deque<Integer> waiting = new ArrayDeque<>(); // indices, temperatures falling
        for (int i = 0; i < temperatures.length; i++) {
            while (!waiting.isEmpty() && temperatures[waiting.peek()] < temperatures[i]) {
                int day = waiting.pop();
                answer[day] = i - day;
            }
            waiting.push(i);
        }
        return answer;
    }
}`,
    python: `class Solution:
    def dailyTemperatures(self, temperatures):
        answer = [0] * len(temperatures)
        waiting = []  # indices, temperatures falling
        for i, t in enumerate(temperatures):
            while waiting and temperatures[waiting[-1]] < t:
                day = waiting.pop()
                answer[day] = i - day
            waiting.append(i)
        return answer`,
  },
  "Linked List": {
    idea: "You change links instead of moving values. Most questions are built from four moves: walk, relink, reverse, and join.",
    signals: ["Input is a ListNode", "Reverse, merge, split or reorder with O(1) extra space"],
    steps: ["Draw three nodes and their arrows", "Save the next node before you overwrite a link", "Use a dummy node if the head can change", "Check the empty list and a single node"],
    cost: "Time O(n), space O(1)",
    traps: ["Losing the rest of the list by changing next too early", "Leaving an old link in place, which creates a cycle", "Returning the old head"],
    example: "reverse-linked-list",
    java: `class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode previous = null;
        while (head != null) {
            ListNode next = head.next; // save before overwriting
            head.next = previous;
            previous = head;
            head = next;
        }
        return previous;
    }
}`,
    python: `class Solution:
    def reverseList(self, head):
        previous = None
        while head:
            following = head.next  # save before overwriting
            head.next = previous
            previous = head
            head = following
        return previous`,
  },
  "Fast & Slow Pointers": {
    idea: "Two pointers move at different speeds. In a cycle the fast one catches the slow one, and without a cycle the slow one is in the middle when the fast one reaches the end.",
    signals: ["Detect a cycle with O(1) space", "Middle of a list", "A process that maps each value to a next value"],
    steps: ["Start both at the head", "Move slow one step and fast two steps", "Same node means cycle; end reached means no cycle", "To find the start of the cycle, put one pointer back at the head and move both one step at a time"],
    cost: "Time O(n), space O(1)",
    traps: ["Not checking fast.next before moving two steps", "Comparing values instead of nodes"],
    example: "linked-list-cycle",
    java: `class Solution {
    public boolean hasCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true; // same node, not same value
        }
        return false;
    }
}`,
    python: `class Solution:
    def hasCycle(self, head):
        slow = fast = head
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next
            if slow is fast:  # same node, not same value
                return True
        return False`,
  },
  "Intervals": {
    idea: "Sort the ranges. After that, each range only has to be compared with the previous one. Two ranges overlap when each starts before the other ends.",
    signals: ["Meetings, bookings or ranges [start, end]", "Merge, insert, or count overlaps"],
    steps: ["Merging: sort by start", "Keeping as many as possible: sort by end", "Counting rooms: sort starts and ends separately, or use a heap of end times", "Ask whether touching ranges overlap"],
    cost: "Time O(n log n) for sorting, space O(n)",
    traps: ["Setting the end to the new end instead of the maximum of both", "Using < instead of <= for touching ranges"],
    example: "merge-intervals",
    java: `class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> merged = new ArrayList<>();
        for (int[] current : intervals) {
            int[] last = merged.isEmpty() ? null : merged.get(merged.size() - 1);
            if (last != null && current[0] <= last[1]) last[1] = Math.max(last[1], current[1]);
            else merged.add(current);
        }
        return merged.toArray(new int[0][]);
    }
}`,
    python: `class Solution:
    def merge(self, intervals):
        merged = []
        for start, end in sorted(intervals):
            if merged and start <= merged[-1][1]:
                merged[-1][1] = max(merged[-1][1], end)
            else:
                merged.append([start, end])
        return merged`,
  },
  "Greedy": {
    idea: "Take the best choice at each step and never undo it. This is only correct if a local choice can never block a better overall solution, so you need a reason.",
    signals: ["Maximum or minimum with a simple rule", "A sorted order makes the next choice obvious", "One number, such as the farthest reach, describes everything important"],
    steps: ["Guess a rule", "Search for a small counterexample", "Explain why swapping in the greedy choice never makes a solution worse", "If you find a counterexample, use DP"],
    cost: "Usually O(n), or O(n log n) with sorting",
    traps: ["Coin change with [1, 3, 4] and amount 6: taking the largest coin first is wrong", "Giving no argument in the interview"],
    example: "jump-game",
    java: `class Solution {
    public boolean canJump(int[] nums) {
        int farthest = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > farthest) return false; // this index cannot be reached
            farthest = Math.max(farthest, i + nums[i]);
        }
        return true;
    }
}`,
    python: `class Solution:
    def canJump(self, nums):
        farthest = 0
        for i, jump in enumerate(nums):
            if i > farthest:
                return False  # this index cannot be reached
            farthest = max(farthest, i + jump)
        return True`,
  },
  "Matrix Traversal": {
    idea: "A matrix question is mostly careful index work. Neighbours are four small steps, and unusual walking orders are easier with named borders.",
    signals: ["Input is a grid", "Spiral, diagonal, rotate, or neighbours"],
    steps: ["Name the sizes: rows m, columns n", "Store the four directions in a list", "Check the borders before reading a cell", "For in-place changes, first mark and then write"],
    cost: "Time O(m · n), space O(1) to O(m · n)",
    traps: ["Mixing up rows and columns", "Spiral: a single remaining row or column is visited twice without an extra check", "Changing cells that you still need to read"],
    example: "spiral-matrix",
    java: `class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {
        List<Integer> out = new ArrayList<>();
        int top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
        while (top <= bottom && left <= right) {
            for (int j = left; j <= right; j++) out.add(matrix[top][j]);
            top++;
            for (int i = top; i <= bottom; i++) out.add(matrix[i][right]);
            right--;
            if (top <= bottom) {
                for (int j = right; j >= left; j--) out.add(matrix[bottom][j]);
                bottom--;
            }
            if (left <= right) {
                for (int i = bottom; i >= top; i--) out.add(matrix[i][left]);
                left++;
            }
        }
        return out;
    }
}`,
    python: `class Solution:
    def spiralOrder(self, matrix):
        out = []
        top, bottom, left, right = 0, len(matrix) - 1, 0, len(matrix[0]) - 1
        while top <= bottom and left <= right:
            for j in range(left, right + 1):
                out.append(matrix[top][j])
            top += 1
            for i in range(top, bottom + 1):
                out.append(matrix[i][right])
            right -= 1
            if top <= bottom:
                for j in range(right, left - 1, -1):
                    out.append(matrix[bottom][j])
                bottom -= 1
            if left <= right:
                for i in range(bottom, top - 1, -1):
                    out.append(matrix[i][left])
                left += 1
        return out`,
  },
  "String Handling": {
    idea: "A string is an array of characters, so the array patterns apply. The special points are that strings cannot be changed in Java, Python and JavaScript, and that there are many edge cases.",
    signals: ["Prefixes, words, parsing, or comparing letters", "A small alphabet, so 26 counters are enough"],
    steps: ["Ask about spaces, upper and lower case, and the empty string", "Collect output in a StringBuilder or list and join once at the end", "Use count arrays for lowercase letters"],
    cost: "Usually O(total characters)",
    traps: ["Building a string with += in a loop copies it each time: O(n²)", "In Java, comparing strings with == instead of equals", "Forgetting that substring and slicing cost O(length)"],
    example: "longest-common-prefix",
    java: `class Solution {
    public String longestCommonPrefix(String[] strs) {
        String prefix = strs[0];
        for (String s : strs) {
            while (!s.startsWith(prefix)) prefix = prefix.substring(0, prefix.length() - 1);
        }
        return prefix;
    }
}`,
    python: `class Solution:
    def longestCommonPrefix(self, strs):
        prefix = strs[0]
        for s in strs:
            while not s.startswith(prefix):
                prefix = prefix[:-1]
        return prefix`,
  },
  "Math": {
    idea: "A formula or a property of numbers replaces a long simulation. Digits, divisibility and primes cover most fresher questions.",
    signals: ["Digits, divisors, primes or powers", "n is so large that a loop over n is too slow"],
    steps: ["Digits: x % 10 reads the last one and x / 10 removes it", "Divisors: test only up to the square root", "All primes up to n: use a sieve", "Large powers: square and halve"],
    cost: "O(log n) for digits and powers, O(√n) for one prime test, O(n log log n) for a sieve",
    traps: ["Integer overflow: use long in Java", "Zero, one and negative numbers", "Comparing doubles with =="],
    example: "count-primes",
    java: `class Solution {
    public int countPrimes(int n) {
        boolean[] crossed = new boolean[Math.max(n, 2)];
        int count = 0;
        for (int p = 2; p < n; p++) {
            if (crossed[p]) continue;
            count++;
            // Smaller multiples were crossed out by smaller primes.
            for (long m = (long) p * p; m < n; m += p) crossed[(int) m] = true;
        }
        return count;
    }
}`,
    python: `class Solution:
    def countPrimes(self, n):
        crossed = [False] * max(n, 2)
        count = 0
        for p in range(2, n):
            if crossed[p]:
                continue
            count += 1
            # Smaller multiples were crossed out by smaller primes.
            for m in range(p * p, n, p):
                crossed[m] = True
        return count`,
  },
  "Bit Manipulation": {
    idea: "Integers are rows of bits, and a few operators work on all of them at once. XOR is the most useful one: equal numbers cancel, and x ^ 0 is x.",
    signals: ["Everything appears twice except one", "Powers of two or counting bits", "O(1) space where a set would be the normal choice"],
    steps: ["Last bit: x & 1", "Remove the lowest set bit: x & (x - 1)", "Read bit i: (x >> i) & 1", "Cancel pairs: XOR everything"],
    cost: "Time O(1) per operation, space O(1)",
    traps: ["Operator order: write (x & 1) == 0 with brackets", "Negative numbers: use >>> in Java and JavaScript", "Python integers have no fixed size, so mask with 0xFFFFFFFF"],
    example: "single-number",
    java: `class Solution {
    public int singleNumber(int[] nums) {
        int result = 0;
        for (int x : nums) result ^= x; // pairs cancel
        return result;
    }
}`,
    python: `class Solution:
    def singleNumber(self, nums):
        result = 0
        for x in nums:
            result ^= x  # pairs cancel
        return result`,
  },
  "Tree DFS": {
    idea: "Trust the recursion: assume that both subtrees already give the correct answer, and only write what one node does with them.",
    signals: ["Depth, paths, comparing trees, or a value built from both children", "Information flows from the children up or from the root down"],
    steps: ["Decide what a call returns for one subtree", "Write the case for an empty node", "Call left and right", "Combine both results, and update a global best if necessary"],
    cost: "Time O(n), space O(height): O(log n) if balanced, O(n) for a chain",
    traps: ["Treating a node with one child as a leaf", "Recomputing depths at every node: O(n²)", "Returning the global answer instead of the value the parent needs"],
    example: "maximum-depth-of-binary-tree",
    java: `class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;
        return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}`,
    python: `class Solution:
    def maxDepth(self, root):
        if not root:
            return 0
        return 1 + max(self.maxDepth(root.left), self.maxDepth(root.right))`,
  },
  "Tree BFS": {
    idea: "A queue visits nodes in order of distance from the root. Handling exactly the nodes that are in the queue at the start of a round gives one level.",
    signals: ["\"Level by level\", \"each row\", or \"rightmost node\"", "Nearest leaf or smallest depth"],
    steps: ["Put the root in a queue if it exists", "Save the queue size: that is the current level", "Take out that many nodes and add their children", "Process the level"],
    cost: "Time O(n), space O(width), at most O(n)",
    traps: ["Reading the queue size inside the loop while it changes", "Forgetting the empty tree", "In Python, list.pop(0) is O(n): use deque"],
    example: "binary-tree-level-order-traversal",
    java: `class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> levels = new ArrayList<>();
        Queue<TreeNode> queue = new ArrayDeque<>();
        if (root != null) queue.add(root);
        while (!queue.isEmpty()) {
            List<Integer> level = new ArrayList<>();
            for (int left = queue.size(); left > 0; left--) {
                TreeNode node = queue.poll();
                level.add(node.val);
                if (node.left != null) queue.add(node.left);
                if (node.right != null) queue.add(node.right);
            }
            levels.add(level);
        }
        return levels;
    }
}`,
    python: `from collections import deque

class Solution:
    def levelOrder(self, root):
        levels = []
        queue = deque([root] if root else [])
        while queue:
            level = []
            for _ in range(len(queue)):
                node = queue.popleft()
                level.append(node.val)
                if node.left:
                    queue.append(node.left)
                if node.right:
                    queue.append(node.right)
            levels.append(level)
        return levels`,
  },
  "Binary Search Tree": {
    idea: "Everything on the left is smaller and everything on the right is larger. So one comparison rules out a whole subtree, and the inorder traversal is sorted.",
    signals: ["Input is called a BST", "k-th smallest, search, insert, or validate"],
    steps: ["Searching: walk down one side", "Order questions: use the inorder traversal", "Validating: pass the allowed range down"],
    cost: "Time O(height): O(log n) if balanced, O(n) for a chain",
    traps: ["Comparing a node only with its direct children", "Using int limits as the first range in Java: use long or null", "Saying O(log n) without mentioning balance"],
    example: "validate-binary-search-tree",
    java: `class Solution {
    public boolean isValidBST(TreeNode root) {
        return inRange(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    private boolean inRange(TreeNode node, long low, long high) {
        if (node == null) return true;
        if (node.val <= low || node.val >= high) return false;
        return inRange(node.left, low, node.val) && inRange(node.right, node.val, high);
    }
}`,
    python: `class Solution:
    def isValidBST(self, root, low=float("-inf"), high=float("inf")):
        if not root:
            return True
        if not low < root.val < high:
            return False
        return (self.isValidBST(root.left, low, root.val)
                and self.isValidBST(root.right, root.val, high))`,
  },
  "Heap / Top K": {
    idea: "A heap gives you the smallest or largest item in O(1) and updates in O(log n). For the k largest values, keep a min-heap of size k: its top is the weakest one that still belongs.",
    signals: ["\"Top k\", \"k-th largest\", \"k closest\"", "You need the minimum or maximum again and again while data changes", "Merging several sorted lists"],
    steps: ["k largest: min-heap. k smallest: max-heap", "Push each item", "Remove the top when the size is greater than k", "Median: one heap for each half"],
    cost: "Time O(n log k), space O(k)",
    traps: ["Choosing the wrong heap direction", "Python only has a min-heap: store negative values for a max-heap", "JavaScript has no built-in heap, so a sorted array is used in its solutions here"],
    example: "kth-largest-element-in-an-array",
    java: `class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> largest = new PriorityQueue<>(); // smallest on top
        for (int x : nums) {
            largest.add(x);
            if (largest.size() > k) largest.poll();
        }
        return largest.peek();
    }
}`,
    python: `import heapq

class Solution:
    def findKthLargest(self, nums, k):
        largest = []  # smallest on top
        for x in nums:
            heapq.heappush(largest, x)
            if len(largest) > k:
                heapq.heappop(largest)
        return largest[0]`,
  },
  "Backtracking": {
    idea: "Build a solution one choice at a time, go deeper, and undo the choice afterwards. Cut off a branch as soon as it cannot work.",
    signals: ["\"All\" combinations, permutations, subsets or arrangements", "Small limits, such as n up to 20", "Placing items under rules"],
    steps: ["Define the state: the path so far and where to continue", "Save a copy when the path is complete", "For each choice: choose, recurse, undo", "With duplicates: sort, and skip equal values at the same depth"],
    cost: "Number of results times the cost to copy one: O(n · 2ⁿ) for subsets, O(n · n!) for permutations",
    traps: ["Saving the path itself instead of a copy", "Forgetting to undo", "Restarting at 0 creates the same combination in several orders"],
    example: "subsets",
    java: `class Solution {
    private final List<List<Integer>> out = new ArrayList<>();

    public List<List<Integer>> subsets(int[] nums) {
        extend(nums, 0, new ArrayList<>());
        return out;
    }

    private void extend(int[] nums, int start, List<Integer> path) {
        out.add(new ArrayList<>(path)); // save a copy
        for (int i = start; i < nums.length; i++) {
            path.add(nums[i]);               // choose
            extend(nums, i + 1, path);       // go deeper
            path.remove(path.size() - 1);    // undo
        }
    }
}`,
    python: `class Solution:
    def subsets(self, nums):
        out, path = [], []

        def extend(start):
            out.append(path[:])  # save a copy
            for i in range(start, len(nums)):
                path.append(nums[i])  # choose
                extend(i + 1)         # go deeper
                path.pop()            # undo

        extend(0)
        return out`,
  },
  "1-D DP": {
    idea: "The same smaller question appears many times, so solve it once and store the result. Here one number, such as an index or amount, describes the smaller question.",
    signals: ["Number of ways, minimum cost or maximum value", "A choice now limits later choices", "Plain recursion repeats the same calls"],
    steps: ["Say in one sentence what dp[i] means", "Write how dp[i] follows from smaller entries", "Set the base cases", "Choose an order in which the smaller entries are ready", "Keep only the last values if that is all you need"],
    cost: "Number of states times the work per state",
    traps: ["Starting to code before dp[i] has a clear meaning", "Wrong base case: dp[0] is often 0 for a minimum and 1 for a count", "Adding 1 to Integer.MAX_VALUE in Java"],
    example: "coin-change",
    java: `class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] fewest = new int[amount + 1]; // fewest[a]: coins needed for amount a
        Arrays.fill(fewest, amount + 1);    // larger than any real answer
        fewest[0] = 0;
        for (int a = 1; a <= amount; a++) {
            for (int coin : coins) {
                if (coin <= a) fewest[a] = Math.min(fewest[a], fewest[a - coin] + 1);
            }
        }
        return fewest[amount] > amount ? -1 : fewest[amount];
    }
}`,
    python: `class Solution:
    def coinChange(self, coins, amount):
        fewest = [0] + [amount + 1] * amount  # fewest[a]: coins needed for amount a
        for a in range(1, amount + 1):
            for coin in coins:
                if coin <= a:
                    fewest[a] = min(fewest[a], fewest[a - coin] + 1)
        return fewest[amount] if fewest[amount] <= amount else -1`,
  },
  "2-D DP & Knapsack": {
    idea: "Two numbers describe the smaller question: positions in two strings, a cell in a grid, or an item and the remaining capacity. Fill the table so that the needed neighbours are ready.",
    signals: ["Two strings are compared", "Paths in a grid", "Take or leave items with a limit"],
    steps: ["Say what dp[i][j] means", "Two strings: look at the last letters, equal or different", "Knapsack: leave item i, or take it and reduce the capacity", "Add a row and a column for the empty case", "Reduce it to one row at the end, if asked"],
    cost: "Time O(m · n). Space O(m · n), often O(n) with one row",
    traps: ["Index shift: dp[i][j] belongs to letters i - 1 and j - 1", "0/1 knapsack in one row: go downwards, or items are used twice", "Counting combinations: coins outside, amounts inside"],
    example: "longest-common-subsequence",
    java: `class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        int m = text1.length(), n = text2.length();
        int[][] dp = new int[m + 1][n + 1]; // dp[i][j]: first i and first j letters
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (text1.charAt(i - 1) == text2.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1] + 1;
                else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
        return dp[m][n];
    }
}`,
    python: `class Solution:
    def longestCommonSubsequence(self, text1, text2):
        m, n = len(text1), len(text2)
        dp = [[0] * (n + 1) for _ in range(m + 1)]  # first i and first j letters
        for i in range(1, m + 1):
            for j in range(1, n + 1):
                if text1[i - 1] == text2[j - 1]:
                    dp[i][j] = dp[i - 1][j - 1] + 1
                else:
                    dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
        return dp[m][n]`,
  },
  "Graph BFS / DFS": {
    idea: "Visit everything that can be reached, and mark each node so it is handled only once. DFS goes deep and is short to write. BFS goes in rings and finds the fewest steps.",
    signals: ["Connected areas, reachability, or islands", "Something spreads step by step: BFS", "Grid cells count as nodes with four neighbours"],
    steps: ["Build neighbour lists, or use the grid directly", "Mark a node when you discover it, not later", "Start a new search for each unvisited part", "Several sources: put all of them in the queue first"],
    cost: "Time O(V + E), or O(m · n) for a grid. Space O(V)",
    traps: ["Marking when leaving the queue: nodes are added many times", "Deep recursion can overflow the stack on large grids", "Forgetting parts that are not connected"],
    example: "number-of-islands",
    java: `class Solution {
    public int numIslands(char[][] grid) {
        int count = 0;
        for (int i = 0; i < grid.length; i++) {
            for (int j = 0; j < grid[0].length; j++) {
                if (grid[i][j] == '1') {
                    count++;
                    sink(grid, i, j);
                }
            }
        }
        return count;
    }

    private void sink(char[][] grid, int i, int j) {
        if (i < 0 || j < 0 || i >= grid.length || j >= grid[0].length || grid[i][j] != '1') return;
        grid[i][j] = '0'; // mark as visited
        sink(grid, i + 1, j);
        sink(grid, i - 1, j);
        sink(grid, i, j + 1);
        sink(grid, i, j - 1);
    }
}`,
    python: `class Solution:
    def numIslands(self, grid):
        rows, cols = len(grid), len(grid[0])
        count = 0
        for i in range(rows):
            for j in range(cols):
                if grid[i][j] != "1":
                    continue
                count += 1
                grid[i][j] = "0"  # mark when discovered
                stack = [(i, j)]
                while stack:
                    a, b = stack.pop()
                    for x, y in (a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1):
                        if 0 <= x < rows and 0 <= y < cols and grid[x][y] == "1":
                            grid[x][y] = "0"
                            stack.append((x, y))
        return count`,
  },
  "Topological Sort": {
    idea: "Put tasks in an order that respects all \"before\" rules. Repeatedly take a task without open requirements. If you get stuck, the rules contain a cycle.",
    signals: ["Prerequisites, dependencies or build order", "\"Is an order possible?\" in a directed graph"],
    steps: ["Count the open requirements of each node", "Put all nodes with count 0 in a queue", "Take a node and lower the count of its followers", "All nodes taken: there is an order. Otherwise there is a cycle"],
    cost: "Time O(V + E), space O(V + E)",
    traps: ["Edge direction: [a, b] means b comes before a in Course Schedule", "Forgetting nodes without any edges"],
    example: "course-schedule",
    java: `class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> unlocks = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) unlocks.add(new ArrayList<>());
        int[] open = new int[numCourses]; // requirements not yet met
        for (int[] p : prerequisites) {
            unlocks.get(p[1]).add(p[0]);
            open[p[0]]++;
        }
        Queue<Integer> ready = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) if (open[i] == 0) ready.add(i);
        int taken = 0;
        while (!ready.isEmpty()) {
            int course = ready.poll();
            taken++;
            for (int next : unlocks.get(course)) if (--open[next] == 0) ready.add(next);
        }
        return taken == numCourses;
    }
}`,
    python: `from collections import deque

class Solution:
    def canFinish(self, numCourses, prerequisites):
        unlocks = [[] for _ in range(numCourses)]
        open_count = [0] * numCourses  # requirements not yet met
        for course, before in prerequisites:
            unlocks[before].append(course)
            open_count[course] += 1
        ready = deque(i for i in range(numCourses) if open_count[i] == 0)
        taken = 0
        while ready:
            course = ready.popleft()
            taken += 1
            for following in unlocks[course]:
                open_count[following] -= 1
                if open_count[following] == 0:
                    ready.append(following)
        return taken == numCourses`,
  },
  "Shortest Path": {
    idea: "The type of edge cost decides the algorithm. Equal costs: BFS. Positive costs: Dijkstra, which always settles the closest open node. Negative costs or a limit on edges: Bellman-Ford.",
    signals: ["Cheapest, fastest or fewest steps between nodes", "Weighted edges", "\"With at most k stops\""],
    steps: ["Check the weights and choose the algorithm", "Dijkstra: put (0, start) in a min-heap", "Skip entries that are already settled", "Relax: if a route through this node is shorter, push it"],
    cost: "BFS O(V + E), Dijkstra O(E log V), Bellman-Ford O(V · E)",
    traps: ["Dijkstra with negative weights gives wrong results", "Bellman-Ford with a stop limit: use the values of the previous round", "Forgetting nodes that cannot be reached"],
    example: "network-delay-time",
    java: `class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        List<List<int[]>> links = new ArrayList<>();
        for (int i = 0; i <= n; i++) links.add(new ArrayList<>());
        for (int[] t : times) links.get(t[0]).add(new int[] {t[1], t[2]});
        boolean[] settled = new boolean[n + 1];
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        heap.add(new int[] {0, k}); // {time, node}
        int reached = 0;
        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            if (settled[top[1]]) continue;
            settled[top[1]] = true;
            if (++reached == n) return top[0]; // the last node to be reached
            for (int[] link : links.get(top[1])) {
                if (!settled[link[0]]) heap.add(new int[] {top[0] + link[1], link[0]});
            }
        }
        return -1;
    }
}`,
    python: `import heapq

class Solution:
    def networkDelayTime(self, times, n, k):
        links = [[] for _ in range(n + 1)]
        for a, b, w in times:
            links[a].append((b, w))
        settled = set()
        heap = [(0, k)]  # (time, node)
        while heap:
            time, node = heapq.heappop(heap)
            if node in settled:
                continue
            settled.add(node)
            if len(settled) == n:
                return time  # the last node to be reached
            for other, w in links[node]:
                if other not in settled:
                    heapq.heappush(heap, (time + w, other))
        return -1`,
  },
  "Union Find": {
    idea: "Each group has one representative. find returns it, and union joins two groups. With two small optimisations, both take almost constant time.",
    signals: ["Edges arrive one by one and you ask who is connected", "Count groups, or find the edge that closes a cycle", "Minimum spanning tree with sorted edges"],
    steps: ["At the start each node is its own parent", "find: follow the parents and shorten the path", "union: join the two representatives", "Equal representatives before joining: this edge closes a cycle"],
    cost: "Time almost O(1) per operation, written O(α(n)). Space O(n)",
    traps: ["Joining the nodes instead of their representatives", "Leaving out path compression: chains make it O(n)", "It cannot remove edges"],
    example: "redundant-connection",
    java: `class Solution {
    public int[] findRedundantConnection(int[][] edges) {
        int[] parent = new int[edges.length + 1];
        for (int i = 0; i < parent.length; i++) parent[i] = i;
        for (int[] e : edges) {
            int a = find(parent, e[0]), b = find(parent, e[1]);
            if (a == b) return e; // already connected: this edge closes a cycle
            parent[a] = b;
        }
        return new int[0];
    }

    private int find(int[] parent, int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]]; // shorten the path
            x = parent[x];
        }
        return x;
    }
}`,
    python: `class Solution:
    def findRedundantConnection(self, edges):
        parent = list(range(len(edges) + 1))

        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]  # shorten the path
                x = parent[x]
            return x

        for a, b in edges:
            ra, rb = find(a), find(b)
            if ra == rb:
                return [a, b]  # already connected: this edge closes a cycle
            parent[ra] = rb
        return []`,
  },
  "Design": {
    idea: "You build a class whose operations must meet given costs. Usually two simple structures are combined, so that each one covers the weakness of the other.",
    signals: ["\"Design\" or \"implement\" a class", "Operations must be O(1) or O(log n)"],
    steps: ["List the operations and the cost that each one needs", "Choose a structure for the hardest operation", "Add a second one for what is missing, such as a map for lookup", "Keep both in step in every method"],
    cost: "LRU Cache: O(1) per operation, space O(capacity)",
    traps: ["Updating only one of the two structures", "LRU: get also counts as use", "Forgetting to update the value of an existing key"],
    example: "lru-cache",
    java: `class LRUCache {
    private static class Node {
        int key, value;
        Node before, after;
    }

    private final int capacity;
    private final Map<Integer, Node> nodes = new HashMap<>();
    private final Node oldest = new Node(), newest = new Node(); // border nodes

    public LRUCache(int capacity) {
        this.capacity = capacity;
        oldest.after = newest;
        newest.before = oldest;
    }

    public int get(int key) {
        Node node = nodes.get(key);
        if (node == null) return -1;
        remove(node);
        addNewest(node);
        return node.value;
    }

    public void put(int key, int value) {
        Node node = nodes.get(key);
        if (node != null) remove(node);
        else if (nodes.size() == capacity) {
            nodes.remove(oldest.after.key);
            remove(oldest.after);
        }
        if (node == null) node = new Node();
        node.key = key;
        node.value = value;
        nodes.put(key, node);
        addNewest(node);
    }

    private void remove(Node node) {
        node.before.after = node.after;
        node.after.before = node.before;
    }

    private void addNewest(Node node) {
        node.before = newest.before;
        node.after = newest;
        node.before.after = node;
        newest.before = node;
    }
}`,
    python: `class Node:
    def __init__(self, key=0, value=0):
        self.key, self.value = key, value
        self.before = self.after = None

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.nodes = {}
        self.oldest, self.newest = Node(), Node()  # border nodes
        self.oldest.after = self.newest
        self.newest.before = self.oldest

    def _remove(self, node):
        node.before.after = node.after
        node.after.before = node.before

    def _add_newest(self, node):
        node.before, node.after = self.newest.before, self.newest
        node.before.after = node
        self.newest.before = node

    def get(self, key):
        if key not in self.nodes:
            return -1
        node = self.nodes[key]
        self._remove(node)
        self._add_newest(node)
        return node.value

    def put(self, key, value):
        if key in self.nodes:
            self._remove(self.nodes[key])
        elif len(self.nodes) == self.capacity:
            first = self.oldest.after
            self._remove(first)
            del self.nodes[first.key]
        self.nodes[key] = Node(key, value)
        self._add_newest(self.nodes[key])`,
  },
};
