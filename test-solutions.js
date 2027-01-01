// Solutions in Python and Java for test.js, chosen to cover every input and output type.

const correct = {
  python: {
    "top-k-frequent-elements": `class Solution:
    def topKFrequent(self, nums: List[int], k: int) -> List[int]:
        print("hi")
        return [x for x, _ in Counter(nums).most_common(k)]
`,
    "number-of-islands": `class Solution:
    def numIslands(self, g):
        def go(i, j):
            if 0 <= i < len(g) and 0 <= j < len(g[0]) and g[i][j] == '1':
                g[i][j] = '0'
                go(i+1,j); go(i-1,j); go(i,j+1); go(i,j-1)
                return 1
            return 0
        return sum(go(i, j) for i in range(len(g)) for j in range(len(g[0])))
`,
    "reverse-linked-list": `class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev = None
        while head:
            head.next, prev, head = prev, head, head.next
        return prev
`,
    "linked-list-cycle": `class Solution:
    def hasCycle(self, head):
        seen = set()
        while head:
            if head in seen: return True
            seen.add(head)
            head = head.next
        return False
`,
    "merge-k-sorted-lists": `class Solution:
    def mergeKLists(self, lists):
        vals = []
        for n in lists:
            while n:
                vals.append(n.val)
                n = n.next
        head = None
        for v in sorted(vals, reverse=True):
            head = ListNode(v, head)
        return head
`,
    "reorder-list": `class Solution:
    def reorderList(self, head):
        a, n = [], head
        while n:
            a.append(n)
            n = n.next
        i, j = 0, len(a) - 1
        while i < j:
            a[i].next = a[j]
            i += 1
            a[j].next = a[i] if i < j else None
            j -= 1
        a[i].next = None
`,
    "invert-binary-tree": `class Solution:
    def invertTree(self, root):
        if root:
            root.left, root.right = self.invertTree(root.right), self.invertTree(root.left)
        return root
`,
    "lowest-common-ancestor-of-a-binary-tree": `class Solution:
    def lowestCommonAncestor(self, root, p, q):
        if not root or root in (p, q): return root
        l, r = self.lowestCommonAncestor(root.left, p, q), self.lowestCommonAncestor(root.right, p, q)
        return root if l and r else l or r
`,
    "serialize-and-deserialize-binary-tree": `class Codec:
    def serialize(self, root):
        return "#" if not root else f"{root.val},{self.serialize(root.left)},{self.serialize(root.right)}"
    def deserialize(self, data):
        it = iter(data.split(","))
        def build():
            x = next(it)
            return None if x == "#" else TreeNode(int(x), build(), build())
        return build()
`,
    "lru-cache": `class LRUCache:
    def __init__(self, capacity: int):
        self.d, self.c = OrderedDict(), capacity
    def get(self, key: int) -> int:
        if key not in self.d: return -1
        self.d.move_to_end(key)
        return self.d[key]
    def put(self, key: int, value: int) -> None:
        self.d[key] = value
        self.d.move_to_end(key)
        if len(self.d) > self.c: self.d.popitem(last=False)
`,
    "find-median-from-data-stream": `class MedianFinder:
    def __init__(self):
        self.a = []
    def addNum(self, num):
        insort(self.a, num)
    def findMedian(self):
        n = len(self.a)
        return (self.a[n // 2] + self.a[(n - 1) // 2]) / 2
`,
    "remove-duplicates-from-sorted-array": `class Solution:
    def removeDuplicates(self, nums):
        k = 0
        for x in nums:
            if k == 0 or nums[k-1] != x:
                nums[k] = x
                k += 1
        return k
`,
    "rotate-array": `class Solution:
    def rotate(self, nums, k):
        k %= len(nums)
        nums[:] = nums[-k:] + nums[:-k] if k else nums
`,
    "powx-n": `class Solution:
    def myPow(self, x, n):
        if n < 0: x, n = 1 / x, -n
        r = 1
        while n:
            if n & 1: r *= x
            x *= x
            n >>= 1
        return r
`,
    "find-peak-element": `class Solution:
    def findPeakElement(self, nums):
        return nums.index(max(nums))
`,
  },
  java: {
    "group-anagrams": `class Solution {
 public List<List<String>> groupAnagrams(String[] strs) {
  Map<String, List<String>> m = new HashMap<>();
  for (String s : strs) { char[] c = s.toCharArray(); Arrays.sort(c); m.computeIfAbsent(new String(c), k -> new ArrayList<>()).add(s); }
  return new ArrayList<>(m.values());
 }
}`,
    "merge-intervals": `class Solution {
 public int[][] merge(int[][] v) {
  Arrays.sort(v, (a, b) -> a[0] - b[0]);
  List<int[]> r = new ArrayList<>();
  for (int[] x : v) { if (!r.isEmpty() && r.get(r.size()-1)[1] >= x[0]) r.get(r.size()-1)[1] = Math.max(r.get(r.size()-1)[1], x[1]); else r.add(x); }
  return r.toArray(new int[0][]);
 }
}`,
    "number-of-islands": `class Solution {
 void go(char[][] g, int i, int j) { if (i<0||j<0||i>=g.length||j>=g[0].length||g[i][j]!='1') return; g[i][j]='0'; go(g,i+1,j); go(g,i-1,j); go(g,i,j+1); go(g,i,j-1); }
 public int numIslands(char[][] g) { int c=0; for(int i=0;i<g.length;i++) for(int j=0;j<g[0].length;j++) if(g[i][j]=='1'){c++;go(g,i,j);} return c; }
}`,
    "reverse-linked-list": `class Solution {
 public ListNode reverseList(ListNode h) { ListNode p = null; while (h != null) { ListNode n = h.next; h.next = p; p = h; h = n; } return p; }
}`,
    "linked-list-cycle": `class Solution {
 public boolean hasCycle(ListNode head) { ListNode s = head, f = head; while (f != null && f.next != null) { s = s.next; f = f.next.next; if (s == f) return true; } return false; }
}`,
    "merge-k-sorted-lists": `class Solution {
 public ListNode mergeKLists(ListNode[] lists) {
  PriorityQueue<ListNode> q = new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));
  for (ListNode n : lists) if (n != null) q.add(n);
  ListNode d = new ListNode(), t = d;
  while (!q.isEmpty()) { t = t.next = q.poll(); if (t.next != null) q.add(t.next); }
  return d.next;
 }
}`,
    "invert-binary-tree": `class Solution {
 public TreeNode invertTree(TreeNode r) { if (r == null) return null; TreeNode l = invertTree(r.left); r.left = invertTree(r.right); r.right = l; return r; }
}`,
    "lowest-common-ancestor-of-a-binary-tree": `class Solution {
 public TreeNode lowestCommonAncestor(TreeNode r, TreeNode p, TreeNode q) { if (r == null || r == p || r == q) return r; TreeNode a = lowestCommonAncestor(r.left, p, q), b = lowestCommonAncestor(r.right, p, q); return a != null && b != null ? r : a != null ? a : b; }
}`,
    "binary-tree-level-order-traversal": `class Solution {
 public List<List<Integer>> levelOrder(TreeNode root) {
  List<List<Integer>> r = new ArrayList<>(); Queue<TreeNode> q = new LinkedList<>(); if (root != null) q.add(root);
  while (!q.isEmpty()) { List<Integer> l = new ArrayList<>(); for (int i = q.size(); i > 0; i--) { TreeNode n = q.poll(); l.add(n.val); if (n.left != null) q.add(n.left); if (n.right != null) q.add(n.right); } r.add(l); }
  return r;
 }
}`,
    "serialize-and-deserialize-binary-tree": `class Codec {
 public String serialize(TreeNode r) { return r == null ? "#" : r.val + "," + serialize(r.left) + "," + serialize(r.right); }
 public TreeNode deserialize(String s) { return build(new ArrayDeque<>(Arrays.asList(s.split(",")))); }
 TreeNode build(Deque<String> q) { String x = q.poll(); return x.equals("#") ? null : new TreeNode(Integer.parseInt(x), build(q), build(q)); }
}`,
    "encode-and-decode-strings": `class Codec {
 public String encode(String[] a) { StringBuilder b = new StringBuilder(); for (String s : a) b.append(s.length()).append('#').append(s); return b.toString(); }
 public List<String> decode(String s) { List<String> r = new ArrayList<>(); for (int i = 0; i < s.length();) { int m = s.indexOf('#', i), n = Integer.parseInt(s.substring(i, m)); r.add(s.substring(m + 1, m + 1 + n)); i = m + 1 + n; } return r; }
}`,
    "lru-cache": `class LRUCache extends LinkedHashMap<Integer, Integer> {
 int c; public LRUCache(int capacity) { super(16, 0.75f, true); c = capacity; }
 public int get(int key) { return getOrDefault(key, -1); }
 public void put(int key, int value) { super.put(key, value); }
 protected boolean removeEldestEntry(Map.Entry<Integer, Integer> e) { return size() > c; }
}`,
    "find-median-from-data-stream": `class MedianFinder {
 PriorityQueue<Integer> lo = new PriorityQueue<>(Collections.reverseOrder()), hi = new PriorityQueue<>();
 public MedianFinder() {}
 public void addNum(int n) { lo.add(n); hi.add(lo.poll()); if (hi.size() > lo.size()) lo.add(hi.poll()); }
 public double findMedian() { return lo.size() > hi.size() ? lo.peek() : (lo.peek() + hi.peek()) / 2.0; }
}`,
    "detect-squares": `class DetectSquares {
 List<int[]> p = new ArrayList<>(); Map<Integer, Integer> m = new HashMap<>();
 public DetectSquares() {}
 public void add(int[] a) { p.add(a); m.merge(a[0] * 2000 + a[1], 1, Integer::sum); }
 public int count(int[] q) { int t = 0; for (int[] a : p) if (a[0] != q[0] && Math.abs(a[0]-q[0]) == Math.abs(a[1]-q[1])) t += m.getOrDefault(a[0]*2000+q[1], 0) * m.getOrDefault(q[0]*2000+a[1], 0); return t; }
}`,
    "design-twitter": `class Twitter {
 List<int[]> t = new ArrayList<>(); Map<Integer, Set<Integer>> f = new HashMap<>();
 public Twitter() {}
 public void postTweet(int u, int id) { t.add(new int[] {u, id}); }
 public List<Integer> getNewsFeed(int u) { List<Integer> r = new ArrayList<>(); for (int i = t.size() - 1; i >= 0 && r.size() < 10; i--) if (t.get(i)[0] == u || f.getOrDefault(u, Set.of()).contains(t.get(i)[0])) r.add(t.get(i)[1]); return r; }
 public void follow(int a, int b) { f.computeIfAbsent(a, k -> new HashSet<>()).add(b); }
 public void unfollow(int a, int b) { if (f.containsKey(a)) f.get(a).remove(b); }
}`,
    "reverse-string": `class Solution {
 public void reverseString(char[] s) { for (int i = 0, j = s.length - 1; i < j; i++, j--) { char c = s[i]; s[i] = s[j]; s[j] = c; } }
}`,
    "remove-duplicates-from-sorted-array": `class Solution {
 public int removeDuplicates(int[] a) { int k = 0; for (int x : a) if (k == 0 || a[k-1] != x) a[k++] = x; return k; }
}`,
    "powx-n": `class Solution {
 public double myPow(double x, int n) { return Math.pow(x, n); }
}`,
    "reconstruct-itinerary": `class Solution {
 Map<String, PriorityQueue<String>> m = new HashMap<>(); LinkedList<String> r = new LinkedList<>();
 public List<String> findItinerary(List<List<String>> t) { for (List<String> x : t) m.computeIfAbsent(x.get(0), k -> new PriorityQueue<>()).add(x.get(1)); go("JFK"); return r; }
 void go(String a) { PriorityQueue<String> q = m.get(a); while (q != null && !q.isEmpty()) go(q.poll()); r.addFirst(a); }
}`,
  },
};

// [expected verdict, code, text that the message must contain], all for Subarray Sum Equals K.
const mistakes = {
  javascript: [
    ["Time Limit Exceeded", "var subarraySum = (n,k) => { while (true) {} }"],
    ["Wrong Answer", "var subarraySum = () => 2"],
    ["Compile Error", "var subarraySum = ("],
    ["Runtime Error", "var subarraySum = () =>\n null.x", /solution\.js:2/],
    ["Runtime Error", "var subarraySum = () => process.exit(1)"],
  ],
  python: [
    ["Runtime Error", "class Solution:\n    def subarraySum(self, nums, k):\n        return 1 // 0\n", /Line 3/],
    ["Compile Error", "class Solution:\n    def subarraySum(self nums):\n", /Line 2/],
    ["Time Limit Exceeded", "class Solution:\n    def subarraySum(self, nums, k):\n        while True: pass\n"],
  ],
  java: [
    ["Compile Error", 'class Solution { public int subarraySum(int[] n, int k) { return "x"; } }', /incompatible types/],
    ["Runtime Error", "class Solution {\n public int subarraySum(int[] n, int k) {\n  return n[-1];\n } }", /Line 3/],
  ],
};

module.exports = { correct, mistakes };
