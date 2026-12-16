export type Tone = 'blue' | 'orange' | 'green' | 'muted';
export type Mark = [index: number, label: string, tone?: Tone];
export type CellValue = string | number;
export type LaneMode = 'array' | 'chain' | 'plain' | 'reverse' | 'double';

export interface Lane {
  label: string;
  cells: readonly CellValue[];
  marks: readonly Mark[];
  mode: LaneMode;
}

export interface Graph {
  nodes: readonly (readonly [label: string, x: number, y: number])[];
  edges: readonly (readonly [from: number, to: number, weight?: number])[];
  directed?: boolean;
}

export interface Frame {
  text: string;
  lanes: Lane[];
  network?: { graph: Graph; marks: readonly Mark[]; path: readonly number[] };
}

export interface Demo {
  title: string;
  frames: Frame[];
}

export interface Lesson {
  what: string;
  how: string;
  when: string;
  demo: Demo;
  tip?: string;
}

export const lane = (label: string, cells: readonly CellValue[], marks: readonly Mark[] = [], mode: LaneMode = 'array'): Lane =>
  ({ label, cells, marks, mode });
export const frame = (text: string, ...lanes: Lane[]): Frame => ({ text, lanes });
export const network = (text: string, graph: Graph, marks: readonly Mark[], path: readonly number[] = [], ...lanes: Lane[]): Frame =>
  ({ text, lanes, network: { graph, marks, path } });

export function sequence(
  title: string,
  label: string,
  samples: [text: string, cells: readonly CellValue[], marks?: readonly Mark[]][],
  mode: LaneMode = 'array',
): Demo {
  return { title, frames: samples.map(([text, cells, marks]) => frame(text, lane(label, cells, marks, mode))) };
}

export const STUDY_TREE: Graph = {
  nodes: [['4', 50, 15], ['2', 25, 51], ['6', 75, 51], ['1', 12, 86], ['3', 38, 86], ['7', 88, 86]],
  edges: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]],
};

export const STUDY_GRAPH: Graph = {
  nodes: [['A', 15, 48], ['B', 37, 19], ['C', 37, 80], ['D', 64, 19], ['E', 84, 54]],
  edges: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]],
};

export const WEIGHTED_GRAPH: Graph = {
  nodes: [['A', 13, 52], ['B', 39, 19], ['C', 42, 82], ['D', 82, 52]],
  edges: [[0, 1, 2], [0, 2, 5], [1, 2, 1], [1, 3, 4], [2, 3, 2]],
};

export const SORTED_ARRAY = [4, 9, 14, 19, 25, 31, 38, 44, 52, 60, 67, 72, 81, 89, 95];
export const SEARCH_TARGET = 67;

export function binaryTrace(values: readonly number[], target: number) {
  const steps = [];
  let low = 0;
  let high = values.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const value = values[mid];
    const direction = target === value ? 'found' : target > value ? 'right' : 'left';
    steps.push({ low, high, mid, value, direction });
    if (direction === 'found') break;
    if (direction === 'right') low = mid + 1;
    else high = mid - 1;
  }
  return steps;
}

export const BINARY_LEVELS = binaryTrace(SORTED_ARRAY, SEARCH_TARGET);

const pointerValues = [1, 2, 4, 6, 8, 10];
export const OPPOSITE_DEMO = sequence('Find a pair that adds to 12', 'Sorted array', [
  ['1 + 10 = 11. The sum is too small. Move Left forward to get a larger number.', pointerValues, [[0, 'Left', 'blue'], [5, 'Right', 'orange']]],
  ['2 + 10 = 12. The two pointers have found the pair at indexes 1 and 5.', pointerValues, [[1, 'Left', 'blue'], [5, 'Right', 'orange']]],
]);

export const READ_WRITE_DEMO = sequence('Remove duplicates in place', 'Same array', [
  ['Keep the first 1. Write points to the last kept item. Read inspects the next item.', [1, 1, 2, 2, 3, 4], [[0, 'Write', 'blue'], [1, 'Read', 'orange']]],
  ['Read skips the second 1 and reaches 2. Move Write one spot and copy this new value there.', [1, 1, 2, 2, 3, 4], [[0, 'Write', 'blue'], [2, 'Read', 'orange']]],
  ['The kept part now starts with [1, 2]. Read sees another 2, so Write stays put.', [1, 2, 2, 2, 3, 4], [[1, 'Write', 'blue'], [3, 'Read', 'orange']]],
  ['Read finds 3. Move Write and copy 3 into the next kept slot.', [1, 2, 2, 2, 3, 4], [[1, 'Write', 'blue'], [4, 'Read', 'orange']]],
  ['Copy 4 after 3. The first four slots hold the answer. The two leftover slots can be ignored.', [1, 2, 3, 4, 3, 4], [[3, 'Kept through here', 'blue'], [5, 'Read', 'orange']]],
]);

