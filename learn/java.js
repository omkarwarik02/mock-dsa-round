// Java code for the recommended approach, shown in the question guides. Together with the examples in
// patterns.js it covers every question of the "Most asked to freshers" list. test.js checks that
// and runs all of it against the testcases.

module.exports = {
  "minimum-window-substring": `class Solution {
    public String minWindow(String s, String t) {
        int[] need = new int[128]; // letters still needed; negative means too many
        for (char c : t.toCharArray()) need[c]++;
        int missing = t.length(), left = 0, start = 0, best = Integer.MAX_VALUE;
        for (int right = 0; right < s.length(); right++) {
            if (need[s.charAt(right)]-- > 0) missing--;
            while (missing == 0) { // valid: shrink as far as possible
                if (right - left + 1 < best) {
                    best = right - left + 1;
                    start = left;
                }
                if (++need[s.charAt(left++)] > 0) missing++;
            }
        }
        return best == Integer.MAX_VALUE ? "" : s.substring(start, start + best);
    }
}`,

  "valid-anagram": `class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] count = new int[26];
        for (char c : s.toCharArray()) count[c - 'a']++;
        for (char c : t.toCharArray()) {
            if (--count[c - 'a'] < 0) return false; // t has more of this letter
        }
        return true;
    }
}`,

  "longest-consecutive-sequence": `class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> values = new HashSet<>();
        for (int x : nums) values.add(x);
        int best = 0;
        for (int x : values) { // the set, so duplicates are not walked again
            if (values.contains(x - 1)) continue; // not the beginning of a run
            int end = x;
            while (values.contains(end + 1)) end++;
            best = Math.max(best, end - x + 1);
        }
        return best;
    }
}`,

  "valid-palindrome": `class Solution {
    public boolean isPalindrome(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r) {
            char a = s.charAt(l), b = s.charAt(r);
            if (!Character.isLetterOrDigit(a)) l++;
            else if (!Character.isLetterOrDigit(b)) r--;
            else {
                if (Character.toLowerCase(a) != Character.toLowerCase(b)) return false;
                l++;
                r--;
            }
        }
        return true;
    }
}`,

  "3sum": `class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> out = new ArrayList<>();
        for (int i = 0; i < nums.length - 2 && nums[i] <= 0; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue; // same first value
            int l = i + 1, r = nums.length - 1;
            while (l < r) {
                int sum = nums[i] + nums[l] + nums[r];
                if (sum < 0) l++;
                else if (sum > 0) r--;
                else {
                    out.add(Arrays.asList(nums[i], nums[l], nums[r]));
                    l++;
                    r--;
                    while (l < r && nums[l] == nums[l - 1]) l++; // same second value
                }
            }
        }
        return out;
    }
}`,

  "container-with-most-water": `class Solution {
    public int maxArea(int[] height) {
        int l = 0, r = height.length - 1, best = 0;
        while (l < r) {
            best = Math.max(best, (r - l) * Math.min(height[l], height[r]));
            if (height[l] < height[r]) l++; // the shorter line limits the area
            else r--;
        }
        return best;
    }
}`,

  "reverse-string": `class Solution {
    public void reverseString(char[] s) {
        for (int l = 0, r = s.length - 1; l < r; l++, r--) {
            char saved = s[l];
            s[l] = s[r];
            s[r] = saved;
        }
    }
}`,

  "missing-number": `class Solution {
    public int missingNumber(int[] nums) {
        int n = nums.length;
        int missing = n * (n + 1) / 2; // sum of 0 to n
        for (int x : nums) missing -= x;
        return missing;
    }
}`,

  "binary-search": `class Solution {
    public int search(int[] nums, int target) {
        int l = 0, r = nums.length - 1;
        while (l <= r) {
            int mid = l + (r - l) / 2; // cannot overflow
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) l = mid + 1;
            else r = mid - 1;
        }
        return -1;
    }
}`,

  "find-peak-element": `class Solution {
    public int findPeakElement(int[] nums) {
        int l = 0, r = nums.length - 1;
        while (l < r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] < nums[mid + 1]) l = mid + 1; // uphill: a peak is on the right
            else r = mid; // mid may be the peak
        }
        return l;
    }
}`,

  "merge-two-sorted-lists": `class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        ListNode dummy = new ListNode(0), tail = dummy;
        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) {
                tail.next = list1;
                list1 = list1.next;
            } else {
                tail.next = list2;
                list2 = list2.next;
            }
            tail = tail.next;
        }
        tail.next = list1 != null ? list1 : list2; // the rest is already sorted
        return dummy.next;
    }
}`,

  "middle-of-the-linked-list": `class Solution {
    public ListNode middleNode(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }
}`,

  "balanced-binary-tree": `class Solution {
    public boolean isBalanced(TreeNode root) {
        return depth(root) >= 0;
    }

    // Depth of the subtree, or -1 if it is not balanced.
    private int depth(TreeNode node) {
        if (node == null) return 0;
        int left = depth(node.left);
        if (left < 0) return -1;
        int right = depth(node.right);
        if (right < 0 || Math.abs(left - right) > 1) return -1;
        return 1 + Math.max(left, right);
    }
}`,

  "lowest-common-ancestor-of-a-binary-tree": `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;
        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);
        if (left != null && right != null) return root; // one node on each side
        return left != null ? left : right;
    }
}`,

  "kth-smallest-element-in-a-bst": `class Solution {
    public int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> stack = new ArrayDeque<>();
        TreeNode node = root;
        while (true) {
            while (node != null) { // go to the smallest value not yet visited
                stack.push(node);
                node = node.left;
            }
            node = stack.pop();
            if (--k == 0) return node.val;
            node = node.right;
        }
    }
}`,

  "find-median-from-data-stream": `class MedianFinder {
    private final PriorityQueue<Integer> small = new PriorityQueue<>(Collections.reverseOrder()); // largest on top
    private final PriorityQueue<Integer> large = new PriorityQueue<>(); // smallest on top

    public MedianFinder() {
    }

    public void addNum(int num) {
        small.add(num);
        large.add(small.poll()); // keeps every small value at most every large one
        if (large.size() > small.size()) small.add(large.poll());
    }

    public double findMedian() {
        if (small.size() > large.size()) return small.peek();
        return ((double) small.peek() + large.peek()) / 2;
    }
}`,

  "implement-queue-using-stacks": `class MyQueue {
    private final Deque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();

    public MyQueue() {
    }

    public void push(int x) {
        in.push(x);
    }

    public int pop() {
        peek(); // makes sure that the oldest element is on top of out
        return out.pop();
    }

    public int peek() {
        if (out.isEmpty()) {
            while (!in.isEmpty()) out.push(in.pop());
        }
        return out.peek();
    }

    public boolean empty() {
        return in.isEmpty() && out.isEmpty();
    }
}`,

  "implement-stack-using-queues": `class MyStack {
    private final Queue<Integer> queue = new ArrayDeque<>();

    public MyStack() {
    }

    public void push(int x) {
        queue.add(x);
        for (int i = queue.size() - 1; i > 0; i--) queue.add(queue.poll()); // x moves to the front
    }

    public int pop() {
        return queue.poll();
    }

    public int top() {
        return queue.peek();
    }

    public boolean empty() {
        return queue.isEmpty();
    }
}`,

  "implement-trie-prefix-tree": `class Trie {
    private static class Node {
        Node[] next = new Node[26];
        boolean isWord;
    }

    private final Node root = new Node();

    public Trie() {
    }

    public void insert(String word) {
        Node node = root;
        for (char c : word.toCharArray()) {
            if (node.next[c - 'a'] == null) node.next[c - 'a'] = new Node();
            node = node.next[c - 'a'];
        }
        node.isWord = true;
    }

    public boolean search(String word) {
        Node node = find(word);
        return node != null && node.isWord;
    }

    public boolean startsWith(String prefix) {
        return find(prefix) != null;
    }

    private Node find(String text) {
        Node node = root;
        for (char c : text.toCharArray()) {
            node = node.next[c - 'a'];
            if (node == null) return null;
        }
        return node;
    }
}`,

  "permutations-of-a-string": `class Solution {
    private final List<String> out = new ArrayList<>();

    public List<String> stringPermutations(String s) {
        Map<Character, Integer> count = new TreeMap<>();
        for (char c : s.toCharArray()) count.merge(c, 1, Integer::sum);
        extend(count, new StringBuilder(), s.length());
        return out;
    }

    private void extend(Map<Character, Integer> count, StringBuilder path, int length) {
        if (path.length() == length) {
            out.add(path.toString());
            return;
        }
        for (char c : count.keySet()) { // each different letter once per position
            if (count.get(c) == 0) continue;
            count.put(c, count.get(c) - 1);         // choose
            path.append(c);
            extend(count, path, length);            // go deeper
            path.deleteCharAt(path.length() - 1);   // undo
            count.put(c, count.get(c) + 1);
        }
    }
}`,

  "longest-increasing-subsequence": `class Solution {
    public int lengthOfLIS(int[] nums) {
        int[] tails = new int[nums.length]; // tails[i]: smallest end of a subsequence of length i + 1
        int size = 0;
        for (int x : nums) {
            int l = 0, r = size;
            while (l < r) { // first tail that is at least x
                int mid = (l + r) / 2;
                if (tails[mid] >= x) r = mid;
                else l = mid + 1;
            }
            tails[l] = x;
            if (l == size) size++;
        }
        return size;
    }
}`,

  "longest-palindromic-substring": `class Solution {
    public String longestPalindrome(String s) {
        int start = 0, best = 0;
        for (int centre = 0; centre < s.length(); centre++) {
            // The centre is one character, or the gap after it.
            int length = Math.max(grow(s, centre, centre), grow(s, centre, centre + 1));
            if (length > best) {
                best = length;
                start = centre - (length - 1) / 2;
            }
        }
        return s.substring(start, start + best);
    }

    // Length of the longest palindrome around this centre.
    private int grow(String s, int l, int r) {
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {
            l--;
            r++;
        }
        return r - l - 1;
    }
}`,

  "serialize-and-deserialize-binary-tree": `public class Codec {
    public String serialize(TreeNode root) {
        StringBuilder text = new StringBuilder();
        write(root, text);
        return text.toString();
    }

    private void write(TreeNode node, StringBuilder text) {
        if (node == null) {
            text.append("#,"); // marker for a missing child
            return;
        }
        text.append(node.val).append(',');
        write(node.left, text);
        write(node.right, text);
    }

    public TreeNode deserialize(String data) {
        return read(new ArrayDeque<>(Arrays.asList(data.split(","))));
    }

    private TreeNode read(Deque<String> parts) {
        String part = parts.poll();
        if (part.equals("#")) return null;
        TreeNode node = new TreeNode(Integer.parseInt(part));
        node.left = read(parts); // same order as in write
        node.right = read(parts);
        return node;
    }
}`,
};
