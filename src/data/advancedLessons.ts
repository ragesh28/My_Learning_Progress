import { frame, lane, network, sequence, STUDY_GRAPH, STUDY_TREE, WEIGHTED_GRAPH, type Demo, type Graph, type Lesson } from './visuals';

const recursion = sequence('Compute 3!', 'Calls and results', [
  ['3! asks for 2! and will multiply that answer by 3.', ['3 × 2!'], [[0, 'Waiting']]],
  ['2! asks for 1!. Stop at 1!, whose answer is 1.', ['3 × 2!', '2 × 1!', '1'], [[2, 'Base case', 'green']]],
  ['Return 1 to the waiting call. 2 × 1 = 2, then 3 × 2 = 6.', ['3 × 2 = 6'], [[0, 'Answer', 'green']]],
], 'plain');

const choose: Demo = { title: 'Choose two numbers from [1, 2, 3]', frames: [
  frame('Choose 1, then 2. You have two values, so record [1, 2].', lane('Current choice', [1, 2], [[1, 'Record', 'green']])),
  frame('Undo the choice of 2. Try 3 instead and record [1, 3].', lane('Current choice', [1, 3], [[1, 'New choice']])),
  frame('Undo both choices. Start at 2 and choose 3. You have tried every pair without repeats.', lane('All pairs', ['[1, 2]', '[1, 3]', '[2, 3]'], [[2, 'Last pair', 'green']], 'plain')),
] };

const bfs: Demo = { title: 'Visit closest nodes first from A', frames: [
  network('Visit A and put neighbors B and C in a queue.', STUDY_GRAPH, [[0, 'Start']], [0, 1], lane('Queue', ['B', 'C'], [], 'plain')),
  network('Visit B. Add D to the back. C is still next.', STUDY_GRAPH, [[1, 'Visit']], [2], lane('Queue', ['C', 'D'], [], 'plain')),
  network('Visit C. Its neighbor D is already waiting. Then visit D and add E.', STUDY_GRAPH, [[3, 'Visit D']], [4], lane('Queue', ['E'], [], 'plain')),
  network('Visit E. The queue is empty. The visit order is A, B, C, D, E.', STUDY_GRAPH, [[4, 'Last', 'green']], [], lane('Order', ['A', 'B', 'C', 'D', 'E'], [], 'plain')),
] };

const dfs: Demo = { title: 'Follow a branch before trying another', frames: [
  network('Start at A. Choose B as the first neighbor.', STUDY_GRAPH, [[0, 'Start'], [1, 'Next', 'orange']], [0]),
  network('Go deeper through B to D. From D, visit E first in this example.', STUDY_GRAPH, [[4, 'Visit E']], [0, 2, 4]),
  network('E has no new neighbor. Go back to D and visit C. C has no new neighbor either.', STUDY_GRAPH, [[2, 'Visit C', 'green']], [0, 2, 3]),
  network('Return through the path. Every node is already marked as visited.', STUDY_GRAPH, [[0, 'Done', 'green']], [], lane('Order', ['A', 'B', 'D', 'E', 'C'], [], 'plain')),
] };

function traversal(title: string, order: number[], explanations: string[]): Demo {
  return { title, frames: order.map((node, i) => network(explanations[i], STUDY_TREE, [[node, 'Visit']],
    [], lane('Visit order', order.slice(0, i + 1).map((position) => STUDY_TREE.nodes[position][0]), [], 'plain'))) };
}

