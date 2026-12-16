import {
  binaryTrace, CYCLE_DEMO, FAST_SLOW_DEMO, frame, lane, OPPOSITE_DEMO, READ_WRITE_DEMO, SEPARATE_DEMO,
  sequence, THREE_SUM_DEMO, type Demo, type Lesson,
} from './visuals';

const values = [2, 4, 6, 8, 10, 12, 14];
const linear = sequence('Find 8 one item at a time', 'Array', [
  ['Check 6. It is different from 8, so move one slot right.', [6, 3, 8, 1], [[0, 'Check']]],
  ['Check 3. It is different from 8 too.', [6, 3, 8, 1], [[1, 'Check']]],
  ['Check 8. You found it at index 2 after three checks.', [6, 3, 8, 1], [[2, 'Found', 'green']]],
]);
const binary = sequence('Find 12 in a sorted array', 'Sorted array', binaryTrace(values, 12).map(
  ({ mid, value, direction }) => [
    direction === 'found' ? '12 is the middle value now. You found it at index 5.' :
      `Check the middle value ${value}. 12 is larger, so keep the right half.`,
    values,
    [[mid, direction === 'found' ? 'Found' : 'Middle', direction === 'found' ? 'green' : 'blue']],
  ],
));

const bubble = sequence('Sort [4, 2, 3]', 'Array', [
  ['Compare adjacent values 4 and 2. They are in the wrong order.', [4, 2, 3], [[0, 'Compare'], [1, 'Compare', 'orange']]],
  ['Swap them. Next, compare 4 and 3.', [2, 4, 3], [[1, 'Compare'], [2, 'Compare', 'orange']]],
  ['Swap again. 4 has moved all the way to its final spot.', [2, 3, 4], [[2, 'Settled', 'green']]],
  ['Make another pass over 2 and 3. There are no swaps, so the sort is done.', [2, 3, 4], [[0, 'Check'], [1, 'Check', 'orange']]],
]);
const merge: Demo = { title: 'Split and merge [4, 1, 3, 2]', frames: [
  frame('Split the list into two smaller lists.', lane('Left', [4, 1]), lane('Right', [3, 2])),
  frame('Split each pair into single-item lists. Merge each pair in sorted order.', lane('Left sorted', [1, 4]), lane('Right sorted', [2, 3])),
  frame('Compare the first unused item in each half. Move the smaller one to the output.', lane('Left', [1, 4], [[1, 'Next']]), lane('Right', [2, 3], [[0, 'Next', 'orange']]), lane('Output', [1], [], 'plain')),
  frame('Take 2 and 3, then add the leftover 4. The full list is sorted.', lane('Output', [1, 2, 3, 4], [[3, 'Last', 'green']], 'plain')),
] };
const fixed = sequence('Find the largest sum of two neighbors', 'Array', [
  ['The first window is [2, 1]. Its sum is 3.', [2, 1, 5, 3], [[0, 'Left'], [1, 'Right', 'orange']]],
  ['Move the window one slot. Subtract 2 and add 5. The sum is now 6.', [2, 1, 5, 3], [[1, 'Left'], [2, 'Right', 'orange']]],
  ['Subtract 1 and add 3. [5, 3] has sum 8, the best seen.', [2, 1, 5, 3], [[2, 'Left'], [3, 'Right', 'green']]],
]);
const variable = sequence('Find the longest part with no repeated letter', 'Text', [
  ['Grow the window across A and B. “AB” has two different letters.', ['A', 'B', 'B', 'C', 'D'], [[0, 'Left'], [1, 'Right', 'orange']]],
  ['Add the next B. “ABB” has a repeated B, so move Left until only one B remains.', ['A', 'B', 'B', 'C', 'D'], [[0, 'Left'], [2, 'Repeat', 'orange']]],
  ['The window now holds the second B. Grow it by adding C.', ['A', 'B', 'B', 'C', 'D'], [[2, 'Left'], [3, 'Right', 'orange']]],
  ['Add D. “BCD” is valid and is the longest window, with three letters.', ['A', 'B', 'B', 'C', 'D'], [[2, 'Left'], [4, 'Right', 'green']]],
]);
const prefix: Demo = { title: 'Find the sum from index 1 through 3', frames: [
  frame('Write a running total starting with a zero before any items.', lane('Input', [2, 4, 1, 3]), lane('Prefix totals', [0, 2, 6, 7, 10])),
  frame('Prefix[4] includes 2 + 4 + 1 + 3. Prefix[1] includes only the first 2.', lane('Prefix totals', [0, 2, 6, 7, 10], [[1, 'Subtract this'], [4, 'Total', 'orange']])),
  frame('10 − 2 = 8. That leaves the sum of [4, 1, 3].', lane('Input', [2, 4, 1, 3], [[1, 'Start'], [3, 'End', 'green']])),
] };
const monotonicStack: Demo = { title: 'Find the next warmer day', frames: [
  frame('Put day 0 (70°) and then cooler day 1 (68°) on the stack. Both are waiting for a warmer day.',
    lane('Temperatures', [70, 68, 72, 71], [[1, 'Day 1']]), lane('Waiting days', [0, 1], [], 'plain')),
  frame('Day 2 is 72°. Pop day 1, then day 0. Both have found their next warmer day.',
    lane('Temperatures', [70, 68, 72, 71], [[2, 'Warmer', 'green']]), lane('Days waited', [2, 1, '·', '·'])),
  frame('Push day 2, then cooler day 3. The input ends, so these days have no warmer day ahead.',
    lane('Days waited', [2, 1, 0, 0])),
] };

