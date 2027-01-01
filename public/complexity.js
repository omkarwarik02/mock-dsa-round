// The lecture on time and space complexity. setUpLecture() makes the calculator work.

const LECTURE = `
<h1 tabindex="-1">Time and space complexity</h1>
<p class="lead">How to read the cost of code in seconds, and how to use the limits of a question to guess the solution.</p>

<nav class="toc" aria-label="Sections of this lecture">
  <button data-go="idea">The idea</button>
  <button data-go="limits">Trick: read the limits</button>
  <button data-go="speed">Is it fast enough?</button>
  <button data-go="rules">Reading code</button>
  <button data-go="recursion">Recursion</button>
  <button data-go="space">Space</button>
  <button data-go="hidden">Hidden costs</button>
  <button data-go="interview">In the interview</button>
  <button data-go="quiz">Quiz</button>
</nav>

<section id="idea">
  <h2>The idea</h2>
  <p>Complexity does not measure seconds. It says how the work grows when the input grows. Ask one question: <strong>if the input doubles, what happens to the work?</strong></p>
  <div class="table"><table>
    <thead><tr><th>Name</th><th>Input doubles, work...</th><th>Typical code</th></tr></thead>
    <tbody>
      <tr><td>O(1)</td><td>stays the same</td><td>Array index, map lookup (on average)</td></tr>
      <tr><td>O(log n)</td><td>grows by one step</td><td>Binary search</td></tr>
      <tr><td>O(n)</td><td>doubles</td><td>One loop</td></tr>
      <tr><td>O(n log n)</td><td>slightly more than doubles</td><td>Sorting</td></tr>
      <tr><td>O(n²)</td><td>becomes 4 times as much</td><td>Two nested loops</td></tr>
      <tr><td>O(2ⁿ)</td><td>is squared; one more element already doubles it</td><td>All subsets</td></tr>
      <tr><td>O(n!)</td><td>explodes</td><td>All orders</td></tr>
    </tbody>
  </table></div>
  <p>Two simplifications are always allowed. Drop constant factors: O(3n) is O(n). Keep only the fastest growing part: O(n² + n) is O(n²).</p>
  <p>Unless someone says otherwise, give the worst case. Mention the average if it differs, as with hash maps and quicksort.</p>
</section>

<section id="limits">
  <h2>Trick: read the limits first</h2>
  <p>The constraints almost tell you the solution. About 10⁸ simple steps per second is a good rule of thumb for Java, and roughly 10⁷ for Python. Find n in the table, and you know which complexity is expected.</p>
  <div class="table"><table>
    <thead><tr><th>Largest n</th><th>Slowest that works</th><th>Patterns to think of</th></tr></thead>
    <tbody>
      <tr><td>10 to 11</td><td>O(n!)</td><td>Backtracking over all orders</td></tr>
      <tr><td>20 to 25</td><td>O(2ⁿ)</td><td>Subsets, backtracking</td></tr>
      <tr><td>about 400</td><td>O(n³)</td><td>DP over ranges, three loops</td></tr>
      <tr><td>about 5,000</td><td>O(n²)</td><td>2-D DP, all pairs</td></tr>
      <tr><td>10⁵ to 10⁶</td><td>O(n log n)</td><td>Sorting, heap, binary search on the answer</td></tr>
      <tr><td>10⁷ to 10⁸</td><td>O(n)</td><td>Hash map, two pointers, sliding window, prefix sum</td></tr>
      <tr><td>10⁹ and more</td><td>O(log n) or O(1)</td><td>Binary search, math</td></tr>
    </tbody>
  </table></div>
  <p class="tip"><strong>Example:</strong> n is up to 10⁵ and your idea checks all pairs. That is 10¹⁰ steps, far too slow. The expected solution is O(n log n) or O(n), so think of sorting, a map or a window.</p>
</section>

<section id="speed">
  <h2>Is it fast enough?</h2>
  <p>Move the slider and watch which complexities become too slow. Times assume 10⁸ steps per second.</p>
  <label class="slider" for="size">Input size n = <output id="sizeText" for="size"></output></label>
  <input id="size" type="range" min="0" max="11" value="5">
  <div class="table"><table>
    <thead><tr><th>Complexity</th><th>Steps</th><th>Time</th><th>Verdict</th></tr></thead>
    <tbody id="speedRows"></tbody>
  </table></div>
</section>

<section id="rules">
  <h2>Reading code: five rules</h2>

  <h3>1. One after the other: add</h3>
  <pre class="code">for (int x : a) { ... }   // n
for (int x : b) { ... }   // m</pre>
  <p>O(n + m). Two different inputs need two letters. Do not call both n.</p>

  <h3>2. Inside each other: multiply</h3>
  <pre class="code">for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++) { ... }</pre>
  <p>O(n²). The inner loop gets shorter, which gives n(n - 1) / 2 steps, but the factor ½ is dropped.</p>

  <h3>3. The value is halved or doubled: log</h3>
  <pre class="code">for (int i = 1; i < n; i *= 2) { ... }</pre>
  <p>O(log n). Ask how often you can halve n until 1 is left. For a million that is only about 20 times.</p>

  <h3>4. A loop inside a loop is not always n²</h3>
  <pre class="code">int left = 0;
for (int right = 0; right < n; right++) {
    while (windowIsInvalid()) left++;   // left never moves back
}</pre>
  <p>O(n), if the check itself is O(1). Count the total moves, not the loops. <code>left</code> can move at most n times over the whole run. The same argument works for a monotonic stack: each element is pushed once and popped at most once.</p>

  <h3>5. Steps of growing size: harmonic sum</h3>
  <pre class="code">for (int i = 1; i <= n; i++)
    for (int j = i; j <= n; j += i) { ... }</pre>
  <p>O(n log n), because n/1 + n/2 + n/3 + ... is about n · ln n.</p>
</section>

<section id="recursion">
  <h2>Recursion</h2>
  <p>Use this formula: <strong>number of calls times the work per call.</strong></p>
  <ul>
    <li>Without stored results, the number of calls is roughly <strong>branches to the power of depth</strong>. Two calls each and depth n gives O(2ⁿ).</li>
    <li>With stored results (DP), it is the <strong>number of different states</strong>. Coin Change has one state per amount and tries every coin: O(amount · coins).</li>
    <li>A tree traversal visits each node once: O(n), even though there are two recursive calls.</li>
  </ul>
  <div class="table"><table>
    <thead><tr><th>Each call does</th><th>Total</th><th>Example</th></tr></thead>
    <tbody>
      <tr><td>1 call with n / 2, constant work</td><td>O(log n)</td><td>Binary search, fast power</td></tr>
      <tr><td>1 call with n / 2, n work</td><td>O(n)</td><td>Quickselect with good pivots</td></tr>
      <tr><td>2 calls with n / 2, constant work</td><td>O(n)</td><td>Balanced tree traversal</td></tr>
      <tr><td>2 calls with n / 2, n work</td><td>O(n log n)</td><td>Merge sort</td></tr>
      <tr><td>1 call with n - 1, n work</td><td>O(n²)</td><td>Quicksort with the worst pivots</td></tr>
      <tr><td>2 calls with n - 1, constant work</td><td>O(2ⁿ)</td><td>Subsets: take or skip</td></tr>
    </tbody>
  </table></div>
</section>

<section id="space">
  <h2>Space</h2>
  <p>Count the extra memory at the worst moment. The input does not count, and the output is usually mentioned separately: "O(1) besides the output".</p>
  <ul>
    <li>A few variables: O(1). A map or set of all elements: O(n). A table: O(m · n).</li>
    <li><strong>The call stack counts.</strong> Recursion on a tree uses O(height): O(log n) if balanced, O(n) for a chain.</li>
    <li>A BFS queue holds at most the widest level, which can be O(n).</li>
    <li>Sorting is not free: Java's sort for objects can use O(n), and quicksort uses O(log n) for its calls.</li>
  </ul>
  <p class="tip"><strong>Trick to save space:</strong> if a DP row only needs the previous row, keep one row. If it only needs the last two values, keep two variables. To remove a map, ask whether sorting, two pointers or marks inside the input can do its job.</p>
  <p class="tip"><strong>The usual trade:</strong> more memory for less time. All pairs is O(n²) time and O(1) space. A map makes it O(n) time and O(n) space.</p>
</section>

<section id="hidden">
  <h2>Hidden costs</h2>
  <p>One short line can contain a loop. These are the ones that turn O(n) into O(n²) without being noticed:</p>
  <div class="table"><table>
    <thead><tr><th>Code</th><th>Cost</th><th>Better</th></tr></thead>
    <tbody>
      <tr><td>Java <code>text += c</code> in a loop</td><td>O(n²) in total</td><td><code>StringBuilder</code></td></tr>
      <tr><td>Java <code>list.contains(x)</code>, Python <code>x in list</code></td><td>O(n)</td><td>A set</td></tr>
      <tr><td>Java <code>list.remove(0)</code>, Python <code>list.pop(0)</code></td><td>O(n)</td><td><code>ArrayDeque</code>, <code>deque</code></td></tr>
      <tr><td><code>substring</code> or slicing</td><td>O(length)</td><td>Pass indices</td></tr>
      <tr><td>Java <code>linkedList.get(i)</code></td><td>O(n)</td><td><code>ArrayList</code> or an iterator</td></tr>
      <tr><td>A string as a map key</td><td>O(length) per access</td><td>Count it in the total</td></tr>
      <tr><td>Adding to an <code>ArrayList</code></td><td>O(1) on average</td><td>Nothing to change: rare copying is spread over many adds</td></tr>
    </tbody>
  </table></div>
</section>

<section id="interview">
  <h2>In the interview</h2>
  <ol>
    <li><strong>Ask for the limits</strong> and name the complexity you are aiming for.</li>
    <li><strong>Start with the simple solution</strong> and its cost: "Checking all pairs is O(n²) time and O(1) space."</li>
    <li><strong>Name the waste:</strong> "I search for the partner again and again." The pattern removes exactly this waste.</li>
    <li><strong>Give both costs at the end</strong>, and say what each letter means: "O(n) time for one pass, and O(n) space for the map, where n is the length of the array."</li>
    <li><strong>Know the lower bound.</strong> If every element has to be read, nothing is faster than O(n), so you can stop improving.</li>
  </ol>
</section>

<section id="quiz">
  <h2>Quiz</h2>
  <p>Decide on the time complexity first, then open the answer.</p>
  <div class="quiz">
    <div><pre class="code">for (int i = 0; i < n; i++)
    for (int j = 0; j < 100; j++) sum++;</pre>
    <details><summary>Answer 1</summary><p>O(n). The inner loop has a fixed size, so it is a constant factor.</p></details></div>
    <div><pre class="code">for (int i = 0; i < n; i++)
    for (int j = n; j > 1; j /= 2) sum++;</pre>
    <details><summary>Answer 2</summary><p>O(n log n). The inner loop halves j, and it runs n times.</p></details></div>
    <div><pre class="code">for (int i = 0; i * i < n; i++) sum++;</pre>
    <details><summary>Answer 3</summary><p>O(√n). The loop stops when i reaches the square root of n.</p></details></div>
    <div><pre class="code">int f(int n) {
    if (n <= 1) return 1;
    return f(n - 1) + f(n - 1);
}</pre>
    <details><summary>Answer 4</summary><p>O(2ⁿ) time: two calls, depth n. The space is only O(n), because at most n calls are open at the same time.</p></details></div>
    <div><pre class="code">Arrays.sort(a);
for (int x : a) if (set.contains(x)) count++;</pre>
    <details><summary>Answer 5</summary><p>O(n log n). Sorting costs O(n log n), and the loop with its O(1) lookups adds only O(n).</p></details></div>
    <div><pre class="code">String out = "";
for (char c : text.toCharArray()) out = c + out;</pre>
    <details><summary>Answer 6</summary><p>O(n²). Each step copies the whole text so far: 1 + 2 + ... + n. Use a StringBuilder and reverse it.</p></details></div>
    <div><pre class="code">int i = 0, j = 0;
while (i < n && j < m) {
    if (a[i] < b[j]) i++; else j++;
}</pre>
    <details><summary>Answer 7</summary><p>O(n + m). Every step moves one of the pointers, and neither moves back.</p></details></div>
    <div><pre class="code">for (int mask = 0; mask < (1 << n); mask++)
    for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) sum += a[i];</pre>
    <details><summary>Answer 8</summary><p>O(n · 2ⁿ). There are 2ⁿ subsets, and each one is checked bit by bit.</p></details></div>
  </div>
</section>
`;