const mergeRows = (text: string, left: number, right: number, output: number[]) => frame(text,
  lane('Array 1', [1, 3, 5, 7], left < 4 ? [[left, 'i', 'blue']] : []),
  lane('Array 2', [2, 4, 6, 8], right < 4 ? [[right, 'j', 'orange']] : []),
  lane('Merged', output, [], 'plain'));
export const SEPARATE_DEMO: Demo = { title: 'Merge two sorted arrays', frames: [
  mergeRows('Compare 1 and 2. Copy 1 to the output, then move i to the right.', 0, 0, []),
  mergeRows('Compare 3 and 2. Copy 2 and move j. Leave i on 3.', 1, 0, [1]),
  mergeRows('Compare 3 and 4. Copy 3 and move i again.', 1, 1, [1, 2]),
  mergeRows('Repeat until one array runs out. Here, the first array runs out after copying 7.', 4, 3, [1, 2, 3, 4, 5, 6, 7]),
  mergeRows('Copy the remaining 8. The output is sorted without needing another sort.', 4, 4, [1, 2, 3, 4, 5, 6, 7, 8]),
] };

export const FAST_SLOW_DEMO = sequence('Find the middle of a linked list', 'Next links', [
  ['Both pointers start at node 1.', [1, 2, 3, 4, 5], [[0, 'Slow', 'blue'], [0, 'Fast', 'orange']]],
  ['Slow moves one link to 2. Fast moves two links to 3.', [1, 2, 3, 4, 5], [[1, 'Slow', 'blue'], [2, 'Fast', 'orange']]],
  ['Fast reaches node 5 and cannot move another two links. Slow is at the middle node, 3.', [1, 2, 3, 4, 5], [[2, 'Slow', 'blue'], [4, 'Fast', 'orange']]],
], 'chain');

const CYCLE: Graph = {
  nodes: [['1', 13, 48], ['2', 37, 48], ['3', 67, 17], ['4', 81, 77]],
  edges: [[0, 1], [1, 2], [2, 3], [3, 1]],
  directed: true,
};
export const CYCLE_DEMO: Demo = { title: 'Find the loop in 1 → 2 → 3 → 4 → 2', frames: [
  network('Start both pointers at node 1. Move before checking whether they meet.', CYCLE, [[0, 'Slow', 'blue'], [0, 'Fast', 'orange']]),
  network('Slow moves to 2. Fast follows two links to 3.', CYCLE, [[1, 'Slow', 'blue'], [2, 'Fast', 'orange']]),
  network('Slow moves to 3. Fast follows 3 → 4 → 2.', CYCLE, [[2, 'Slow', 'blue'], [1, 'Fast', 'orange']]),
  network('Slow moves to 4. Fast follows 2 → 3 → 4. They meet, so there is a loop.', CYCLE, [[3, 'Slow', 'blue'], [3, 'Fast', 'orange']]),
  network('To find the start, put one pointer back at 1. Move both one link per turn. They meet at 2, the loop entrance.', CYCLE, [[1, 'Loop starts here', 'green']]),
] };

const threeSum = [-4, -1, -1, 0, 1, 2];
export const THREE_SUM_DEMO = sequence('Find three numbers with sum 0', 'Sorted array', [
  ['Sort first. For this pass, fix −1 at index 1. The other two numbers must add to 1.', threeSum, [[1, 'Fixed', 'green'], [2, 'Left', 'blue'], [5, 'Right', 'orange']]],
  ['−1 + (−1) + 2 = 0. Save this group and move both pointers inward.', threeSum, [[1, 'Fixed', 'green'], [2, 'Left', 'blue'], [5, 'Right', 'orange']]],
  ['−1 + 0 + 1 = 0. Save the second group. The pointers cross after moving, so this pass is finished.', threeSum, [[1, 'Fixed', 'green'], [3, 'Left', 'blue'], [4, 'Right', 'orange']]],
]);
