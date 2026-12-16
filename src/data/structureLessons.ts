import { frame, lane, network, sequence, STUDY_GRAPH, STUDY_TREE, type Lesson } from './visuals';

const array = sequence('Read and update a numbered slot', 'Python list', [
  ['The list contains 7, 12 and 19. Python starts counting positions at 0.', [7, 12, 19], [[0, 'Index 0']]],
  ['Read a[1]. The number at index 1 is 12, so you can go straight there.', [7, 12, 19], [[1, 'Read']]],
  ['Set a[1] to 15. Only this slot changes.', [7, 15, 19], [[1, 'Update', 'green']]],
  ['Append 24. The new value goes at index 3.', [7, 15, 19, 24], [[3, 'Append', 'green']]],
]);

const linked = sequence('Insert a node between 4 and 9', 'Next links', [
  ['Start at the first node. Follow its next link to reach 9.', [4, 9, 12], [[0, 'Head'], [1, 'Next', 'orange']]],
  ['Set the new node 7 to point to 9, then make 4 point to 7.', [4, 7, 9, 12], [[1, 'New', 'green']]],
  ['Walking through next links now visits 4, 7, 9 and 12.', [4, 7, 9, 12], [[3, 'Tail']]],
], 'chain');

const searchTree = { title: 'Find 3 in a search tree', frames: [
  network('Start at 4. Since 3 is smaller than 4, follow the left branch.', STUDY_TREE, [[0, 'Check']]),
  network('Now check 2. Since 3 is larger than 2, follow its right branch.', STUDY_TREE, [[1, 'Check']], [0]),
  network('This node holds 3. Only three nodes needed a comparison.', STUDY_TREE, [[4, 'Found', 'green']], [0, 3]),
] };

const heapGraph = {
  nodes: [['2', 50, 17], ['6', 27, 51], ['5', 73, 51], ['9', 14, 86], ['8', 39, 86]] as const,
  edges: [[0, 1], [0, 2], [1, 3], [1, 4]] as const,
};
const afterPop = {
  nodes: [['5', 50, 17], ['6', 27, 51], ['8', 73, 51], ['9', 14, 86]] as const,
  edges: [[0, 1], [0, 2], [1, 3]] as const,
};
const heap = { title: 'Take the smallest item from a min-heap', frames: [
  network('The smallest item is at the top. The rule is that each parent is no larger than its children.', heapGraph, [[0, 'Min', 'green']]),
  network('Remove 2 and move the last item, 8, to its place. The rule breaks because 5 is smaller.', {
    ...afterPop, nodes: [['8', 50, 17], ['6', 27, 51], ['5', 73, 51], ['9', 14, 86]],
  }, [[0, 'Move down'], [2, 'Smaller child', 'orange']]),
  network('Swap 8 with 5, the smaller child. The rule holds again and 5 is the new minimum.', afterPop, [[0, 'New min', 'green']], [1]),
] };

