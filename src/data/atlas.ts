import type { AnimationLink, Difficulty, TreeNodeData } from '../types';
import { ADVANCED_LESSONS } from './advancedLessons';
import { ALGORITHMS_TREE, DATA_STRUCTURES_TREE } from './deepDsaTrees';
import { PATTERN_LESSONS } from './patternLessons';
import { STRUCTURE_LESSONS } from './structureLessons';
import type { Lesson } from './visuals';

const lessons = { ...STRUCTURE_LESSONS, ...PATTERN_LESSONS, ...ADVANCED_LESSONS };
const oldTopics = new Map<string, TreeNodeData>();
function collectOld(topic: TreeNodeData) {
  oldTopics.set(topic.id, topic);
  topic.children?.forEach(collectOld);
}
[DATA_STRUCTURES_TREE, ALGORITHMS_TREE].forEach(collectOld);

const link = (site: string, label: string, url: string): AnimationLink => ({ site, label, url });
const usf = (label: string, file: string) => link('USFCA', label, `https://www.cs.usfca.edu/~galles/visualization/${file}.html`);
const visu = (label: string, page: string) => link('VisuAlgo', label, `https://visualgo.net/en/${page}`);
const alg0 = (label: string, page: string) => link('Alg0', label, `https://alg0.dev/${page}/`);
const visual = (label: string, page: string) => link('Algorithm Visualizer', label, `https://algorithm-visualizer.org/${page}`);
const searchVisual = usf('Binary and linear search', 'Search');
const listVisual = visu('Linked lists and deques', 'list');
const bstVisual = visu('Binary search tree', 'bst');
const traversalVisual = visu('Graph DFS and BFS', 'dfsbfs');
const sortVisual = link('Toptal', 'Compare sorting algorithms', 'https://www.toptal.com/developers/sorting-algorithms');
const pointerVisual = link('VizLearn', 'Sorted pair search', 'https://vizlearn.app/algorithms/search/two-pointers/');
const patternVisual = link('System Design Simulator', 'Two Pointers and in-place removal', 'https://systemdesignsimulator.org/dsa/twopointers');
const floydVisual = visu('Floyd’s Cycle Finding', 'cyclefinding');
const windowVisual = alg0('Sliding Window', 'sliding-window');
const dpVisual = visu('Recursion and DP', 'recursion');
const graphVisual = visu('Build a graph', 'graphds');
const shortestVisual = visu('Single-source shortest paths', 'sssp');
const mstVisual = visu('Minimum spanning tree', 'mst');
const bitVisual = visu('Binary bitmask', 'bitmask');
const bigOVisual = alg0('Big O growth curves', 'big-o-notation');
const prefixVisual = alg0('Prefix Sum', 'prefix-sum-array');
const matrixVisual = link('DSA Visual', 'Spiral matrix traversal', 'https://visualdsa.net/solve-spiral-matrix');
const intervalsVisual = link('DSA Visualization', 'Merge overlapping intervals', 'https://dsavisualization.com/merge-intervals/');
const advancedSearch = link('algorithms.live', 'Advanced Binary Search patterns', 'https://algorithms.live/visualization/advanced-binary-search');
const stackVisual = link('LeetCopilot', 'Monotonic stack and queue', 'https://leetcopilot.dev/tool/monotonic-stack-visualizer');
const combinationVisual = usf('Backtracking on a board', 'RecQueens');

type Details = Partial<Omit<TreeNodeData, 'id' | 'children'>>;

export interface AtlasTopic extends Omit<TreeNodeData, 'children'> {
  lesson: Lesson;
  children: AtlasTopic[];
}

function topic(id: string, details: Details = {}, children: AtlasTopic[] = []): AtlasTopic {
  const previous = oldTopics.get(id);
  return { id, name: previous?.name ?? id, kind: previous?.kind ?? 'algorithm', ...previous, ...details, lesson: lessons[id], children };
}

const beginner: Difficulty = 'Beginner';
const intermediate: Difficulty = 'Intermediate';
const advanced: Difficulty = 'Advanced';
const group = (id: string, name: string, animation: AnimationLink, children: AtlasTopic[]) =>
  topic(id, { name, kind: 'group', animation }, children);