const distances = (values: (string | number)[]) => lane('A · B · C · D', values, [], 'plain');
const shortest: Demo = { title: 'Find the cheapest route from A to D', frames: [
  network('Start at A with cost 0. Its direct costs are 2 to B and 5 to C.', WEIGHTED_GRAPH, [[0, 'Start']], [0, 1], distances([0, 2, 5, '∞'])),
  network('B has the lowest pending cost, 2. Through B, C drops to 3 and D gets cost 6.', WEIGHTED_GRAPH, [[1, 'Check B']], [2, 3], distances([0, 2, 3, 6])),
  network('C is now next with cost 3. C → D adds 2, so the new best cost to D is 5.', WEIGHTED_GRAPH, [[2, 'Check C']], [4], distances([0, 2, 3, 5])),
  network('D is final when selected at cost 5. The route is A → B → C → D.', WEIGHTED_GRAPH, [[3, 'Goal', 'green']], [0, 2, 4], distances([0, 2, 3, 5])),
] };
const NEGATIVE_GRAPH: Graph = {
  nodes: [['A', 17, 55], ['B', 47, 19], ['C', 81, 55]],
  edges: [[0, 2, 4], [0, 1, 2], [1, 2, -3]],
  directed: true,
};
const span: Demo = { title: 'Connect four towns with the cheapest links', frames: [
  network('Choose the cheapest available edge, B–C with cost 1.', WEIGHTED_GRAPH, [[1, 'Join'], [2, 'Join', 'green']], [2]),
  network('Add A–B with cost 2. A is now connected to the same group.', WEIGHTED_GRAPH, [[0, 'New town', 'green']], [0, 2]),
  network('Add C–D with cost 2. All four towns are connected at total cost 5.', WEIGHTED_GRAPH, [[3, 'Last town', 'green']], [0, 2, 4]),
] };
const intervals = sequence('Combine overlapping time ranges', 'Ranges in start order', [
  ['Sort by start time. [1, 3] and [2, 5] overlap because 2 comes before 3.', ['[1, 3]', '[2, 5]', '[7, 9]'], [[0, 'Current'], [1, 'Overlap', 'orange']]],
  ['Join them to get [1, 5]. [7, 9] starts after 5, so keep it separate.', ['[1, 5]', '[7, 9]'], [[0, 'Merged', 'green'], [1, 'Separate', 'orange']]],
], 'plain');
const fib = sequence('Build Fibonacci numbers from the bottom', 'Fibonacci values by index', [
  ['Start with F(0) = 0 and F(1) = 1.', [0, 1], [[1, 'Start']]],
  ['F(2) is the sum of the two stored values, 0 + 1 = 1.', [0, 1, 1], [[2, 'New value']]],
  ['Repeat the same rule. F(3) is 2 and F(4) is 3.', [0, 1, 1, 2, 3], [[4, 'Answer', 'green']]],
]);