export const PATTERN_LESSONS: Record<string, Lesson> = {
  'alg-root': {
    what: 'An algorithm is a set of steps that solves a problem. A technique is a plan you can reuse in many algorithms.',
    how: 'Start with the result you need. Choose a way to store the input, then pick steps that move toward the result.',
    when: 'Search to find something, sort to put items in order, or follow links to explore a map.',
    demo: linear,
  },
  'tech-foundations': {
    what: 'Time complexity and space complexity describe how work and memory grow as an input gets bigger.',
    how: 'Count repeated work and extra storage. If a loop visits each item once, doubling the input roughly doubles its work.',
    when: 'Use complexity to compare ways to solve the same problem.',
    demo: sequence('Compare work as the list grows', 'Items', [
      ['A full scan of four items makes up to four checks.', [1, 2, 3, 4], [[3, '4 checks']]],
      ['A full scan of eight items makes up to eight checks. It can use the same one index variable.', [1, 2, 3, 4, 5, 6, 7, 8], [[7, '8 checks', 'green']]],
    ]),
  },
  'alg-big-o': {
    what: 'Big O describes an upper bound on how quickly work grows. It helps you compare programs as the input gets large.',
    how: 'Look at the fastest-growing part of the work. For 2n + 3 steps, that part grows in proportion to n, so the bound is O(n).',
    when: 'Use it to tell a single scan apart from a repeated scan inside another loop.',
    demo: sequence('Count pairs in a growing grid', 'Comparisons by row', [
      ['With 2 items, a loop that compares every item with every item does 2 × 2 = 4 checks.', ['2 checks', '2 checks']],
      ['With 4 items, it does 4 × 4 = 16 checks. The work grows as n squared, or O(n²).',
        ['4 checks', '4 checks', '4 checks', '4 checks'], [[3, '16 total', 'green']]],
    ], 'plain'),
  },
  'tech-searching': {
    what: 'Searching means finding an item or showing that it is missing.',
    how: 'A plain scan reads each item. A sorted list lets you use the order to rule out whole groups of values.',
    when: 'Use a scan for unsorted input. Try binary search when the numbers are sorted and you can jump by index.',
    demo: binary,
  },
  'alg-linear-search': {
    what: 'Linear search looks at values one by one until it finds the target or reaches the end.',
    how: 'Start at index 0. If the current value does not match, move one slot forward.',
    when: 'Use it on a small or unsorted collection, such as a list of unsorted scores.',
    demo: linear,
  },
  'alg-binary-search': {
    what: 'Binary search finds a target in sorted data by cutting the remaining search area roughly in half each time.',
    how: 'Check the middle value. If the target is larger, keep the right side. If the target is smaller, keep the left side.',
    when: 'Use it when an array is already sorted and the problem asks you to find a value or a boundary.',
    demo: binary,
    tip: 'A plain loop needs only the left, right, and middle indexes, so its extra space is O(1).',
  },
  'alg-jump-search': {
    what: 'Jump search looks for a target in a sorted array by hopping in fixed-size blocks.',
    how: 'Check each block’s last value until it is at least the target. Then scan that block from the start.',
    when: 'Use it to see how block checks save comparisons. A block size near the square root of the array length balances the two kinds of work.',
    demo: sequence('Find 10 with jumps of 3', 'Sorted array', [
      ['Check the end of the first block at index 2. 6 is below 10.', [2, 4, 6, 8, 10, 12, 14, 16, 18], [[2, 'Block end']]],
      ['Jump to index 5. 12 is above 10, so check the previous three slots.', [2, 4, 6, 8, 10, 12, 14, 16, 18], [[5, 'Block end', 'orange']]],
      ['Scan from index 3. After 8, you find 10 at index 4.', [2, 4, 6, 8, 10, 12, 14, 16, 18], [[4, 'Found', 'green']]],
    ]),
  },
  'tech-binary-variations': {
    what: 'Binary search can find the first position that passes a test, even when more than one position passes.',
    how: 'Write a test that goes from false to true in order. When the middle passes, keep looking for an earlier pass.',
    when: 'Look for a first or last match, a boundary around duplicates, or the smallest answer that works.',
    demo: sequence('Find the first 4', 'Sorted array', [
      ['At index 2, the middle value is 4. Save it and continue left.', [1, 4, 4, 4, 7], [[2, 'Match']]],
      ['Index 0 holds 1, so the first 4 must be to the right.', [1, 4, 4, 4, 7], [[0, 'Too small', 'orange']]],
      ['Index 1 holds 4. The search has checked all earlier possibilities.', [1, 4, 4, 4, 7], [[1, 'First match', 'green']]],
    ]),
  },
  'alg-binary-bounds': {
    what: 'The lower bound is the first slot with a value at least as large as the target. The upper bound is the first slot with a strictly larger value.',
    how: 'Run the same boundary search twice. Change the test from “at least” to “larger than”. Use the end of the list if no value passes.',
    when: 'Use the two bounds to find where a value would be inserted or to count all copies of a value.',
    demo: sequence('Count the copies of 4', 'Sorted array', [
      ['The first value at least 4 is at index 1. That is the lower bound.', [1, 4, 4, 4, 7], [[1, 'Lower bound']]],
      ['The first value larger than 4 is 7 at index 4. That is the upper bound.', [1, 4, 4, 4, 7], [[1, 'Lower bound'], [4, 'Upper bound', 'orange']]],
      ['The difference is 4 − 1 = 3. There are three copies of 4.', [1, 4, 4, 4, 7], [[2, 'Three copies', 'green']]],
    ]),
  },
  'alg-binary-rotated': {
    what: 'A rotated sorted array moves some items from one end to the other, like cutting a sorted deck of cards.',
    how: 'For distinct values, at least one half at the middle is sorted. Check whether the target could be inside that half before choosing where to go.',
    when: 'Use it when the input was sorted and then moved around at a single pivot.',
    demo: sequence('Find 2 after a rotation', 'Rotated array', [
      ['Check the middle value, 7. The left half [4, 5, 6, 7] is sorted and cannot contain 2.', [4, 5, 6, 7, 0, 1, 2], [[3, 'Middle']]],
      ['Search indexes 4 through 6. The middle value is 1, so move right.', [4, 5, 6, 7, 0, 1, 2], [[5, 'Middle']]],
      ['Index 6 contains 2.', [4, 5, 6, 7, 0, 1, 2], [[6, 'Found', 'green']]],
    ]),
  },
  'alg-binary-answer': {
    what: 'Binary search on the answer guesses a value, checks whether it works, and narrows the guesses.',
    how: 'The test must stay true after some point, or stay false after some point. Search at that boundary.',
    when: 'Use it for the smallest speed, time, or capacity that meets a rule.',
    demo: sequence('Find the smallest bag that fits 4 liters', 'Candidate capacities', [
      ['Try the middle capacity, 3. It fails, so remove 3 and everything smaller.', [1, 2, 3, 4, 5], [[2, 'Too small', 'orange']]],
      ['Try 4. It works. Every smaller capacity has already been ruled out.', [1, 2, 3, 4, 5], [[3, 'First that works', 'green']]],
    ]),
  },
  'tech-sorting': {
    what: 'Sorting puts values in a chosen order, such as smallest to largest.',
    how: 'Some sorts compare neighbors. Others split the data into smaller pieces and put them back together.',
    when: 'Sorting can make duplicate checks, grouping, binary search, and pair searches easier.',
    demo: merge,
  },
  'alg-bubble-sort': {
    what: 'Bubble sort repeatedly swaps neighbors that are out of order.',
    how: 'Walk over the list left to right. After a pass, the largest remaining value is at the end.',
    when: 'Use it to learn how swaps work on tiny lists. Its worst-case work grows as O(n²).',
    demo: bubble,
  },
  'alg-selection-sort': {
    what: 'Selection sort picks the smallest remaining value and puts it in the next slot.',
    how: 'Scan the unsorted part to find its minimum. Swap that item into the first unsorted position.',
    when: 'Use it to learn the difference between comparisons and swaps. It does few swaps but still scans many pairs.',
    demo: sequence('Select a new minimum each pass', 'Array', [
      ['Scan [5, 2, 4, 1] and find 1 at index 3.', [5, 2, 4, 1], [[3, 'Smallest']]],
      ['Swap 1 with 5. Start the next scan at index 1.', [1, 2, 4, 5], [[0, 'Placed', 'green'], [1, 'Next scan']]],
      ['2, then 4, are already in their right spots. The list is sorted.', [1, 2, 4, 5], [[3, 'Done', 'green']]],
    ]),
  },
  'alg-insertion-sort': {
    what: 'Insertion sort builds a sorted part on the left, one item at a time.',
    how: 'Take the next value. Shift larger items to the right and put the value in the gap.',
    when: 'Use it for small or nearly sorted lists, like putting a new card into an ordered hand.',
    demo: sequence('Insert 2 into the sorted part', 'Array', [
      ['The first two items, 1 and 4, are already sorted. Pick up 2.', [1, 4, 2, 5], [[2, 'Insert', 'orange']]],
      ['Move 4 one spot right and leave a gap at index 1.', [1, '·', 4, 5], [[1, 'Gap']]],
      ['Put 2 into the gap. 5 is already in order after it.', [1, 2, 4, 5], [[1, 'Placed', 'green']]],
    ]),
  },
  'alg-merge-sort': {
    what: 'Merge sort sorts smaller halves first, then joins them in order.',
    how: 'Split until each part has one item. Compare the first unused item of each sorted part as you merge.',
    when: 'Use it when you need steady O(n log n) work or a sort that can keep equal items in their original order.',
    demo: merge,
  },
  'alg-quick-sort': {
    what: 'Quicksort chooses a value called a pivot and puts smaller and larger values on different sides.',
    how: 'Rearrange the items around the pivot. Then repeat on each side until there is at most one item left.',
    when: 'Use it for fast average sorting. Choosing an unlucky pivot every time can make the work grow as O(n²).',
    demo: sequence('Partition a short list', 'Array', [
      ['Pick 3 as the pivot.', [5, 1, 4, 2, 3], [[4, 'Pivot', 'orange']]],
      ['Put 1 and 2 to its left and 5 and 4 to its right. 3 is in its final position.', [1, 2, 3, 5, 4], [[2, 'Placed', 'green']]],
      ['Sort the two small sides. The right side becomes [4, 5].', [1, 2, 3, 4, 5], [[3, 'Sorted side'], [4, 'Sorted side', 'green']]],
    ]),
  },
  'alg-heap-sort': {
    what: 'Heap sort uses a max-heap to move the largest remaining value to the end of the array.',
    how: 'Build a max-heap. Swap the root with the last unsorted item, shrink the heap, and fix the root.',
    when: 'Use it to study an in-place sort with O(n log n) worst-case work.',
    demo: sequence('Sort using the heap at the front', 'Heap array', [
      ['The max-heap [5, 4, 2, 1] has 5 at index 0.', [5, 4, 2, 1], [[0, 'Max']]],
      ['Swap 5 to the end. Move 4 to the root of the smaller heap.', [4, 1, 2, 5], [[0, 'Next max'], [3, 'Settled', 'green']]],
      ['Place 4 next, then 2. The completed array is sorted.', [1, 2, 4, 5], [[0, 'Sorted', 'green']]],
    ]),
  },
  'tech-two-pointers': {
    what: 'Two Pointers keeps track of two useful positions. In a Python list, both positions can be index variables.',
    how: 'Choose a rule for moving the positions. For a sorted pair search, a small sum moves Left forward and a large sum moves Right back.',
    when: 'Look for a sorted pair, matching opposite ends, removing items in place, comparing two sequences, or a middle node or loop in a linked list.',
    demo: OPPOSITE_DEMO,
    tip: 'A pair-by-pair search can take O(n²). On an already sorted array, this pair search takes O(n) time and O(1) extra space. Before using it, ask what you will track, when each pointer moves, and why the move cannot skip a valid answer.',
  },
  'alg-2p-opposite': {
    what: 'Start at opposite ends and move inward. Every move should rule out work safely.',
    how: 'For a target sum in sorted data, increase the smaller value if the sum is too low. Lower the larger value if the sum is too high.',
    when: 'Try it for sorted Two Sum, palindromes, and reversing a list. The pointer rule changes with the problem.',
    demo: OPPOSITE_DEMO,
  },
  'alg-2p-readwrite': {
    what: 'One pointer reads the input. The other marks where you have written the items you want to keep.',
    how: 'Read advances through every item. Write moves only when you keep an item.',
    when: 'Use it to move zeroes, remove unwanted values, or remove duplicates from a sorted list.',
    demo: READ_WRITE_DEMO,
  },
  'alg-2p-fastslow': {
    what: 'Two pointers follow the same chain at different speeds.',
    how: 'Move Slow one link and Fast two links each turn. When Fast reaches the end, Slow has covered about half as much ground.',
    when: 'Use it for the middle of a linked list. On a list with a loop, the different speeds also let you detect a cycle.',
    demo: FAST_SLOW_DEMO,
  },
  'alg-floyd-cycle': {
    what: 'Floyd’s algorithm detects a loop by moving two pointers through the same list at different speeds.',
    how: 'Move Slow one link and Fast two. If they meet after moving, there is a loop. If Fast reaches the end, there is no loop.',
    when: 'Use it to find a cycle without storing a set of all the nodes you visited.',
    demo: CYCLE_DEMO,
  },
  'alg-2p-separate': {
    what: 'Keep one position in each of two lists or strings.',
    how: 'Compare the two current items. In a merge, copy the smaller one and advance its pointer.',
    when: 'Use it to merge sorted lists, find their shared values, or check if one word’s letters appear in order in another.',
    demo: SEPARATE_DEMO,
  },
  'alg-2p-sorting': {
    what: 'Sort first, then use two pointers to finish a group of three or four values.',
    how: 'For 3Sum, fix one value and search for the other two. For 4Sum, fix two values and search for the final pair.',
    when: 'Use it when the problem asks for groups that add to a target. Skip repeated values when the result must be unique.',
    demo: THREE_SUM_DEMO,
  },
  'tech-sliding-window': {
    what: 'A sliding window keeps track of a continuous part of a list or string.',
    how: 'Move the right end to add an item. Move the left end to remove an item. Update the count or sum as the edges move.',
    when: 'Use it for tasks about neighboring items, like the highest total in three days or the longest part without repeats.',
    demo: fixed,
  },
  'alg-sw-fixed': {
    what: 'A fixed window keeps the same number of items while it slides.',
    how: 'When the window moves one step, remove the first item and add the next item.',
    when: 'Use it when the question tells you exactly how many neighboring items to keep.',
    demo: fixed,
  },
  'alg-sw-variable': {
    what: 'A variable window grows and shrinks to follow a rule.',
    how: 'Grow from the right. If the rule breaks, move the left edge until the window is valid again.',
    when: 'Try it for the longest substring with no repeated letters.',
    demo: variable,
    tip: 'Check that moving the edges can restore the rule. A simple sum window can fail if negative values are allowed.',
  },
  'tech-prefix-subarray': {
    what: 'A subarray is a continuous part of an array. Prefix totals let you measure parts quickly.',
    how: 'Keep the total from the start up to each boundary. Subtract two totals to get the sum between those boundaries.',
    when: 'Use prefix totals when the question asks for several range sums. Try Kadane’s algorithm for a single largest subarray sum.',
    demo: prefix,
  },
  'alg-prefix-sum': {
    what: 'A prefix sum stores the running total before each position.',
    how: 'Start with a zero. After adding each item, write down the new total. A range sum is the end total minus the start total.',
    when: 'Use it when you need many sums from the same list and the values stay fixed.',
    demo: prefix,
  },
  'alg-kadane': {
    what: 'Kadane’s algorithm finds the continuous part of a list with the largest sum.',
    how: 'At each value, choose whether it is better to extend the old part or start fresh at this value.',
    when: 'Use it for maximum subarray sum, including lists with negative values.',
    demo: sequence('Find the best run of numbers', 'Array', [
      ['Start at −2. The best sum ending here is −2.', [-2, 4, -1, 3], [[0, 'Current']]],
      ['At 4, starting fresh is better than adding it to −2. The best sum is 4.', [-2, 4, -1, 3], [[1, 'Restart', 'orange']]],
      ['Adding −1 gives 3. Adding the final 3 gives 6, the best overall sum.', [-2, 4, -1, 3], [[1, 'Start'], [3, 'Best end', 'green']]],
    ]),
  },
  'tech-monotonic': {
    what: 'A monotonic stack or queue keeps useful candidates in increasing or decreasing order.',
    how: 'When a new item makes an old candidate useless, take the old one out. The order makes it easy to find the next useful item.',
    when: 'Use a stack for the next larger neighbor and a deque for the maximum inside a moving window.',
    demo: monotonicStack,
  },
  'alg-mono-stack': {
    what: 'A monotonic stack keeps its items in order from bottom to top.',
    how: 'Pop items from the top while they break the chosen order. Then push the new item.',
    when: 'Use it for next greater or smaller values, warmer days, or rectangle heights.',
    demo: monotonicStack,
  },
  'alg-mono-queue': {
    what: 'A monotonic queue keeps the best window candidate at the front of a deque.',
    how: 'Remove expired indexes from the front. Remove smaller candidates from the back before adding a larger value.',
    when: 'Use it to find the maximum in each window of a fixed size in one pass.',
    demo: { title: 'Find the maximum in each window of 3', frames: [
      frame('The first window is [4, 2, 3]. Adding 3 removes 2 from the back, since 3 is bigger and lasts longer.',
        lane('Array', [4, 2, 3, 1], [[0, 'Left'], [2, 'Right', 'orange']]), lane('Deque values', [4, 3])),
      frame('Slide right. Index 0 leaves the window, so remove 4 from the front. Add 1 behind 3.',
        lane('Array', [4, 2, 3, 1], [[1, 'Left'], [3, 'Right', 'orange']]), lane('Deque values', [3, 1])),
      frame('Read the front after each slide. The maxima are 4 and 3.', lane('Results', [4, 3], [[1, 'Second max', 'green']])),
    ] },
  },
  'alg-list-reversal': {
    what: 'Linked list reversal changes each next link to point the other way.',
    how: 'Save the next node, reverse the current link, then walk to the saved node. The last node becomes the new head.',
    when: 'Use it to reverse a list in place with just a few node references.',
    demo: { title: 'Reverse the links 1 → 2 → 3', frames: [
      frame('Start at node 1. Save node 2 before changing the next link.', lane('Still to visit', [1, 2, 3], [[0, 'Current'], [1, 'Saved next', 'orange']], 'chain')),
      frame('Point 1 to nothing. Move to 2 and link it back to 1.', lane('Reversed', [2, 1], [[0, 'New front']], 'chain'), lane('Still to visit', [3], [], 'chain')),
      frame('Link 3 to 2. The new head is 3 and the list now runs backward.', lane('Reversed', [3, 2, 1], [[0, 'Head', 'green']], 'chain')),
    ] },
  },
  'alg-matrix-traversal': {
    what: 'Matrix traversal visits the cells of a grid in a chosen order.',
    how: 'Walk row by row for a scan. For a spiral, follow the outside edge, shrink it, and repeat.',
    when: 'Use it for grid searches, reading spreadsheet cells, or visiting a game board.',
    demo: { title: 'Read a 2 by 3 grid in spiral order', frames: [
      frame('Walk across the top edge from 1 to 3.', lane('Top', [1, 2, 3], [[2, 'Turn']]), lane('Bottom', [4, 5, 6])),
      frame('Go down the right edge to 6. The top row is already visited.', lane('Top', [1, 2, 3]), lane('Bottom', [4, 5, 6], [[2, 'Turn', 'orange']])),
      frame('Finish across the bottom from right to left. The result is [1, 2, 3, 6, 5, 4].', lane('Result', [1, 2, 3, 6, 5, 4], [[5, 'Last', 'green']])),
    ] },
  },
  'tech-hashing': {
    what: 'Hashing turns a key into a number that helps a table decide where to look for it.',
    how: 'Compute a bucket index from the key. If two keys land in the same bucket, the table still checks which exact key matches.',
    when: 'Use a hash map or set for counts, fast lookups, and tracking what you have seen.',
    demo: sequence('Put keys in three buckets', 'Bucket contents', [
      ['For this example, take the remainder after dividing by 3. Key 4 goes to bucket 1.', ['empty', '4', 'empty'], [[1, '4 mod 3 = 1']]],
      ['Key 7 also goes to bucket 1. Keep both keys together in this example.', ['empty', '4, 7', 'empty'], [[1, 'Collision', 'orange']]],
      ['Looking up 7 goes to bucket 1 and checks the actual keys there.', ['empty', '4, 7', 'empty'], [[1, 'Find 7', 'green']]],
    ]),
  },
};