const technique = (id: string, name: string, animation: AnimationLink, children: AtlasTopic[], difficulty: Difficulty = intermediate) =>
  topic(id, { name, kind: 'technique', difficulty, animation }, children);

export const ATLAS = [
  topic('ds-root', { animation: graphVisual }, [
    group('ds-linear', 'Linear Structures', listVisual, [
      topic('ds-array', { name: 'Arrays', animation: link('DataStructures.in', 'Array visualizer', 'https://www.datastructures.in/visualizer') }),
      topic('ds-string', { name: 'Strings', animation: visual('Pattern search in a string', 'dynamic-programming/knuth-morris-pratts-string-search') }),
      topic('ds-matrix', { name: 'Matrix / 2D Array', kind: 'ds', difficulty: intermediate, timeComplexity: 'Read or update a cell O(1)', spaceComplexity: 'O(rows × columns)', animation: matrixVisual }),
      topic('ds-linked-list', { animation: listVisual }, [
        topic('ds-singly-ll', { animation: alg0('Linked list links', 'linked-list') }),
        topic('ds-doubly-ll', { animation: listVisual }),
      ]),
      topic('ds-stack', { name: 'Stack', animation: usf('Stack push and pop', 'StackArray') }),
      topic('ds-queue', { name: 'Queue', animation: usf('Queue operations', 'QueueArray') }, [
        topic('ds-deque', { name: 'Deque', kind: 'ds', difficulty: intermediate, timeComplexity: 'O(1) at either end', spaceComplexity: 'O(n)', animation: listVisual }),
      ]),
    ]),
    group('ds-associative', 'Associative Structures', visu('Hash table', 'hashtable'), [
      topic('ds-hashmap', { name: 'Hash Map', animation: visu('Hash tables', 'hashtable') }),
      topic('ds-hashset', { name: 'Hash Set', animation: usf('Hashing and membership', 'OpenHash') }),
    ]),
    group('ds-nonlinear', 'Non-linear Structures', graphVisual, [
      topic('ds-binary-tree', { name: 'Binary Tree', kind: 'ds', difficulty: intermediate, animation: graphVisual }, [
        topic('ds-tree', { name: 'Binary Search Tree', animation: bstVisual }),
      ]),
      topic('ds-heap', { name: 'Heap', animation: usf('Heap operations', 'Heap') }, [
        topic('ds-priority-queue', { name: 'Priority Queue', kind: 'ds', difficulty: intermediate, timeComplexity: 'Push/pop O(log n) with a heap', animation: visu('Heap-backed priority queue', 'heap') }),
      ]),
      topic('ds-trie', { name: 'Trie', animation: usf('Trie insertion and search', 'Trie') }),
      topic('ds-graph', { animation: graphVisual }),
      topic('ds-ufds', { name: 'Union Find / Disjoint Set', animation: visu('Union Find', 'ufds') }),
    ]),
  ]),
  topic('alg-root', { name: 'Algorithms & Techniques', animation: searchVisual }, [
    technique('tech-foundations', 'Time & Space Complexity', bigOVisual, [
      topic('alg-big-o', { name: 'Big O Notation', difficulty: beginner, animation: bigOVisual }),
    ], beginner),
    technique('tech-searching', 'Searching', searchVisual, [
      topic('alg-linear-search', { animation: searchVisual }),
      topic('alg-binary-search', { animation: alg0('Binary Search', 'binary-search') }),
      topic('alg-jump-search', { animation: alg0('Jump Search', 'jump-search') }),
      technique('tech-binary-variations', 'Advanced Binary Search', advancedSearch, [
        topic('alg-binary-bounds', { name: 'Lower and Upper Bounds', difficulty: intermediate, animation: advancedSearch }),
        topic('alg-binary-rotated', { name: 'Search a Rotated Sorted Array', difficulty: intermediate, animation: advancedSearch }),
        topic('alg-binary-answer', { name: 'Binary Search on the Answer', difficulty: intermediate, animation: advancedSearch }),
      ]),
    ], beginner),
    technique('tech-sorting', 'Sorting', sortVisual, [
      topic('alg-bubble-sort', { animation: sortVisual }),
      topic('alg-selection-sort', { name: 'Selection Sort', difficulty: beginner, timeComplexity: 'O(n²)', spaceComplexity: 'O(1) extra', animation: usf('Selection sort and comparisons', 'ComparisonSort') }),
      topic('alg-insertion-sort', { animation: sortVisual }),
      topic('alg-merge-sort', { animation: usf('Merge Sort', 'ComparisonSort') }),
      topic('alg-quick-sort', { animation: sortVisual }),
      topic('alg-heap-sort', { animation: sortVisual }),
    ], beginner),
    technique('tech-two-pointers', 'Two Pointers', pointerVisual, [
      topic('alg-2p-opposite', { name: 'Opposite-End Pointers', kind: 'technique', animation: pointerVisual }),
      topic('alg-2p-readwrite', { name: 'Read / Write Pointers', kind: 'technique', worksWith: ['Array', 'Mutable character buffer'], animation: patternVisual }),
      topic('alg-2p-separate', { name: 'Separate Sequence Pointers', kind: 'technique', spaceComplexity: 'O(1) aside from any merged output', animation: alg0('Two pointer movement', 'two-pointers') }),
      topic('alg-2p-fastslow', { name: 'Fast and Slow Pointers', kind: 'technique', animation: floydVisual }, [
        topic('alg-floyd-cycle', { name: 'Floyd’s Cycle Detection', difficulty: intermediate, timeComplexity: 'O(n)', spaceComplexity: 'O(1) extra', animation: floydVisual }),
      ]),
      topic('alg-2p-sorting', { name: 'Sorting + Two Pointers', kind: 'technique', spaceComplexity: 'Depends on the sort and output', animation: pointerVisual }),
    ]),
    technique('tech-sliding-window', 'Sliding Window', windowVisual, [
      topic('alg-sw-fixed', { name: 'Fixed-size Window', kind: 'technique', animation: windowVisual }),
      topic('alg-sw-variable', { name: 'Variable-size Window', kind: 'technique', animation: windowVisual }),
    ]),
    technique('tech-prefix-subarray', 'Prefix Sums & Subarrays', prefixVisual, [
      topic('alg-prefix-sum', { animation: prefixVisual }),
      topic('alg-kadane', { animation: visual('Maximum Subarray', 'dynamic-programming/maximum-subarray') }),
    ]),
    technique('tech-hashing', 'Hashing', visu('Hash table', 'hashtable'), [], beginner),
    topic('alg-matrix-traversal', { name: 'Matrix Traversal', difficulty: intermediate, timeComplexity: 'O(rows × columns)', animation: matrixVisual }),
    topic('alg-list-reversal', { name: 'Linked List Reversal', difficulty: intermediate, timeComplexity: 'O(n)', spaceComplexity: 'O(1) extra', animation: link('AllTools', 'Reverse trace for linked lists', 'https://alltools.dev/tools/visualizations/linked-list-visualizer/') }),
    technique('tech-monotonic', 'Monotonic Stack & Queue', stackVisual, [
      topic('alg-mono-stack', { kind: 'technique', animation: stackVisual }),
      topic('alg-mono-queue', { kind: 'technique', animation: link('DSA Animator', 'Sliding Window Maximum', 'https://dsaanimator.com/viz/problems/queue/239-sliding-window-maximum') }),
    ]),
    technique('tech-recursion', 'Recursion', alg0('Recursion calls', 'recursion'), [
      technique('tech-divide-conquer', 'Divide and Conquer', dpVisual, []),
      technique('tech-backtracking', 'Backtracking', combinationVisual, [
        topic('alg-backtracking', { name: 'Generating Combinations', animation: combinationVisual, timeComplexity: 'Depends on the number and size of combinations', spaceComplexity: 'One choice per level, plus output' }),
      ]),
    ]),
    technique('tech-tree-traversal', 'Tree Traversal', bstVisual, [
      topic('alg-inorder', { name: 'Inorder Traversal', difficulty: intermediate, animation: bstVisual }),
      topic('alg-preorder', { name: 'Preorder Traversal', difficulty: intermediate, animation: bstVisual }),
      topic('alg-postorder', { name: 'Postorder Traversal', difficulty: intermediate, animation: bstVisual }),
    ]),
    technique('tech-graph-traversal', 'Graph Traversal', traversalVisual, [
      topic('alg-bfs', { animation: traversalVisual }),
      topic('alg-dfs', { animation: traversalVisual }),
    ]),
    topic('alg-topo-sort', { animation: usf('Topological Sort', 'TopoSortIndegree') }),
    technique('tech-shortest-path', 'Shortest Path', shortestVisual, [
      topic('alg-dijkstra', { animation: link('Red Blob Games', 'Weighted pathfinding', 'https://www.redblobgames.com/pathfinding/a-star/introduction.html') }),
      topic('alg-bellman-ford', { animation: shortestVisual }),
      topic('alg-floyd-warshall', { animation: usf('All-pairs shortest paths', 'Floyd') }),
    ], advanced),
    technique('tech-spanning', 'Minimum Spanning Tree', mstVisual, [
      topic('alg-prim', { animation: mstVisual }),
      topic('alg-kruskal', { animation: mstVisual }),
    ], advanced),
    technique('tech-greedy', 'Greedy Techniques', alg0('Greedy vs. DP', 'greedy-vs-dp'), []),
    topic('tech-intervals', { name: 'Intervals', kind: 'technique', difficulty: intermediate, animation: intervalsVisual }, [
      topic('alg-merge-intervals', { animation: intervalsVisual }),
    ]),
    technique('tech-dp', 'Dynamic Programming', dpVisual, [
      topic('alg-dp-memo', { name: 'Memoization', kind: 'technique', animation: alg0('Memoization', 'memoization') }),
      topic('alg-dp-table', { name: 'Tabulation', kind: 'technique', difficulty: intermediate, animation: usf('Fibonacci DP', 'DPFib') }),
      topic('alg-dp-knapsack', { name: '0/1 Knapsack', animation: visual('0/1 Knapsack', 'dynamic-programming/knapsack-problem') }),
      topic('alg-dp-lcs', { name: 'Longest Common Subsequence', animation: visual('Longest Common Subsequence', 'dynamic-programming/longest-common-subsequence') }),
    ], advanced),
    technique('tech-bit', 'Bit Manipulation', bitVisual, [topic('alg-bitmask', { animation: bitVisual })], advanced),
  ]),
];