export const ADVANCED_LESSONS: Record<string, Lesson> = {
  'tech-recursion': {
    what: 'Recursion means a function calls itself on a smaller problem.',
    how: 'Set a stopping rule first. The waiting calls get their answers back in reverse order.',
    when: 'Use it for trees, nested folders, and problems that naturally shrink into smaller versions.',
    demo: recursion,
  },
  'tech-divide-conquer': {
    what: 'Divide and conquer splits a problem into smaller problems, solves them, and joins their results.',
    how: 'Keep splitting until the small pieces are simple enough. Work back up to build the final answer.',
    when: 'Use it when the small problems can be solved on their own, such as the two halves in merge sort.',
    demo: { title: 'Find the largest of four numbers', frames: [
      frame('Split [7, 2, 9, 4] into [7, 2] and [9, 4].', lane('Left', [7, 2]), lane('Right', [9, 4])),
      frame('Find the largest number in each half. The two results are 7 and 9.', lane('Half results', [7, 9])),
      frame('Compare the two results. 9 is the largest overall.', lane('Result', [9], [[0, 'Max', 'green']])),
    ] },
  },
  'tech-backtracking': {
    what: 'Backtracking tries a choice, explores what follows, and undoes the choice before trying another.',
    how: 'Keep the choices made so far. Stop a branch when it breaks a rule or reaches an answer.',
    when: 'Use it for combinations, permutations, and searching a board under rules.',
    demo: choose,
  },
  'alg-backtracking': {
    what: 'Generating combinations means finding groups of items where order does not matter.',
    how: 'Choose only later items after each selection. When a group has enough items, record it and undo the last choice.',
    when: 'Use it to choose k items, try possible teams, or list all useful groups.',
    demo: choose,
  },
  'tech-tree-traversal': {
    what: 'Tree traversal means visiting all the nodes of a tree in a chosen order.',
    how: 'Visit the parent before, between, or after visiting its children. Another option is to visit one level at a time.',
    when: 'Use a traversal to read a tree in order, save it, or calculate a result from its children.',
    demo: { title: 'See the levels of a tree', frames: [
      network('Level 0 contains only the root, 4.', STUDY_TREE, [[0, 'Root']]),
      network('Level 1 contains the children 2 and 6.', STUDY_TREE, [[1, 'Left'], [2, 'Right', 'orange']], [0, 1]),
      network('Level 2 contains the leaves 1, 3, and 7.', STUDY_TREE, [[3, '', 'green'], [4, '', 'green'], [5, '', 'green']], [2, 3, 4]),
    ] },
  },
  'alg-inorder': {
    what: 'Inorder traversal visits the left branch, then the current node, then the right branch.',
    how: 'Apply the same order inside every branch. On a binary search tree with unique keys, the output is sorted.',
    when: 'Use it to read the keys of a binary search tree from smallest to largest.',
    demo: traversal('Left → node → right', [3, 1, 4, 0, 2, 5], [
      'Go to the far left first. Visit 1.', 'The left branch of 2 is finished. Visit 2.', 'Visit its right child, 3.',
      'The left part of the root is finished. Visit 4.', 'Visit 6 because it has no left child.', 'Finish at 7, the right child of 6.',
    ]),
  },
  'alg-preorder': {
    what: 'Preorder traversal visits the current node before its left and right branches.',
    how: 'Write the node first, then follow the left side, then the right.',
    when: 'Use it when you need to record the parent before its children, like saving the shape of a tree with empty-child markers.',
    demo: traversal('Node → left → right', [0, 1, 3, 4, 2, 5], [
      'Visit the root, 4.', 'Go left and visit 2.', 'Visit the left child of 2, which is 1.',
      'Visit its right child, 3.', 'The left side is done. Visit 6 on the right side.', 'Finish at 7.',
    ]),
  },
  'alg-postorder': {
    what: 'Postorder traversal visits both branches before the current node.',
    how: 'Finish all the work on the left and right first. Visit the parent after you have both results.',
    when: 'Use it for folder sizes, deleting child nodes first, or evaluating an expression.',
    demo: traversal('Left → right → node', [3, 4, 1, 5, 2, 0], [
      'Start at the left leaf, 1.', 'Visit its sibling, 3.', 'Both children are done. Visit their parent, 2.',
      'On the other side, visit 7 before its parent.', 'Visit its parent, 6.', 'Both branches are complete. Visit the root, 4.',
    ]),
  },
  'tech-graph-traversal': {
    what: 'Graph traversal means visiting nodes by following the connections between them.',
    how: 'Remember which nodes you have seen so a loop does not make you visit the same place forever.',
    when: 'Use it to find connected groups, see whether a route exists, or visit a grid.',
    demo: bfs,
  },
  'alg-bfs': {
    what: 'Breadth-first search visits the closest nodes first, measured in number of links.',
    how: 'Use a queue. Mark a node when you add it, then visit waiting nodes in the order they joined.',
    when: 'Use it for the shortest route when every step has the same cost, or for tree levels.',
    demo: bfs,
  },
  'alg-dfs': {
    what: 'Depth-first search follows one path as far as it can, then goes back to try another.',
    how: 'Remember visited nodes. Use a stack or function calls to return to places that still have choices.',
    when: 'Use it to explore a maze, count connected pieces, or check what a branch can reach.',
    demo: dfs,
  },
  'alg-topo-sort': {
    what: 'A topological sort puts tasks in an order that respects all their dependencies.',
    how: 'Start with a task that has no unfinished requirements. Remove it and repeat. If tasks are left and none are ready, there is a cycle.',
    when: 'Use it to order courses or build steps that depend on other work.',
    demo: sequence('Order dependent courses', 'Tasks ready to take', [
      ['A must come before B and C. Both B and C must come before D. Only A is ready.', ['A'], [[0, 'Ready']]],
      ['After taking A, B and C are ready. Take either one first.', ['B', 'C'], [[0, 'Ready'], [1, 'Ready', 'orange']]],
      ['After both B and C are done, D is ready. One valid order is A → B → C → D.', ['D'], [[0, 'Last', 'green']]],
    ], 'plain'),
  },
  'tech-shortest-path': {
    what: 'A shortest path is a route with the smallest total cost between places.',
    how: 'Choose the method based on edge costs. Use BFS for equal costs and Dijkstra when costs are never negative.',
    when: 'Use a shortest-path algorithm for the cheapest delivery route, fewest moves in a game, or lowest travel cost.',
    demo: shortest,
  },
  'alg-dijkstra': {
    what: 'Dijkstra’s algorithm finds the lowest costs from a start node when edges have no negative cost.',
    how: 'Always work on the waiting node with the smallest known cost. Update a neighbor if the route through this node is cheaper.',
    when: 'Use it for maps with positive distances or other networks with non-negative costs.',
    demo: shortest,
  },
  'alg-bellman-ford': {
    what: 'Bellman–Ford finds the lowest costs from one starting point even when some edges have negative costs.',
    how: 'Try to improve costs using every edge. Repeat up to one less pass than the number of nodes. A further improvement means a reachable negative cycle.',
    when: 'Use it when negative costs are possible and you need to detect a negative cycle.',
    demo: { title: 'Find a cheaper route through a negative edge', frames: [
      network('A can reach B for 2 and C for 4.', NEGATIVE_GRAPH, [[0, 'Start']], [0, 1], lane('Cost A · B · C', [0, 2, 4])),
      network('Try B → C. The new cost is 2 + (−3) = −1, which beats 4.', NEGATIVE_GRAPH, [[2, 'Better', 'green']], [2], lane('Cost A · B · C', [0, 2, -1])),
      network('Check all edges again. The costs do not change, so the lowest cost to C is −1.', NEGATIVE_GRAPH, [[2, 'Goal', 'green']], [1, 2], lane('Cost A · B · C', [0, 2, -1])),
    ] },
  },
  'alg-floyd-warshall': {
    what: 'Floyd–Warshall finds shortest costs between every pair of nodes.',
    how: 'Keep a grid of best costs. For each possible middle node, update any pair that gets a cheaper route through it.',
    when: 'Use it for a small graph when you need many starting and ending points.',
    demo: { title: 'Improve a route by going through B', frames: [
      frame('A → C costs 8 directly. A → B costs 2 and B → C costs 3.', lane('Direct edges', ['A→B · 2', 'B→C · 3', 'A→C · 8'], [], 'plain')),
      frame('Try B as a stop between A and C. 2 + 3 = 5, which is smaller than 8.', lane('A → B → C', [2, 3], [[1, 'Total 5', 'green']])),
      frame('Store 5 for A → C in the grid. Other pairs may improve at this step too.', lane('Costs from A', [0, 2, 5], [[2, 'Updated', 'green']])),
    ] },
  },
  'tech-spanning': {
    what: 'A minimum spanning tree connects all nodes in a connected, undirected graph for the lowest total edge cost.',
    how: 'Add useful edges without making a loop. With n nodes, the final tree has n − 1 edges.',
    when: 'Use it to connect houses with the least cable or link a group of towns at minimum total cost.',
    demo: span,
  },
  'alg-prim': {
    what: 'Prim’s algorithm grows one tree until it reaches every node.',
    how: 'Start anywhere. Always choose the lowest-cost edge that leads from the current tree to a new node.',
    when: 'Use it to connect an entire network when keeping track of edges out of one growing group is convenient.',
    demo: { title: 'Grow a cheap network starting at A', frames: [
      network('Start at A. The cheapest edge out of A is A–B, at cost 2.', WEIGHTED_GRAPH, [[0, 'Start'], [1, 'Join', 'green']], [0]),
      network('From A or B, the cheapest edge to a new town is B–C, at cost 1.', WEIGHTED_GRAPH, [[2, 'Join', 'green']], [0, 2]),
      network('C–D costs 2 and reaches the final town. The tree costs 5 in total.', WEIGHTED_GRAPH, [[3, 'Join', 'green']], [0, 2, 4]),
    ] },
  },
  'alg-kruskal': {
    what: 'Kruskal’s algorithm joins separate groups using an ordered list of edges.',
    how: 'Sort all edges by cost. Add an edge if its two ends belong to different groups. Union Find can check that quickly.',
    when: 'Use it to make a cheapest network when the input is already a list of connections.',
    demo: span,
  },
  'tech-greedy': {
    what: 'A greedy technique makes the best safe choice available at each step.',
    how: 'Find a choice you can prove does not rule out the best final answer. Then repeat that choice rule.',
    when: 'Use it for tasks such as selecting the most non-overlapping events by taking the event that ends earliest.',
    demo: sequence('Fit the most events into one room', 'Available events', [
      ['[1, 2] ends first. Take it so you leave the most time for other events.', ['[1, 4]', '[1, 2]', '[2, 3]'], [[1, 'Pick', 'green']]],
      ['The room is free at 2, so take [2, 3]. Picking the longer [1, 4] would have left room for only one event.', ['[1, 2]', '[2, 3]'], [[1, 'Pick', 'green']]],
    ], 'plain'),
  },
  'tech-intervals': {
    what: 'An interval covers a range from a start to an end.',
    how: 'Sort the ranges by start so any overlaps with the current range are easy to find.',
    when: 'Use interval patterns for calendar bookings, shifts, and time ranges.',
    demo: intervals,
  },
  'alg-merge-intervals': {
    what: 'Merging intervals turns overlapping ranges into one range that covers both.',
    how: 'Sort by start time. Compare the next start with the current end. If they overlap, keep the later end.',
    when: 'Use it to combine busy times on a calendar or clean up overlapping ranges.',
    demo: intervals,
  },
  'tech-dp': {
    what: 'Dynamic programming solves a problem by saving answers to smaller problems that come up again.',
    how: 'Decide what one stored answer means. Work out how it can be built from smaller answers and choose a starting case.',
    when: 'Use it for repeated smaller tasks, such as counting ways to climb stairs or planning what fits in a bag.',
    demo: fib,
    tip: 'Try the same recurrence as a plain recursive function, then add a cache or fill a table from small to large.',
  },
  'alg-dp-memo': {
    what: 'Memoization saves the answer each time a recursive call finishes.',
    how: 'Before doing work, check whether this input already has a saved answer. Reuse it when possible.',
    when: 'Use it when the recursive solution is easy to write and the same calls come back again.',
    demo: sequence('Reuse Fibonacci answers', 'Saved answers', [
      ['While solving F(4), a call for F(3) first needs F(2).', ['F(4)', 'F(3)', 'F(2)'], [[2, 'Solve now']]],
      ['F(2) is 1. Save it and use it to finish F(3) = 2.', ['F(2) → 1', 'F(3) → 2'], [[0, 'Cached', 'green']]],
      ['F(4) needs F(2) again. Reuse 1, then save F(4) = 3.', ['F(2) → 1', 'F(3) → 2', 'F(4) → 3'], [[0, 'Reuse'], [2, 'Save', 'green']]],
    ], 'plain'),
  },
  'alg-dp-table': {
    what: 'Tabulation starts with the smallest answers and fills a table in order.',
    how: 'Choose an order where every value you need is already in the table when you calculate the next one.',
    when: 'Use it when you can write a simple loop and want to avoid a stack of recursive calls.',
    demo: fib,
  },
  'alg-dp-knapsack': {
    what: 'In 0/1 knapsack, you choose items to get the most value without going over a weight limit.',
    how: 'For each item and capacity, compare skipping the item with taking it once and using the earlier answers for the leftover space.',
    when: 'Use it for choices with limited capacity where an item can be taken once or left behind.',
    demo: { title: 'Choose items for a bag that holds 3 kg', frames: [
      frame('Item A weighs 2 kg and is worth 4. It fits at capacities 2 and 3.', lane('Capacities', [0, 1, 2, 3]), lane('Best with A', [0, 0, 4, 4])),
      frame('Item B weighs 1 kg and is worth 3. At 3 kg you can take B plus the earlier best for 2 kg.', lane('Best with A or B', [0, 3, 4, 7], [[3, '4 + 3', 'green']])),
      frame('The best value is 7. The bag holds both items at a weight of 3 kg.', lane('Items in bag', ['A · 2 kg', 'B · 1 kg'], [], 'plain')),
    ] },
  },
  'alg-dp-lcs': {
    what: 'A common subsequence uses letters found in both strings in the same order, even if there are gaps.',
    how: 'Compare shorter prefixes in a table. A matching letter extends the answer from both shorter prefixes. Otherwise keep the better result from skipping either letter.',
    when: 'Use it to compare two versions of text or measure how much two sequences share in order.',
    demo: { title: 'Find letters shared by “CAT” and “ACT” in order', frames: [
      frame('A matches A, and C matches C, but their order is reversed across the two words.', lane('CAT', ['C', 'A', 'T']), lane('ACT', ['A', 'C', 'T'])),
      frame('Before T, the best shared subsequence has length 1. Either A or C can be that letter.', lane('Prefix answers', ['CA', 'AC'], [[0, 'Length 1', 'green']], 'plain')),
      frame('T matches T, so extend by one. “AT” and “CT” are both valid answers of length 2.', lane('Longest matches', ['AT', 'CT'], [[0, 'Length 2', 'green']], 'plain')),
    ] },
  },
  'tech-bit': {
    what: 'Bit manipulation changes or compares the zeroes and ones that make up an integer in binary.',
    how: 'AND checks which bits are on in both values. OR sets any bit that is on in either value. XOR marks bits that differ.',
    when: 'Use bits for flags, small sets, or quickly checking whether an integer is odd.',
    demo: { title: 'Use AND to tell if 6 is odd', frames: [
      frame('Write 6 as 110 in binary. The last bit tells you if it is odd.', lane('6', [1, 1, 0], [[2, 'Last bit']])),
      frame('AND with 001 keeps only that last bit. The result is 0, so 6 is even.', lane('6 & 1', [0, 0, 0], [[2, 'Even', 'green']])),
    ] },
  },
  'alg-bitmask': {
    what: 'A bitmask uses the bits of a number like a row of on/off switches.',
    how: 'Give each choice its own bit. Use OR to turn a bit on and AND to check whether it is on.',
    when: 'Use it for small sets of options or combinations of feature flags.',
    demo: { title: 'Turn on a second flag', frames: [
      frame('The bits stand for Edit, Write, and Read. Only Read is on in 001.', lane('Edit · Write · Read', [0, 0, 1], [[2, 'Read']])),
      frame('To turn on Write, OR with 010. Read stays on, and the result is 011.', lane('New flags', [0, 1, 1], [[1, 'Write on', 'green']])),
    ] },
  },
};
