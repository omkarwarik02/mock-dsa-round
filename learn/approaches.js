// How to solve each question in different ways, for the Learn pages.
//
// Each block:  question id
//              ? how to recognise the pattern
//              - name | how it works | cost        (other approaches, slowest first)
//              * name                               (the recommended approach)
// The text and cost of the recommended approach come from the question itself (how, cost).

const TEXT = `
longest-substring-without-repeating-characters
? "Longest substring" plus a rule that only breaks when a letter is added: slide a window.
- Check every substring | Start at each index and extend until a letter repeats, using a set for the letters seen. | Time O(n²), space O(alphabet)
- Window with a set | Add the right letter. While it is already in the set, remove letters from the left one at a time. | Time O(n), space O(alphabet)
* Window that jumps

subarray-sum-equals-k
? "Number of subarrays with sum k" and negative numbers are allowed: prefix sums with a map.
- Every start and end | Fix the start, extend the end and keep a running sum. Count each time it equals k. | Time O(n²), space O(1)
* Prefix sums with a map

product-of-array-except-self
? Each answer needs everything to the left and everything to the right of an index.
- Multiply for every index | For each index, multiply all the other numbers. | Time O(n²), space O(1)
- Divide the total | Divide the product of all numbers by nums[i]. It breaks on zeros, and the question usually forbids division. | Time O(n), space O(1)
- Two helper arrays | Store the products to the left and to the right in two arrays, then multiply them pairwise. | Time O(n), space O(n)
* Two passes in the output array

group-anagrams
? Items that are "the same after rearranging" need one shared key.
- Compare with every group | Check each word against one word from every existing group by counting letters. | Time O(n² · L), space O(n · L)
* Map with a key per group

top-k-frequent-elements
? "Top k" points to a heap. Frequencies never exceed n, so buckets also work.
- Sort by count | Count with a map, then sort the distinct values by frequency and take k. | Time O(n log n), space O(n)
- Min-heap of size k | Keep the k most frequent values in a heap and drop the least frequent one when it grows too large. | Time O(n log k), space O(n)
* Bucket sort by frequency

merge-intervals
? Overlapping ranges: sort by start first.
- Merge until nothing changes | Compare all pairs, merge two that overlap, and repeat. | Time O(n³) worst case, space O(n)
* Sort and sweep

daily-temperatures
? "Next warmer day" means next greater element: monotonic stack.
- Look ahead from each day | For each day, walk right until a warmer day appears. | Time O(n²), space O(1)
- Jump from the back | Go from right to left and use the answers already known to jump over colder days. | Time O(n), space O(1) besides the output
* Stack of waiting days

number-of-islands
? Connected cells in a grid: flood fill.
- Union Find | Join neighbouring land cells and count the remaining groups. Useful when land is added over time. | Time O(m · n · α), space O(m · n)
- BFS flood fill | Same idea as DFS but with a queue, so no deep recursion. | Time O(m · n), space O(m · n)
* DFS flood fill

coin-change
? "Fewest items to reach an amount" with unlimited use: unbounded knapsack.
- Plain recursion | Try every coin and solve the rest recursively. The same amounts are solved again and again. | Exponential time, space O(amount)
- Recursion with memory | Store the answer for each amount the first time it is solved. | Time O(amount · coins), space O(amount)
- BFS over amounts | Each level uses one more coin. The first level that reaches the amount is the answer. | Time O(amount · coins), space O(amount)
* Bottom-up table

course-schedule
? Tasks with prerequisites: a directed graph. "Possible?" means "no cycle?".
- Remove free courses repeatedly | Scan all courses, remove one without open prerequisites, and start again. | Time O(V · (V + E)), space O(V + E)
- DFS with three states | Mark nodes as new, in progress or done. Reaching a node in progress is a cycle. | Time O(V + E), space O(V + E)
* Kahn's algorithm

rotting-oranges
? Something spreads from several starts at equal speed: multi-source BFS.
- Simulate each minute | Scan the whole grid every minute and rot the neighbours. | Time O((m · n)²), space O(m · n)
* Multi-source BFS

longest-repeating-character-replacement
? Longest window in which at most k letters are wrong.
- Every substring | Extend from each start and keep letter counts. Check length minus most common letter. | Time O(n²), space O(26)
- One window per letter | For each of the 26 letters, find the longest window with at most k other letters. | Time O(26 · n), space O(1)
* One window with counts

minimum-window-substring
? Shortest window that contains everything required: grow, then shrink.
- Every substring | For each start, extend until all letters are covered and record the length. | Time O(n²), space O(alphabet)
* Grow and shrink one window

trapping-rain-water
? Water at a bar depends on the highest bar on each side.
- Scan both sides per bar | For each bar, search for the highest bar to the left and to the right. | Time O(n²), space O(1)
- Prefix and suffix maximum | Store both maximums for every index in arrays, then add up min(left, right) - height. | Time O(n), space O(n)
- Monotonic stack | Keep decreasing bars. A higher bar closes a basin, which is filled layer by layer. | Time O(n), space O(n)
* Two pointers

two-sum
? You need a partner value for each element: look it up in a map.
- All pairs | Check every pair with two loops. | Time O(n²), space O(1)
- Sort and two pointers | Sort value and index pairs, then move pointers from both ends. | Time O(n log n), space O(n)
* One pass with a map

contains-duplicate
? "Seen before?" is a set question.
- All pairs | Compare every pair. | Time O(n²), space O(1)
- Sort | After sorting, equal values are next to each other. | Time O(n log n), space O(1) besides sorting
* Hash set

valid-anagram
? Same letters in a different order: compare counts.
- Sort both | Sort the letters of both strings and compare. | Time O(n log n), space O(n)
* Count letters

longest-consecutive-sequence
? Order does not matter, and O(n) is asked for: use a set instead of sorting.
- Sort | Sort, then count runs of consecutive values and skip duplicates. | Time O(n log n), space O(1) besides sorting
- Extend from every value | Put all values in a set and count upwards from each of them. Long runs are walked many times. | Time O(n²) worst case, space O(n)
* Start only at run beginnings

majority-element
? One value fills more than half of the array, so it survives pairwise cancelling.
- Count with a map | Count every value and return the one above n / 2. | Time O(n), space O(n)
- Sort | After sorting, the middle element is the majority. | Time O(n log n), space O(1) besides sorting
* Boyer-Moore voting

intersection-of-two-arrays
? "Is it also in the other array?" is a set lookup.
- Nested loops | Search the second array for each value of the first. | Time O(n · m), space O(1) besides the output
- Sort and two pointers | Sort both and advance the pointer at the smaller value. | Time O(n log n + m log m), space O(1) besides sorting
* Set lookup

isomorphic-strings
? A one-to-one mapping has to be checked in both directions.
- First-occurrence pattern | Turn both strings into lists of first positions, such as "egg" into 0,1,1, and compare. | Time O(n), space O(n)
* Two maps

first-unique-character-in-a-string
? Uniqueness is only known after seeing everything: count first, then scan.
- Search for each letter | For each letter, check whether it occurs anywhere else. | Time O(n²), space O(1)
* Count, then scan

valid-palindrome
? Compare mirrored positions: pointers from both ends.
- Clean and reverse | Build a cleaned lowercase string and compare it with its reverse. | Time O(n), space O(n)
* Two pointers

two-sum-ii-input-array-is-sorted
? Sorted array and a target sum: pointers from both ends.
- All pairs | Check every pair. | Time O(n²), space O(1)
- Binary search per element | For each element, search for its partner in the rest. | Time O(n log n), space O(1)
* Two pointers

3sum
? "Triplets with a sum": fix one element, and a pair problem remains.
- Three loops | Check all triplets and store them sorted in a set to drop duplicates. | Time O(n³), space O(results)
- Hash set per first element | Fix one element and solve Two Sum with a set. Removing duplicates is awkward. | Time O(n²), space O(n)
* Sort and two pointers

container-with-most-water
? Maximise width times the smaller height: start as wide as possible.
- All pairs | Compute the area for every pair of lines. | Time O(n²), space O(1)
* Move the shorter line

remove-duplicates-from-sorted-array
? "In place" on a sorted array: one pointer reads, one writes.
- Copy distinct values | Collect distinct values in a new list and copy them back. | Time O(n), space O(n)
* Read and write pointers

move-zeroes
? Move one kind of element in place and keep the order: write pointer.
- Extra array | Copy all non-zero values, then fill up with zeros. | Time O(n), space O(n)
- Write, then fill | Write non-zero values to the front, then overwrite the rest with zeros. | Time O(n), space O(1)
* Swap into the write position

squares-of-a-sorted-array
? Negative values make the largest squares sit at both ends.
- Square and sort | Square every value, then sort. | Time O(n log n), space O(n)
* Fill from the back

rotate-array
? Rotation is three reversals.
- Rotate one step k times | Move every element by one position, k times. | Time O(n · k), space O(1)
- Extra array | Put element i at (i + k) % n in a copy. | Time O(n), space O(n)
* Three reversals

merge-sorted-array
? The free space is at the end, so fill from the end.
- Append and sort | Copy nums2 behind nums1 and sort everything. | Time O((m + n) log(m + n)), space O(1) besides sorting
- Merge with a copy | Copy the first m values, then merge from the front. | Time O(m + n), space O(m)
* Merge from the back

next-permutation
? The next larger arrangement changes as few digits at the end as possible.
- Generate all | Create all permutations in sorted order and take the one after the input. | Time O(n · n!), space O(n · n!)
* Pivot, swap, reverse

maximum-sum-subarray-of-size-k
? Fixed length k: a window of constant size.
- Sum every block | Add up k numbers for every start. | Time O(n · k), space O(1)
- Prefix sums | Each block sum is the difference of two prefix sums. | Time O(n), space O(n)
* Fixed sliding window

best-time-to-buy-and-sell-stock
? Buy before you sell: remember the best earlier price.
- All pairs of days | Try every buying day with every later selling day. | Time O(n²), space O(1)
- Kadane on differences | The best profit is the maximum subarray sum of the daily price changes. | Time O(n), space O(1)
* Lowest price so far

minimum-size-subarray-sum
? Positive numbers and "shortest with sum at least": the window can shrink safely.
- Every start | Extend from each start until the sum is large enough. | Time O(n²), space O(1)
- Prefix sums and binary search | Prefix sums increase, so search for the first end that reaches the target. | Time O(n log n), space O(n)
* Grow and shrink

permutation-in-string
? Any order of a fixed set of letters: compare counts in a fixed window.
- Sort every window | Sort each block of length s1 and compare it with sorted s1. | Time O(m · n log n) with n = length of s1, space O(n)
- Compare full counts | Slide the window and compare 26 counters at every step. | Time O(26 · m), space O(26)
* Window with open needs

max-consecutive-ones-iii
? "Flip at most k zeros" means "window with at most k zeros".
- Every start | Extend from each start until the (k + 1)-th zero. | Time O(n²), space O(1)
- Zero positions | Store the indices of all zeros. Each answer lies between zero i and zero i + k + 1. | Time O(n), space O(n)
* Window with at most k zeros

sliding-window-maximum
? Maximum of a moving window: old smaller values can never win again.
- Scan every window | Find the maximum of each window directly. | Time O(n · k), space O(1)
- Max-heap | Push value and index. Remove the top while its index is outside the window. | Time O(n log n), space O(n)
* Monotonic deque

find-pivot-index
? Compare the left sum with the right sum: one total is enough.
- Add both sides each time | For every index, sum up the left and right part. | Time O(n²), space O(1)
* Running left sum

contiguous-array
? "Equal number of 0 and 1" becomes "sum 0" when a 0 counts as -1.
- Every subarray | Count zeros and ones from each start. | Time O(n²), space O(1)
* First index of each prefix sum

longest-subarray-with-sum-k
? A sum condition on a subarray with negative numbers: prefix sums with a map.
- Every subarray | Extend from each start with a running sum. | Time O(n²), space O(1)
- Sliding window | Works only when all numbers are positive, because then the sum grows with the window. | Time O(n), space O(1)
* First index of each prefix sum

subarray-sums-divisible-by-k
? Divisible differences have equal remainders.
- Every subarray | Extend from each start and test the sum. | Time O(n²), space O(1)
* Count remainders

maximum-subarray
? Best contiguous block: decide at each element whether to extend or restart.
- Every subarray | Extend from each start and keep the best sum. | Time O(n²), space O(1)
- Divide and conquer | The best block is in the left half, in the right half, or crosses the middle. | Time O(n log n), space O(log n)
- Prefix sums | Subtract the smallest earlier prefix sum from the current one. | Time O(n), space O(1)
* Kadane's algorithm

maximum-product-subarray
? Like maximum subarray, but a negative number can turn the worst into the best.
- Every subarray | Multiply from each start. | Time O(n²), space O(1)
- Products from both ends | Take the best running product from the left and from the right, restarting after each zero. | Time O(n), space O(1)
* Track maximum and minimum

maximum-sum-circular-subarray
? A block that wraps around is everything except an inner block.
- Kadane from each start | Run the search on every rotation. | Time O(n²), space O(1)
* Total minus the minimum block

sort-colors
? Only three different values: no general sort is needed.
- Library sort | Ignores that there are only three values. | Time O(n log n), space O(log n)
- Count and rewrite | Count 0s, 1s and 2s, then overwrite the array. It needs two passes. | Time O(n), space O(1)
* Dutch national flag

sort-an-array
? You are asked to show a sorting algorithm with guaranteed O(n log n).
- Insertion sort | Insert each element into the sorted part. Good for small or nearly sorted input only. | Time O(n²), space O(1)
- Quicksort with a random pivot | Partition around a pivot and sort both sides. Fast in practice. | Time O(n log n) on average, O(n²) worst case, space O(log n)
- Heapsort | Build a max-heap and move the top to the end repeatedly. | Time O(n log n), space O(1)
* Merge sort

largest-number
? Order by what gives the larger combination: custom comparator.
- Try all orders | Join every permutation and keep the largest. | Time O(n · n!), space O(n)
* Compare a+b with b+a

count-inversions
? Pairs that are out of order are exactly what merge sort repairs.
- All pairs | Count pairs i < j with a[i] > a[j]. | Time O(n²), space O(1)
- Fenwick tree | Go from right to left and count smaller values already seen. | Time O(n log n), space O(n)
* Count while merging

insert-interval
? The list is already sorted, so no new sorting is needed.
- Append and merge | Add the interval and run the normal Merge Intervals solution. | Time O(n log n), space O(n)
* Before, overlapping, after

non-overlapping-intervals
? "Remove as few as possible" means "keep as many as possible".
- Try every subset | Check each choice of intervals. | Time O(2ⁿ · n), space O(n)
- DP by start | Sort, then find the longest chain of intervals that do not overlap. | Time O(n²), space O(n)
* Keep the earliest end

meeting-rooms-ii
? The answer is the largest number of meetings at the same moment.
- Count per meeting | For each start time, count the meetings running at that moment. | Time O(n²), space O(1)
- Min-heap of end times | Reuse the room that becomes free first, otherwise open a new one. | Time O(n log n), space O(n)
* Sorted starts and ends

jump-game
? Only the farthest reachable point matters, not the path.
- Try all jumps | Recursively test every jump length. | Exponential time, space O(n)
- DP from the back | Mark an index as good if it can reach a good index. | Time O(n²), space O(n)
- Move the goal back | Go from right to left. If i can reach the goal, i becomes the new goal. | Time O(n), space O(1)
* Farthest reachable index

jump-game-ii
? "Fewest jumps" is a BFS by levels, here without a queue.
- DP per index | The fewest jumps to i come from any earlier index that reaches it. | Time O(n²), space O(n)
* Levels with a farthest point

gas-station
? If a stretch fails, every start inside it fails too.
- Try each start | Simulate a full round from every station. | Time O(n²), space O(1)
- Lowest tank level | Compute the running balance. Start just after the point where it is lowest. | Time O(n), space O(1)
* Restart after failure

assign-cookies
? Match small with small: sort both sides.
- Search for each child | For each child, look for the smallest unused cookie that is large enough. | Time O(n · m), space O(m)
* Sort and match

spiral-matrix
? Walk a matrix in an unusual order: keep borders.
- Visited marks | Walk straight and turn right at the edge or at a visited cell. | Time O(m · n), space O(m · n)
* Four shrinking borders

rotate-image
? In-place rotation is two simple mirror steps.
- New matrix | Copy cell (i, j) to (j, n - 1 - i). | Time O(n²), space O(n²)
- Rotate four cells at a time | Move the four matching cells of each ring in a cycle. | Time O(n²), space O(1)
* Transpose and reverse

set-matrix-zeroes
? Changing cells too early destroys information: record first, change later.
- Copy the matrix | Read zeros from the copy and change the original. | Time O(m · n · (m + n)) at worst, space O(m · n)
- First row and column as markers | Store the marks inside the matrix, and handle the first row and column separately. | Time O(m · n), space O(1)
* Row and column sets

reverse-string
? Mirrored positions: two pointers.
- New array | Read the characters from the back into a new array. It is not in place. | Time O(n), space O(n)
- Recursion | Swap the outer pair and recurse inwards. | Time O(n), space O(n) for the call stack
* Swap from both ends

longest-common-prefix
? The prefix can only get shorter with each word.
- Column by column | Compare the first letters of all words, then the second, until one differs. | Time O(total characters), space O(1)
- Sort | After sorting, only the first and last word have to be compared. | Time O(n log n · L), space O(1) besides sorting
* Shrink the prefix

reverse-words-in-a-string
? Words are separated by any number of spaces: handle words, not characters.
- Reverse twice | Reverse the whole text, then each word. This is the in-place version for character arrays. | Time O(n), space O(1) on a character array
* Split, filter, reverse

find-the-index-of-the-first-occurrence-in-a-string
? Plain substring search. Ask whether the worst case matters.
- KMP | Use a table of matching prefixes so that the text pointer never goes back. | Time O(n + m), space O(m)
- Rolling hash | Compare hashes of windows and check the letters only when the hashes match. | Time O(n + m) on average, space O(1)
* Compare at every start

string-to-integer-atoi
? Parsing in fixed phases. The difficulty is in the edge cases.
- Regular expression | Match spaces, sign and digits with one pattern, then convert and clamp. | Time O(n), space O(n)
* Phase by phase

fizz-buzz
? Divisibility checks. The order of the checks matters.
- Build the word | Append "Fizz" and "Buzz" separately and use the number if the word is empty. | Time O(n), space O(1) besides the output
* Check 15 first

palindrome-number
? Digits can be taken off with % 10 and / 10.
- Convert to text | Compare the text with its reverse. | Time O(log x), space O(log x)
* Reverse the number

reverse-integer
? Take digits with % 10 and watch the 32-bit limit.
- Through text | Reverse the digits as text, put the sign back and check the range. | Time O(log x), space O(log x)
* Pop and push digits

roman-to-integer
? A smaller symbol before a larger one is subtracted.
- Replace pairs | Handle IV, IX, XL, XC, CD and CM first, then add the single symbols. | Time O(n), space O(n)
* Compare with the next symbol

plus-one
? Addition with a carry from the right.
- Convert to a number | Join the digits, add 1 and split again. It overflows for long inputs. | Time O(n), space O(n)
* Carry from the right

count-primes
? All primes below n at once: use a sieve, not single tests.
- Test every number | Try divisors up to the square root of each number. | Time O(n · √n), space O(1)
* Sieve of Eratosthenes

single-number
? Everything appears twice except one: XOR cancels pairs.
- Set | Add unseen values and remove seen ones. One value remains. | Time O(n), space O(n)
- Sort | Compare neighbours in steps of two. | Time O(n log n), space O(1) besides sorting
* XOR

missing-number
? Values 0 to n with one gap: compare with the full range.
- Sort | The first index that differs from its value is missing. | Time O(n log n), space O(1) besides sorting
- Set | Store all values and look for the missing one. | Time O(n), space O(n)
- XOR | XOR all indices and values. Everything cancels except the missing number. | Time O(n), space O(1)
* Sum formula

number-of-1-bits
? Count bits without converting to text.
- Check all 32 bits | Shift and add the last bit each time. | Time O(32), space O(1)
* Clear the lowest bit

power-of-two
? Exactly one bit is set.
- Divide by 2 | Halve while the number is even. The end must be 1. | Time O(log n), space O(1)
* n & (n - 1)

counting-bits
? The answer for i can reuse the answer of a smaller number.
- Count each number | Count the bits of every number separately. | Time O(n log n), space O(1) besides the output
* Reuse i >> 1

valid-parentheses
? The last opened bracket must close first: a stack.
- Remove pairs repeatedly | Delete (), [] and {} until nothing changes. | Time O(n²), space O(n)
* Stack

evaluate-reverse-polish-notation
? Operators use the two most recent values: a stack.
- Replace inside the list | Find the first operator, replace three tokens by the result, and repeat. | Time O(n²), space O(n)
* Stack of numbers

remove-all-adjacent-duplicates-in-string
? Removing a pair can create a new one: a stack handles this by itself.
- Remove and rescan | Delete the first pair and start again. | Time O(n²), space O(n)
* Stack

decode-string
? Nested brackets: stack or recursion.
- Recursion | A function decodes until the closing bracket and returns the text and position. | Time O(length of the result), space O(length of the result)
* Stack of saved texts

next-greater-element-i
? "Next greater" is a monotonic stack signal.
- Search directly | Find each value in nums2 and walk right. | Time O(n · m), space O(1)
* Decreasing stack and a map

next-greater-element-ii
? Next greater in a circle: go through the array twice.
- Walk around for each index | Look at up to n - 1 following elements. | Time O(n²), space O(1)
* Stack over two rounds

largest-rectangle-in-histogram
? Each bar is limited by the first lower bar on both sides.
- Every range | For each start, extend and track the lowest bar. | Time O(n²), space O(1)
- Arrays of lower neighbours | Compute the next lower bar on the left and on the right, then the area for each bar. | Time O(n), space O(n)
* Increasing stack in one pass

binary-search
? Sorted input and one target.
- Scan | Look at every element. | Time O(n), space O(1)
- Recursive version | Search the correct half recursively. | Time O(log n), space O(log n)
* Loop with two borders

search-insert-position
? "First position where the value is at least the target" is a lower bound.
- Scan | Stop at the first value that is not smaller. | Time O(n), space O(1)
* Lower bound

find-first-and-last-position-of-element-in-sorted-array
? Borders of a block of equal values: two lower bounds.
- Scan | Remember the first and last match. | Time O(n), space O(1)
- Search, then expand | Find any match and walk outwards. Slow when many values are equal. | Time O(n) worst case, space O(1)
* Two lower bounds

search-in-rotated-sorted-array
? Sorted but rotated: one half is always in order.
- Scan | Look at every element. | Time O(n), space O(1)
- Find the break first | Binary search for the smallest element, then search the correct part. | Time O(log n), space O(1)
* One search with a sorted half

find-minimum-in-rotated-sorted-array
? Find the break point of a rotated array.
- Scan | Take the smallest element. | Time O(n), space O(1)
* Compare with the right end

find-peak-element
? O(log n) on unsorted data works when one side is guaranteed to contain an answer.
- Scan | Return the first element that is larger than its right neighbour. | Time O(n), space O(1)
* Walk uphill by halves

koko-eating-bananas
? "Smallest value that is enough": binary search on the answer.
- Try every speed | Test speeds from 1 upwards. | Time O(n · max pile), space O(1)
* Binary search on speed

search-a-2d-matrix
? Rows continue each other, so the matrix is one sorted list.
- Row first, then column | Binary search for the row, then inside the row. | Time O(log m + log n), space O(1)
- Staircase | Start at the top right. Go left if too large, down if too small. | Time O(m + n), space O(1)
* One search over all cells

sqrtx
? Squares increase, so "largest number whose square fits" can be searched.
- Count up | Increase the candidate until its square is too large. | Time O(√x), space O(1)
- Newton's method | Repeat r = (r + x / r) / 2 until it stops falling. | Time O(log x), space O(1)
* Binary search

reverse-linked-list
? Turn links around one by one.
- Stack | Push all nodes, then link them in the order they are popped. | Time O(n), space O(n)
- Recursion | Reverse the rest, then attach the current node at its end. | Time O(n), space O(n) for the call stack
* Three pointers

merge-two-sorted-lists
? Two sorted inputs: take the smaller front each time.
- Collect and sort | Put all values in an array, sort it and build a new list. | Time O((n + m) log(n + m)), space O(n + m)
- Recursion | The smaller head links to the merge of the rest. | Time O(n + m), space O(n + m) for the call stack
* Dummy head

add-two-numbers
? School addition, with digits already in reverse order.
- Convert to numbers | Build both integers, add them and split the sum. It overflows for long lists. | Time O(n + m), space O(n + m)
* Digit by digit with a carry

remove-duplicates-from-sorted-list
? Sorted, so equal values are neighbours.
- Set of values | Skip nodes whose value was seen. This also works for unsorted lists. | Time O(n), space O(n)
* Skip equal neighbours

swap-nodes-in-pairs
? Fixed small relinking, repeated: use a dummy head.
- Recursion | Swap the first two nodes and attach the swapped rest. | Time O(n), space O(n) for the call stack
* Relink in a loop

odd-even-linked-list
? Split into two chains and join them.
- Two arrays | Collect odd and even nodes in lists, then relink them. | Time O(n), space O(n)
* Two chains

reverse-linked-list-ii
? Reverse only a part: keep the node before it.
- Array of nodes | Store the nodes, reverse the range and relink. | Time O(n), space O(n)
- Cut, reverse, reconnect | Cut out the part, reverse it normally and join the ends. | Time O(n), space O(1)
* Insert at the front of the block

sort-list
? O(n log n) without random access: merge sort suits lists.
- Array and sort | Copy the values, sort them and write them back. | Time O(n log n), space O(n)
- Insertion sort | Insert each node into a sorted list. | Time O(n²), space O(1)
* Merge sort

linked-list-cycle
? A loop in a list with O(1) memory: two speeds.
- Set of visited nodes | A node that is already in the set closes a cycle. | Time O(n), space O(n)
* Fast and slow pointers

middle-of-the-linked-list
? Half of an unknown length: two speeds.
- Count first | Count the nodes, then walk half of them. | Time O(n), space O(1)
* Fast and slow pointers

remove-nth-node-from-end-of-list
? Distance from the end: two pointers with a fixed gap.
- Count first | Compute the length, then remove node length - n. | Time O(n) in two passes, space O(1)
* Fixed gap in one pass

palindrome-linked-list
? You cannot walk backwards, so reverse one half.
- Copy to an array | Compare the values from both ends. | Time O(n), space O(n)
* Reverse the second half

happy-number
? A process that repeats itself: cycle detection.
- Set of seen numbers | Stop when a number appears again. | Time O(log n), space O(log n)
* Fast and slow pointers

find-the-duplicate-number
? Values 1 to n can be read as links between indices.
- Set | The first value seen twice is the answer. | Time O(n), space O(n)
- Binary search on the value | If more than mid values are at most mid, the duplicate is at most mid. | Time O(n log n), space O(1)
* Floyd's cycle start

maximum-depth-of-binary-tree
? The answer for a node follows directly from its children.
- BFS | Count the levels with a queue. | Time O(n), space O(width)
* Recursive DFS

binary-tree-inorder-traversal
? Left, node, right.
- Recursion | Visit left, record the node, visit right. | Time O(n), space O(height)
- Morris traversal | Use empty right links as temporary paths back. | Time O(n), space O(1)
* Own stack

binary-tree-preorder-traversal
? Node, left, right.
- Recursion | Record the node, then visit left and right. | Time O(n), space O(height)
* Own stack

binary-tree-postorder-traversal
? Left, right, node.
- Reversed preorder | Traverse node, right, left with a stack and reverse the result. | Time O(n), space O(n)
* Recursion

invert-binary-tree
? Do the same small step at every node.
- BFS | Take nodes from a queue and swap their children. | Time O(n), space O(width)
* Recursive swap

same-tree
? Walk two trees at the same time.
- Compare texts | Serialize both trees with markers for empty children and compare. | Time O(n), space O(n)
* Recursion on pairs

symmetric-tree
? Compare a tree with its own mirror image.
- Queue of pairs | Put mirrored nodes next to each other in a queue and compare them in pairs. | Time O(n), space O(width)
* Recursion on mirrored pairs

diameter-of-binary-tree
? The longest path bends at some node: combine both depths there.
- Depth at every node | Call a separate depth function for both sides of each node. | Time O(n²) worst case, space O(height)
* Depth and best in one DFS

balanced-binary-tree
? Return information upwards so that nothing is computed twice.
- Depth at every node | Compute both depths from scratch for each node. | Time O(n²) worst case, space O(height)
* Bottom-up with early stop

path-sum
? Root-to-leaf condition: carry the remaining sum down.
- Stack with sums | Store node and sum together and check at the leaves. | Time O(n), space O(height)
* Subtract on the way down

lowest-common-ancestor-of-a-binary-tree
? Two nodes meet at the lowest point that has one of them on each side.
- Store both paths | Find the paths from the root and take the last common node. | Time O(n), space O(height)
- Parent map | Store parents, collect all ancestors of p, and climb from q. | Time O(n), space O(n)
* One DFS

binary-tree-maximum-path-sum
? What a node returns differs from what it adds to the answer.
- Best arm at every node | Recompute the best downward paths for each node. | Time O(n²) worst case, space O(height)
* One DFS with a global best

binary-tree-level-order-traversal
? "Level by level" is BFS.
- DFS with depth | Pass the depth down and append each value to that level's list. | Time O(n), space O(height) besides the output
* Queue, one level per round

binary-tree-zigzag-level-order-traversal
? Level order with a small change per level.
- Two stacks | One stack per direction, pushing children in alternating order. | Time O(n), space O(width)
* BFS and reverse

binary-tree-right-side-view
? The last node of each level.
- DFS, right side first | The first node reached at each depth is visible. | Time O(n), space O(height)
* BFS

minimum-depth-of-binary-tree
? "Nearest" means BFS, because it can stop early.
- DFS | Take the smaller child depth, but ignore missing children. | Time O(n), space O(height)
* BFS to the first leaf

search-in-a-binary-search-tree
? BST order tells you which side to go to.
- Search the whole tree | Ignore the order and visit every node. | Time O(n), space O(height)
- Recursion | Recurse into the correct side. | Time O(height), space O(height)
* Loop

validate-binary-search-tree
? Every node is limited by all of its ancestors, not just its parent.
- Check whole subtrees | Compare each node with the maximum on the left and the minimum on the right. | Time O(n²) worst case, space O(height)
- Inorder check | The inorder values must be strictly increasing. | Time O(n), space O(height)
* Allowed range

kth-smallest-element-in-a-bst
? Inorder of a BST is sorted.
- Collect all | Store the full inorder list and take entry k - 1. | Time O(n), space O(n)
* Stop at the k-th node

lowest-common-ancestor-of-a-binary-search-tree
? The values alone tell you where the two paths separate.
- General tree solution | Works, but ignores the order and visits every node. | Time O(n), space O(height)
* Follow the values

kth-largest-element-in-an-array
? "K-th largest" without full order: heap or quickselect.
- Sort | Sort and take the k-th value. | Time O(n log n), space O(1) besides sorting
- Quickselect | Partition around a random pivot and continue only on the side with the answer. | Time O(n) on average, O(n²) worst case, space O(1)
* Min-heap of size k

last-stone-weight
? You need the largest item again and again: a heap.
- Sort each round | Sort, smash the two largest and repeat. | Time O(n² log n), space O(1) besides sorting
* Max-heap

k-closest-points-to-origin
? "K closest" is a top-k question.
- Sort everything | Sort by squared distance and take k. | Time O(n log n), space O(n)
- Quickselect | Partition by distance until the first k are fixed. | Time O(n) on average, space O(1)
* Max-heap of size k

merge-k-sorted-lists
? Several sorted inputs: always take the smallest front.
- Collect and sort | Put all values in an array and sort. | Time O(N log N) for N nodes in total, space O(N)
- One list after the other | Merge the lists into the result one by one. | Time O(N · k), space O(1)
- Min-heap of fronts | Take the smallest front and push its next node. | Time O(N log k), space O(k)
* Merge in pairs

kth-largest-element-in-a-stream
? The top k of a growing collection: a heap of fixed size.
- Sort on every add | Append and sort again. | Time O(n log n) per add, space O(n)
* Min-heap of size k

find-median-from-data-stream
? The middle of growing data: split it into two halves.
- Sort on request | Sort all numbers for each median. | Time O(n log n) per median, space O(n)
- Insert into a sorted list | Find the place by binary search, then shift. | Time O(n) per add, O(1) for the median, space O(n)
* Two heaps

flood-fill
? Spread over connected cells of one colour.
- BFS | Use a queue instead of recursion, which is safer for large images. | Time O(m · n), space O(m · n)
* DFS from the start pixel

max-area-of-island
? Flood fill that also counts.
- Union Find with sizes | Join land cells and track the largest group. | Time O(m · n · α), space O(m · n)
* DFS that returns the area

find-if-path-exists-in-graph
? Plain reachability.
- Union Find | Join the ends of every edge and compare both roots. | Time O(E · α + V), space O(V)
- DFS | Follow neighbours recursively and mark visited nodes. | Time O(V + E), space O(V + E)
* BFS from the source

is-graph-bipartite-
? Split into two groups: colour the graph with two colours.
- Try all splits | Test every assignment of nodes to two groups. | Time O(2ⱽ · E), space O(V)
- Union Find | All neighbours of a node must end up in the same group, without the node itself. | Time O((V + E) · α), space O(V)
* Two-colouring

course-schedule-ii
? An order with prerequisites: topological sort.
- DFS | Add a course after all courses that depend on it, then reverse the list. Watch for cycles. | Time O(V + E), space O(V + E)
* Kahn's algorithm

find-eventual-safe-states
? "Every path ends" means that no cycle can be reached.
- DFS from each node | Look for a cycle separately from every node. | Time O(V · (V + E)), space O(V)
- Reversed graph | Start at the nodes without outgoing edges and remove edges backwards. | Time O(V + E), space O(V + E)
* DFS with three states

shortest-path-in-binary-matrix
? Fewest steps and every step costs the same: BFS.
- DFS over all paths | Try every path and keep the shortest. | Exponential time, space O(n²)
- A* search | BFS with a priority for cells near the target. Faster in practice. | Time O(n² log n), space O(n²)
* BFS

network-delay-time
? Shortest paths with positive weights from one node: Dijkstra.
- Bellman-Ford | Relax all edges V - 1 times. It also handles negative weights. | Time O(V · E), space O(V)
- Floyd-Warshall | Compute all pairs. Simple, but more than needed. | Time O(V³), space O(V²)
* Dijkstra

cheapest-flights-within-k-stops
? A cheapest path with a limit on the number of edges: work in rounds.
- DFS over all routes | Try every route with at most k stops. | Exponential time, space O(k)
- BFS by stops | Process one flight per level and skip prices that are not better. | Time O(k · E), space O(V + E)
* Bellman-Ford with k + 1 rounds

number-of-provinces
? Count connected groups.
- DFS | Start a search from each unvisited city and count the starts. | Time O(n²), space O(n)
* Union Find

redundant-connection
? Which edge closes a cycle? Union Find notices it at once.
- DFS before each edge | Check whether both ends are already connected, then add the edge. | Time O(n²), space O(n)
* Union Find

min-stack
? An extra query in O(1): store its answer while pushing.
- Scan for the minimum | Use a normal stack and search all elements on request. | Time O(n) for getMin, space O(n)
- Second stack for minimums | Push onto it only when a value is at most the current minimum. | Time O(1) per operation, space O(n)
* Minimum stored per element

implement-queue-using-stacks
? Pouring one stack into another reverses the order.
- Pour on every push | Move everything over and back so that the oldest element stays on top. | Time O(n) for push, O(1) for pop, space O(n)
* Pour only when needed

implement-stack-using-queues
? A queue can be rotated.
- Two queues | Put the new element in the empty queue, append the other queue, and swap them. | Time O(n) for push, space O(n)
* Rotate one queue

lru-cache
? O(1) lookup and O(1) reordering: combine two structures.
- Array with time stamps | Search for the oldest entry when space is needed. | Time O(n) per operation, space O(capacity)
- Ordered map of the language | LinkedHashMap in Java or OrderedDict in Python. Short, but interviewers often want the list version. | Time O(1) per operation, space O(capacity)
* Hash map and linked list

implement-trie-prefix-tree
? Many prefix questions: share common beginnings.
- Set of words | Exact search is fast, but startsWith has to check every word. | Time O(words · length) for a prefix, space O(total letters)
* Tree of letters

subsets
? "All subsets": one decision per element.
- Extend level by level | For each number, copy all existing subsets and add the number. | Time O(n · 2ⁿ), space O(1) besides the output
- Bit masks | Each number from 0 to 2ⁿ - 1 describes one subset. | Time O(n · 2ⁿ), space O(1) besides the output
* Backtracking

subsets-ii
? All subsets with duplicates in the input: sort and skip.
- Set of results | Create all subsets and remove equal ones with a set. | Time O(n · 2ⁿ), space O(n · 2ⁿ)
* Sort and skip equal values

permutations
? "All orders": fill one position after the other.
- Insert everywhere | Put each new number into every position of the existing permutations. | Time O(n · n!), space O(n · n!)
- Swap in place | Swap each remaining element to the current position, recurse and swap back. | Time O(n · n!), space O(n) besides the output
* Backtracking with used marks

permutations-of-a-string
? All orders with repeated letters: avoid equal choices at one position.
- Set of results | Create all orders and remove duplicates with a set. | Time O(n · n!), space O(n · n!)
* Backtrack over letter counts

combination-sum
? All combinations with reuse: backtrack with a start index.
- DP over sums | Build the lists of combinations for every smaller sum first. | Exponential time and space
* Backtracking with a start index

letter-combinations-of-a-phone-number
? One independent choice per digit.
- Level by level | Extend all strings so far by each letter of the next digit. | Time O(n · 4ⁿ), space O(n · 4ⁿ)
* Backtracking

generate-parentheses
? All valid strings: never build an invalid one.
- Generate and check | Build all strings of length 2n and keep the valid ones. | Time O(n · 4ⁿ), space O(n)
- DP by size | Every result is (A)B with smaller valid parts A and B. | Time O(4ⁿ / √n), the same for space
* Backtracking with two counters

word-search
? A path in a grid that must not reuse cells: backtracking.
- DFS with a visited set | Same search, but with a separate set of used cells. | Time O(m · n · 3ᴸ), space O(L)
* DFS that marks the board

n-queens
? Place items under constraints: try, check, undo.
- All column orders | Generate permutations of columns and check the diagonals at the end. | Time O(n · n!), space O(n)
- Scan the board per queen | Backtrack, but check column and diagonals by walking. | Time O(n · n!), space O(n²)
* Backtracking with three sets

fibonacci-number
? Each value depends only on the two before it.
- Plain recursion | Follow the definition directly. | Time O(2ⁿ), space O(n)
- Recursion with memory | Store each result once. | Time O(n), space O(n)
- Matrix power | Raise a 2 x 2 matrix to the n-th power by squaring. | Time O(log n), space O(1)
* Two variables

climbing-stairs
? "How many ways" with small steps: add the ways of the previous steps.
- Plain recursion | ways(n - 1) + ways(n - 2) without memory. | Time O(2ⁿ), space O(n)
- Table | Store all values from 1 to n. | Time O(n), space O(n)
* Two variables

min-cost-climbing-stairs
? Cheapest way to a step, from one or two steps before.
- Plain recursion | Try both steps everywhere. | Time O(2ⁿ), space O(n)
- Table | Store the cheapest cost for each step. | Time O(n), space O(n)
* Two variables

house-robber
? Take or skip, and neighbours exclude each other.
- Plain recursion | Try both choices at every house. | Time O(2ⁿ), space O(n)
- Table | best[i] = max(best[i - 1], best[i - 2] + nums[i]). | Time O(n), space O(n)
* Two variables

house-robber-ii
? A circle becomes two straight problems.
- Recursion with memory | Remember for every state whether the first house was robbed. | Time O(n), space O(n)
* House Robber twice

longest-increasing-subsequence
? A subsequence may skip elements: DP, or tails with binary search.
- All subsequences | Take or skip each element. | Time O(2ⁿ), space O(n)
- DP over pairs | dp[i] = 1 + the best dp[j] of a smaller earlier value. Easy to explain first. | Time O(n²), space O(n)
* Smallest tails

word-break
? Cut a string into known pieces: does a valid cut exist before this position?
- Plain recursion | Try every dictionary word at the front. | Exponential time, space O(n)
- BFS over positions | Each position reached by a word is a node. | Time O(n · total word length), space O(n)
* DP over prefixes

decode-ways
? Count ways when one or two characters form a unit.
- Plain recursion | Take one or two digits and recurse. | Time O(2ⁿ), space O(n)
- Table | ways[i] for the first i digits. | Time O(n), space O(n)
* Two variables

unique-paths
? Count paths in a grid with two directions: add from above and left.
- Plain recursion | Go right and down from each cell. | Time O(2ᵐ⁺ⁿ), space O(m + n)
- Formula | Choose which of the m + n - 2 moves go down: a binomial coefficient. | Time O(min(m, n)), space O(1)
* One row of DP

minimum-path-sum
? Cheapest path with only right and down moves.
- Plain recursion | Try both directions from each cell. | Time O(2ᵐ⁺ⁿ), space O(m + n)
- Dijkstra | Also correct, but unnecessary as moves never go back. | Time O(m · n log(m · n)), space O(m · n)
* DP over the grid

longest-common-subsequence
? Two strings and "keep the order": a table over both prefixes.
- Plain recursion | Skip a letter in one string or the other. | Time O(2ᵐ⁺ⁿ), space O(m + n)
- Two rows | The table only needs the previous row if the length is enough. | Time O(m · n), space O(n)
* Full table

edit-distance
? Turn one string into another with three operations: a table over both prefixes.
- Plain recursion | Try insert, delete and replace at every difference. | Time O(3ᵐ⁺ⁿ), space O(m + n)
- Full table | Easier to explain, and you can trace the operations. | Time O(m · n), space O(m · n)
* One row of DP

01-knapsack
? Take or leave each item with limited capacity.
- All subsets | Try both choices for each item. | Time O(2ⁿ), space O(n)
- Greedy by value per weight | Correct only when items can be split. Here it gives wrong answers. | Time O(n log n), space O(1)
- Full table | best[i][c] for the first i items and capacity c. | Time O(items · capacity), space O(items · capacity)
* One row, going downwards

partition-equal-subset-sum
? Two equal halves means a subset with half of the total.
- All subsets | Take or leave each number. | Time O(2ⁿ), space O(n)
- Set of reachable sums | Add each number to all sums reached so far. | Time O(n · total), space O(total)
* Yes-or-no knapsack

longest-palindromic-substring
? A palindrome grows from its centre.
- Check every substring | Test each one for symmetry. | Time O(n³), space O(1)
- DP table | s[i..j] is a palindrome if the ends match and the inside is one. | Time O(n²), space O(n²)
- Manacher's algorithm | Reuses known palindromes. Good to mention, rarely expected. | Time O(n), space O(n)
* Expand around centres

palindromic-substrings
? Count palindromes: each centre gives several.
- Check every substring | Test each one for symmetry. | Time O(n³), space O(1)
- DP table | Mark every pair (i, j) that forms a palindrome. | Time O(n²), space O(n²)
* Expand around centres

valid-sudoku
? "No repeats" in several groups: one set per group.
- Three separate checks | Check all rows, then all columns, then all boxes. | Time O(3 · 81), space O(9)
- Bit masks | Use one integer with nine bits for each row, column and box. | Time O(81), space O(27)
* One pass with keys

encode-and-decode-strings
? Any separator may also occur in the data: store lengths.
- Escape the separator | Replace special characters by an escape sequence and undo it later. | Time O(total characters), space O(total characters)
* Length before the text

car-fleet
? Cars behind can only join the fleet in front: work from the front.
- Simulate time | Move all cars in small steps. Slow, and it suffers from rounding. | Time depends on the distance, space O(n)
- Stack of arrival times | Push the times from front to back and remove a car that catches up. | Time O(n log n), space O(n)
* Sort and keep the slowest time

time-based-key-value-store
? "Latest value at or before a time" on sorted data: binary search.
- Scan backwards | Walk from the newest entry until the time fits. | Time O(n) for get, space O(n)
- Sorted map per key | TreeMap.floorEntry in Java gives the entry directly. | Time O(log n) for both, space O(n)
* Binary search per key

median-of-two-sorted-arrays
? O(log) with two sorted arrays: search for the cut, not the value.
- Merge | Merge both arrays and take the middle. | Time O(m + n), space O(m + n)
- Merge only half | Walk with two pointers up to the middle. | Time O(m + n), space O(1)
* Binary search for the cut

reorder-list
? You need nodes from both ends of a one-way list.
- Array of nodes | Store all nodes and link them with two pointers. | Time O(n), space O(n)
* Split, reverse, weave

reverse-nodes-in-k-group
? Reverse a Linked List, block by block.
- Stack of size k | Push k nodes and pop them in reverse order. | Time O(n), space O(k)
- Recursion | Reverse the first k nodes and attach the result for the rest. | Time O(n), space O(n / k)
* Reverse blocks in place

subtree-of-another-tree
? Same Tree, tried at every node.
- Serialize and search | Write both trees as text with markers and look for one in the other. | Time O(m + n) with KMP, space O(m + n)
* Compare at each node

count-good-nodes-in-binary-tree
? A condition on the path from the root: pass it down.
- Collect each path | Store the path and check its maximum at every node. | Time O(n · height), space O(height)
* Pass the maximum down

construct-binary-tree-from-preorder-and-inorder-traversal
? Preorder gives the root, inorder gives the two sides.
- Search and copy | Find the root by scanning inorder and copy the parts for each call. | Time O(n²), space O(n²) worst case
* Map and index borders

serialize-and-deserialize-binary-tree
? A tree as text needs markers for empty children.
- Level order | Write the nodes level by level with markers and rebuild them with a queue. | Time O(n), space O(n)
* Preorder with markers

design-add-and-search-words-data-structure
? Prefix sharing plus a wildcard: a trie with branching.
- Words by length | Compare the pattern with every stored word of that length. | Time O(words · length) per search, space O(total letters)
* Trie with DFS

word-search-ii
? Many words on the same board: search them together.
- Word Search for each word | Run the single-word search again and again. | Time O(words · m · n · 3ᴸ), space O(L)
* Trie and board together

task-scheduler
? The most frequent task decides the length.
- Simulate with a max-heap | Run the most frequent available tasks in rounds of n + 1. | Time O(total time · log 26), space O(26)
* Count the frame

design-twitter
? The newest items from several sorted lists: merge with a heap.
- One global list | Scan from the newest tweet and keep those by followed users. Simple, and used in the code here. | Time O(all tweets) per feed, space O(tweets + follows)
* Heap over followed users

combination-sum-ii
? Each element once, with duplicates in the input: sort and skip.
- Set of results | Backtrack over all subsets and remove duplicates afterwards. | Time O(n · 2ⁿ), space O(n · 2ⁿ)
* Sort and skip equal values

palindrome-partitioning
? "All ways to cut": backtrack over the next piece.
- Prepared table | Compute first which ranges are palindromes, so each check is O(1). | Time O(n · 2ⁿ), space O(n²)
* Backtracking

pacific-atlantic-water-flow
? Many starts and few targets: search backwards from the targets.
- Search from each cell | Follow the water from every cell and see which edges it reaches. | Time O((m · n)²), space O(m · n)
* Search from the oceans

surrounded-regions
? It is easier to find what is safe than what is surrounded.
- Check each region | Flood-fill every region and test whether it touched the edge. | Time O(m · n), space O(m · n)
- Union Find | Join edge cells with one special node. | Time O(m · n · α), space O(m · n)
* Start from the edge

walls-and-gates
? Distance to the nearest of many sources: BFS from all at once.
- BFS from each room | Search for the closest gate from every room. | Time O((m · n)²), space O(m · n)
- BFS from each gate | Update a room only when the new distance is smaller. | Time O(gates · m · n), space O(m · n)
* Multi-source BFS

number-of-connected-components-in-an-undirected-graph
? Count connected groups from a list of edges.
- DFS or BFS | Build neighbour lists and count how many searches you have to start. | Time O(n + e), space O(n + e)
* Union Find

graph-valid-tree
? A tree is connected and has no cycle, so it has n - 1 edges.
- DFS | Check that no visited node is reached again and that all nodes are reached. | Time O(n + e), space O(n + e)
* Edge count and Union Find

word-ladder
? Fewest changes where every change costs the same: BFS.
- Compare all words | For each word, test every other word for one different letter. | Time O(words² · L), space O(words)
- BFS from both ends | Always extend the smaller side until both meet. | Time O(words · L² · 26), but far fewer words are visited
* BFS with letter changes

reconstruct-itinerary
? Use every edge exactly once: Eulerian path.
- Backtracking | Try destinations in order and undo dead ends. | Exponential worst case, space O(E)
* Hierholzer's algorithm

min-cost-to-connect-all-points
? Connect everything as cheaply as possible: minimum spanning tree.
- Kruskal | Sort all pairs by distance and join groups with Union Find. | Time O(n² log n), space O(n²)
* Prim's algorithm

swim-in-rising-water
? Minimise the highest point on a path.
- Dijkstra with a maximum | The cost of a path is its highest cell. Use a min-heap. | Time O(n² log n), space O(n²)
- Union Find over time | Open cells in order of height until start and end are joined. | Time O(n² · α), space O(n²)
* Binary search and BFS

alien-dictionary
? An order derived from rules: topological sort.
- DFS | Add letters after all letters that follow them, reverse the list, and watch for cycles. | Time O(total letters), space O(26²)
* Kahn's algorithm

best-time-to-buy-and-sell-stock-with-cooldown
? Decisions per day with a few states: state machine DP.
- Plain recursion | Try buy, sell or wait on each day. | Time O(2ⁿ), space O(n)
- Recursion with memory | Store the result per day and holding state. | Time O(n), space O(n)
* Three states

coin-change-ii
? Count combinations, not orders: coins in the outer loop.
- Plain recursion | Use the coin again or move to the next coin. | Exponential time, space O(amount)
- Full table | ways[i][a] with the first i coins. | Time O(amount · coins), space O(amount · coins)
* One row per coin

target-sum
? Plus or minus for each number: count ways to reach a sum.
- Backtracking | Try both signs for each number. | Time O(2ⁿ), space O(n)
- Subset sum | The plus part must add up to (total + target) / 2, so count subsets. | Time O(n · total), space O(total)
* Map of reachable sums

interleaving-string
? Two strings are consumed step by step: state (i, j).
- Plain recursion | Take the next letter from either string. | Time O(2ᵐ⁺ⁿ), space O(m + n)
- BFS over (i, j) | Visit each pair of positions once. | Time O(m · n), space O(m · n)
* One row of DP

longest-increasing-path-in-a-matrix
? Strictly increasing moves have no cycles, so results can be stored.
- DFS without memory | Explore all increasing paths from every cell. | Exponential time, space O(m · n)
- Topological order | Remove the cells without smaller neighbours layer by layer. | Time O(m · n), space O(m · n)
* DFS with memory

distinct-subsequences
? Count ways to pick t from s: a table over both prefixes.
- Plain recursion | Use or skip each letter that matches. | Time O(2ⁿ), space O(n)
- Full table | ways[i][j] for the first i and j letters. | Time O(m · n), space O(m · n)
* One row from the right

burst-balloons
? Neighbours change over time: think about the last step instead of the first.
- All orders | Try every order of bursting. | Time O(n!), space O(n)
- Recursion with memory | Store the best result per range. | Time O(n³), space O(n²)
* DP over ranges

regular-expression-matching
? Two strings and choices at each star: state (i, j).
- Plain recursion | At a star, try both skipping and using it. | Exponential time, space O(m + n)
- Recursion with memory | Store the result per pair of positions. | Time O(m · n), space O(m · n)
* Table from the back

hand-of-straights
? The smallest card has no choice: it must start a group.
- Sort and remove | Take the smallest card and search for the following ones each time. | Time O(n²), space O(n)
* Count map in sorted order

merge-triplets-to-form-target-triplet
? Taking the maximum never lowers a value, so values that are too large are never usable.
- Try all subsets | Merge every selection of triplets. | Time O(2ⁿ), space O(1)
* Filter and check each position

partition-labels
? A piece must reach the last position of each of its letters.
- Merge intervals | Each letter spans from its first to its last position. Merge overlapping spans. | Time O(n), space O(26)
* Extend to the last position

valid-parenthesis-string
? A star has three meanings: track a range instead of one count.
- Try every meaning | Replace each star in three ways. | Time O(3ⁿ), space O(n)
- DP over open counts | Store all possible numbers of open brackets after each character. | Time O(n²), space O(n)
- Two stacks | Store positions of brackets and stars, then match the leftovers. | Time O(n), space O(n)
* Lowest and highest count

meeting-rooms
? Overlap check: sort by start and compare neighbours.
- All pairs | Test every pair for an overlap. | Time O(n²), space O(1)
* Sort and compare neighbours

minimum-interval-to-include-each-query
? Queries can be answered in any order: sort them too.
- Scan for each query | Test every interval for each query. | Time O(n · q), space O(1)
- Min-heap with sorted queries | Add intervals that have started and drop those that have ended. The top is the smallest. | Time O(n log n + q log q), space O(n + q)
* Smallest interval first

powx-n
? Halve the exponent.
- Multiply n times | Far too slow for large exponents. | Time O(n), space O(1)
- Recursion | Compute the power for n / 2 and square it. | Time O(log n), space O(log n)
* Square and halve in a loop

multiply-strings
? School multiplication on digits.
- Add partial products | Multiply by one digit at a time and add the strings. | Time O(m · n), space O(m + n) per partial product
* Digit positions in an array

detect-squares
? Fix the diagonal, and the other two corners follow.
- All triples | Test every three stored points. | Time O(n³) for count, space O(n)
* Diagonal point and a count map

reverse-bits
? Take bits from one end and add them at the other.
- Through text | Convert to 32 binary digits, reverse and convert back. | Time O(32), space O(32)
- Swap in blocks | Swap halves, then bytes, and so on down to single bits with masks. | Time O(5), space O(1)
* Bit by bit

sum-of-two-integers
? Addition without plus: XOR and carry.
- Bit by bit | Add 32 single bits with a carry, as on paper. | Time O(32), space O(1)
* XOR and AND
`;

const approaches = new Map();
for (const block of TEXT.trim().split(/\n\s*\n/)) {
  const [id, ...lines] = block.split("\n");
  const entry = { cue: "", others: [], main: "" };
  for (const line of lines) {
    const text = line.slice(2);
    if (line[0] === "?") entry.cue = text;
    else if (line[0] === "*") entry.main = text;
    else {
      const [name, how, cost] = text.split(" | ");
      entry.others.push({ name, how, cost });
    }
  }
  approaches.set(id, entry);
}

module.exports = approaches;