const SIZES = [10, 20, 50, 100, 500, 1e3, 5e3, 1e4, 1e5, 1e6, 1e7, 1e9];

// Each entry returns log10 of the number of steps, so that huge values do not overflow.
const GROWTH = [
  ["O(log n)", (n) => Math.log10(Math.log2(n))],
  ["O(n)", (n) => Math.log10(n)],
  ["O(n log n)", (n) => Math.log10(n * Math.log2(n))],
  ["O(n²)", (n) => 2 * Math.log10(n)],
  ["O(n³)", (n) => 3 * Math.log10(n)],
  ["O(2ⁿ)", (n) => n * Math.log10(2)],
  // Stirling's formula
  ["O(n!)", (n) => 0.5 * Math.log10(2 * Math.PI * n) + n * Math.log10(n / Math.E)],
];

function setUpLecture(box) {
  const superscript = (x) => String(x).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
  const steps = (log) => (log < 6 ? Math.round(10 ** log).toLocaleString("en") : log < 1e4 ? `about 10${superscript(Math.round(log))}` : "beyond counting");
  const time = (log) => {
    const s = log - 8; // log10 of the seconds
    if (s < -3) return "under 1 ms";
    if (s < 0) return `${Math.round(10 ** (s + 3))} ms`;
    if (s < 2) return `${Math.round(10 ** s)} s`;
    if (s < Math.log10(7200)) return `${Math.round(10 ** s / 60)} minutes`;
    if (s < Math.log10(172800)) return `${Math.round(10 ** s / 3600)} hours`;
    if (s < Math.log10(6.3e7)) return `${Math.round(10 ** s / 86400)} days`;
    return s < 10.5 ? `${Math.round(10 ** s / 3.15e7).toLocaleString("en")} years` : "longer than 1,000 years";
  };
  const size = box.querySelector("#size");
  const draw = () => {
    const n = SIZES[size.value];
    box.querySelector("#sizeText").textContent = n.toLocaleString("en");
    size.setAttribute("aria-valuetext", n.toLocaleString("en"));
    box.querySelector("#speedRows").replaceChildren(...GROWTH.map(([name, f]) => {
      const log = f(n), verdict = log <= 8 ? "Fast enough" : log <= 9 ? "Borderline" : "Too slow";
      return el("tr", {}, el("td", {}, name), el("td", {}, steps(log)), el("td", {}, time(log)),
        el("td", { className: { "Fast enough": "ok", Borderline: "warn", "Too slow": "no" }[verdict] }, verdict));
    }));
  };
  size.oninput = draw;
  draw();
  for (const b of box.querySelectorAll("[data-go]")) {
    b.onclick = () => {
      const heading = box.querySelector(`#${b.dataset.go} h2`);
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      heading.scrollIntoView();
    };
  }
}