export const ATLAS_TOPICS = new Map<string, AtlasTopic>();
export const ATLAS_PARENTS = new Map<string, AtlasTopic>();
function index(topic: AtlasTopic, parent?: AtlasTopic) {
  if (!topic.lesson || !topic.lesson.demo.frames.length) throw new Error(`Missing walkthrough for ${topic.id}`);
  ATLAS_TOPICS.set(topic.id, topic);
  if (parent) ATLAS_PARENTS.set(topic.id, parent);
  topic.children.forEach((child) => index(child, topic));
}
ATLAS.forEach((root) => index(root));

export const ROADMAP_ATLAS_IDS = [
  'tech-foundations', 'alg-big-o', 'ds-array', 'ds-string', 'alg-linear-search', 'alg-bubble-sort', 'alg-selection-sort',
  'alg-insertion-sort', 'alg-binary-search', 'ds-hashmap', 'ds-hashset', 'tech-hashing', 'tech-two-pointers',
  'tech-sliding-window', 'alg-prefix-sum', 'alg-kadane', 'tech-binary-variations', 'ds-matrix', 'alg-matrix-traversal',
  'ds-singly-ll', 'ds-doubly-ll', 'alg-list-reversal', 'alg-2p-fastslow', 'alg-floyd-cycle', 'ds-stack', 'ds-queue',
  'ds-deque', 'alg-mono-stack', 'alg-mono-queue', 'tech-recursion', 'tech-divide-conquer', 'alg-merge-sort',
  'alg-quick-sort', 'tech-backtracking', 'ds-binary-tree', 'ds-tree', 'alg-inorder', 'alg-preorder', 'alg-postorder',
  'alg-dfs', 'alg-bfs', 'ds-heap', 'ds-priority-queue', 'alg-heap-sort', 'ds-trie', 'ds-graph', 'tech-graph-traversal',
  'tech-greedy', 'alg-merge-intervals', 'alg-topo-sort', 'ds-ufds', 'alg-dijkstra', 'alg-bellman-ford',
  'alg-prim', 'alg-kruskal', 'tech-dp', 'tech-bit',
];