export const STRUCTURE_LESSONS: Record<string, Lesson> = {
  'ds-root': {
    what: 'A data structure is a way to organize information so you can find or change it.',
    how: 'Choose the layout based on the operation you do most. An array can jump to a known position. A hash map can look up a name.',
    when: 'Think of numbered cinema seats, phone contacts, a queue at a counter, or a folder tree.',
    demo: { title: 'Look up the same information in two ways', frames: [
      frame('A list works well if you know the position. Jump straight to item 1 to find Bo.', lane('Names by index', ['Ana', 'Bo', 'Kai'], [[1, 'Index 1']])),
      frame('A map works well if you know the name. Look up Bo to get the phone number.', lane('Contacts by name', ['Ana → 14', 'Bo → 28', 'Kai → 33'], [[1, 'Key Bo', 'green']], 'plain')),
    ] },
  },
  'ds-linear': {
    what: 'Items in a linear structure follow one order, like books in a row.',
    how: 'You can move from one item to the next. The structure decides where you can add and remove items quickly.',
    when: 'Arrays, linked lists, stacks, and queues all keep an order.',
    demo: array,
  },
  'ds-array': {
    what: 'An array stores values in numbered slots. A Python list acts like an array that can grow.',
    how: 'An index gives you one slot directly. Inserting near the start can shift all the values to its right.',
    when: 'Use a list for scores, items on a shelf, or any collection you often read by position.',
    demo: array,
  },
  'ds-string': {
    what: 'A string is a row of characters, such as the letters in a word.',
    how: 'Read characters by index or take a slice. In Python, changing text means making a new string.',
    when: 'Use strings for names, search terms, and problems about letters or words.',
    demo: sequence('Read a slice of a word', 'Text', [
      ['In “CODE”, C is at index 0 and O is at index 1.', ['C', 'O', 'D', 'E'], [[1, 'Index 1']]],
      ['The slice text[1:3] starts at 1 and stops before 3.', ['C', 'O', 'D', 'E'], [[1, 'Start'], [2, 'Last kept', 'orange']]],
      ['The new string is “OD”. The original “CODE” still exists.', ['O', 'D'], [[0, 'New string', 'green']]],
    ]),
  },
  'ds-matrix': {
    what: 'A matrix is a grid of values. Give each cell a row number and a column number.',
    how: 'In a Python list of lists, grid[row][column] picks the row first and then a slot in it.',
    when: 'Use a grid for seats in a theatre, a game board, or a map made of squares.',
    demo: { title: 'Find and update a cell', frames: [
      frame('First choose row 1, the second row.', lane('Row 0', [2, 4, 6]), lane('Row 1', [8, 10, 12], [[0, 'Selected row']])),
      frame('Then choose column 2. grid[1][2] is 12.', lane('Row 0', [2, 4, 6]), lane('Row 1', [8, 10, 12], [[2, 'Column 2']])),
      frame('Set grid[1][2] to 14. All other cells stay in place.', lane('Row 0', [2, 4, 6]), lane('Row 1', [8, 10, 14], [[2, 'Updated', 'green']])),
    ] },
  },
  'ds-linked-list': {
    what: 'A linked list is a chain. Each item lives in a node that stores a value and a link.',
    how: 'Start at the head and follow links. If you already have the right nodes, an insertion only changes a few links.',
    when: 'Use a chain when you often rearrange nearby items, like tracks in a playlist.',
    demo: linked,
  },
  'ds-singly-ll': {
    what: 'Every node has one link. It points to the next node.',
    how: 'To insert after a node, first point the new node at the old next node. Then point the current node at the new one.',
    when: 'Use a singly linked list when you only need to walk forward.',
    demo: linked,
  },
  'ds-doubly-ll': {
    what: 'Each node has a next link and a previous link so you can walk both ways.',
    how: 'When removing a node, reconnect both neighbors to each other.',
    when: 'Use it for a playlist with Next and Previous or a cache that moves items to the front.',
    demo: sequence('Remove the middle node', 'Next and previous links', [
      ['Node 7 knows its previous node 4 and its next node 9.', [4, 7, 9], [[1, 'Remove', 'orange']]],
      ['Set 4.next to 9 and 9.prev to 4. Node 7 is no longer in the list.', [4, 9], [[0, 'Previous'], [1, 'Next', 'green']]],
    ], 'double'),
  },
  'ds-stack': {
    what: 'A stack works like a pile of plates. The last item you put on is the first one you take off.',
    how: 'Push to add at the top, pop to remove the top, and peek to see it.',
    when: 'Use a stack for undo history, matching brackets, or following a path and then returning.',
    demo: sequence('Undo the latest action', 'Bottom to top', [
      ['Push “write” and then “paste”. The newest action is at the top.', ['write', 'paste'], [[1, 'Top']]],
      ['Push “format”. It becomes the new top.', ['write', 'paste', 'format'], [[2, 'Push', 'green']]],
      ['Undo pops “format”. “paste” is now the top.', ['write', 'paste'], [[1, 'Top']]],
    ], 'plain'),
  },
  'ds-queue': {
    what: 'A queue works like a line at a counter. The first item added is the first one handled.',
    how: 'Add items at the back and remove them from the front. In Python, collections.deque supports both quickly.',
    when: 'Use a queue for print jobs, customer requests, or visiting nearby graph nodes first.',
    demo: sequence('Serve print jobs in order', 'Front to back', [
      ['Jobs A and B are waiting. A arrived first.', ['A', 'B'], [[0, 'Front']]],
      ['Job C joins at the back.', ['A', 'B', 'C'], [[0, 'Front'], [2, 'New', 'orange']]],
      ['Serve A. B moves to the front.', ['B', 'C'], [[0, 'Front', 'green']]],
    ], 'plain'),
  },
  'ds-deque': {
    what: 'A deque is a line with an opening at each end.',
    how: 'Add and remove from the left or the right. Python calls the left operations appendleft and popleft.',
    when: 'Use it when both ends matter, such as keeping track of the largest value in a moving window.',
    demo: sequence('Use both ends of a deque', 'Left to right', [
      ['Start with two items.', [4, 8], [[0, 'Left'], [1, 'Right', 'orange']]],
      ['Add 2 on the left and 9 on the right.', [2, 4, 8, 9], [[0, 'Added'], [3, 'Added', 'orange']]],
      ['Remove from the right. 9 leaves first.', [2, 4, 8], [[2, 'New right', 'green']]],
    ], 'plain'),
  },
  'ds-associative': {
    what: 'An associative structure lets you ask about a key, such as a name, without knowing its position.',
    how: 'A hash map gives back the value for a key. A hash set tells you whether a value is present.',
    when: 'Use them for quick lookups, counts, and checking for duplicates.',
    demo: sequence('Look up information by name', 'Key → value', [
      ['These contacts use names as keys.', ['Ana → 14', 'Bo → 28', 'Kai → 33']],
      ['Look up “Bo” by key. Get 28 back.', ['Ana → 14', 'Bo → 28', 'Kai → 33'], [[1, 'Found', 'green']]],
    ], 'plain'),
  },
  'ds-hashmap': {
    what: 'A hash map links each key to a value. Python calls it a dict.',
    how: 'Look up the key to get its value. Assigning a value to an existing key changes that entry.',
    when: 'Use a map for contacts, counting how often things appear, and finding a matching number.',
    demo: sequence('Count apples and pears', 'Fruit → count', [
      ['Read “apple”. Add the key with count 1.', ['apple → 1'], [[0, 'Add']]],
      ['Read “pear”. Give it its own count.', ['apple → 1', 'pear → 1'], [[1, 'Add']]],
      ['Read “apple” again. Update the old count to 2.', ['apple → 2', 'pear → 1'], [[0, 'Update', 'green']]],
    ], 'plain'),
  },
  'ds-hashset': {
    what: 'A hash set keeps one copy of each value. It can quickly tell you whether a value is present.',
    how: 'Check whether the set contains the item. If needed, add it after checking.',
    when: 'Use a set to spot duplicates or remember places you have visited.',
    demo: sequence('Spot a repeated number', 'Values seen', [
      ['Read 3. The set is empty, so add it.', [3], [[0, 'Add']]],
      ['Read 7 and add it too.', [3, 7], [[1, 'Add']]],
      ['Read 3 again. It is already present, so you found a duplicate.', [3, 7], [[0, 'Duplicate', 'green']]],
    ], 'plain'),
  },
  'ds-nonlinear': {
    what: 'A non-linear structure connects things in branches or networks.',
    how: 'Follow the links from one item to its neighbors. A tree has a hierarchy. A graph can have several paths.',
    when: 'Use a tree for folders and a graph for connected places or people.',
    demo: { title: 'Take a branch or follow a route', frames: [
      network('A tree starts at a root. From 4, take a child link to 2.', STUDY_TREE, [[0, 'Root'], [1, 'Child', 'orange']], [0]),
      network('In a graph, there can be more than one route. A can reach D through B or through C.', STUDY_GRAPH, [[0, 'Start'], [3, 'Goal', 'green']], [0, 1, 2, 3]),
    ] },
  },
  'ds-binary-tree': {
    what: 'A binary tree branches from a root. Each node can have a left child, a right child, both, or neither.',
    how: 'Start at the root and follow the branches. A node with no children is a leaf.',
    when: 'Use a binary tree to show choices with two sides or represent expressions.',
    demo: { title: 'Follow a branch to a leaf', frames: [
      network('Start at 4, the root at the top.', STUDY_TREE, [[0, 'Root']]),
      network('Follow the left branch to 2. It has two children.', STUDY_TREE, [[1, 'Child']], [0]),
      network('Follow the right branch from 2 to 3. Node 3 has no children, so it is a leaf.', STUDY_TREE, [[4, 'Leaf', 'green']], [0, 3]),
    ] },
  },
  'ds-tree': {
    what: 'A binary search tree keeps smaller keys in each node’s left branch and larger keys in its right branch.',
    how: 'Compare the target with the node you are on. Pick the only branch that could contain it.',
    when: 'Use a balanced search tree for sorted data that changes and needs fast lookups, insertions or removals.',
    demo: searchTree,
  },
  'ds-heap': {
    what: 'A heap keeps the smallest or largest value easy to reach. A min-heap puts the smallest item at the root.',
    how: 'The tree is filled from left to right, level by level. Swap items up or down to keep the parent rule.',
    when: 'Use a heap when you repeatedly need the next smallest or largest item.',
    demo: heap,
  },
  'ds-priority-queue': {
    what: 'A priority queue serves the most important item first, even when it arrived later.',
    how: 'Give each item a priority. A min-heap lets you quickly take the lowest priority number.',
    when: 'Use it for urgent jobs, the next closest place in a map search, or keeping the top few items.',
    demo: sequence('Handle the most urgent job', 'Jobs by priority', [
      ['Two jobs are waiting. A has priority 3 and B has priority 5.', ['A · 3', 'B · 5'], [[0, 'Next']]],
      ['C arrives with priority 1. Lower numbers mean more urgent here.', ['C · 1', 'A · 3', 'B · 5'], [[0, 'Most urgent', 'orange']]],
      ['Serve C first. A is next again.', ['A · 3', 'B · 5'], [[0, 'Next', 'green']]],
    ], 'plain'),
  },
  'ds-trie': {
    what: 'A trie stores words by sharing their starting letters.',
    how: 'Walk one link per letter. Mark the end of a complete word so it can also be the start of another word.',
    when: 'Use a trie for autocomplete and finding all words that start with the same letters.',
    demo: { title: 'Find words that start with “ca”', frames: [
      frame('“cat” and “car” share the letters c and a.', lane('Word 1', ['c', 'a', 't']), lane('Word 2', ['c', 'a', 'r'])),
      network('Store c and a only once. From a, branch to t and r.', {
        nodes: [['root', 50, 12], ['c', 50, 35], ['a', 50, 58], ['t', 28, 85], ['r', 72, 85]],
        edges: [[0, 1], [1, 2], [2, 3], [2, 4]],
      }, [[2, 'Prefix', 'green']], [0, 1]),
      frame('Follow the two branches under a. The matches are “cat” and “car”.', lane('Matches', ['cat', 'car'], [], 'plain')),
    ] },
  },
  'ds-graph': {
    what: 'A graph is made of items called nodes and links called edges.',
    how: 'An edge can point one way or work both ways. It can also carry a cost like distance.',
    when: 'Use graphs for road maps, social connections, or courses that depend on other courses.',
    demo: { title: 'Find two routes from A to D', frames: [
      network('A connects to both B and C.', STUDY_GRAPH, [[0, 'Start']], [0, 1]),
      network('A → B → D reaches the destination in two links.', STUDY_GRAPH, [[3, 'Goal', 'green']], [0, 2]),
      network('A → C → D is another route of the same length.', STUDY_GRAPH, [[3, 'Goal', 'green']], [1, 3]),
    ] },
  },
  'ds-ufds': {
    what: 'Union Find keeps track of which items belong to the same group.',
    how: 'Find follows parent links to a group leader. Union joins two groups by linking one leader to the other.',
    when: 'Use it to track connected islands, networks, or whether adding an edge would make a loop.',
    demo: { title: 'Join two groups', frames: [
      frame('A and B share a group. C and D share another.', lane('Leader A', ['A', 'B']), lane('Leader C', ['C', 'D'])),
      frame('Union(B, D) joins the two leaders. Point C to A.', lane('Leader links', ['D', 'C', 'A'], [[1, 'Join'], [2, 'New leader', 'green']], 'chain')),
      frame('Find(D) now reaches A. You can point D straight to A to make future finds faster.', lane('After shortening', ['D', 'A'], [[1, 'Leader', 'green']], 'chain')),
    ] },
  },
};
