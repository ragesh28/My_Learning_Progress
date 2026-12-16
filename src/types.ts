export type NavTab = 'home' | 'learn' | 'deep' | 'ai';
export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type TopicCategory = 'Foundation' | 'Data Structure' | 'Linear Sequence' | 'Algorithm' | 'Algorithm Variations' | 'Technique' | 'Abstract Data Type' | 'Pattern';

export interface RoadmapTopic {
  id: string;
  order: number;
  title: string;
  category: TopicCategory;
  phase: number;
  difficulty: Difficulty;
  concepts: string[];
  pythonTip?: string;
}

export interface RoadmapPhase {
  phase: number;
  title: string;
  level: string;
  subtitle: string;
  pythonNote?: string;
  topics: RoadmapTopic[];
}

export interface ChecklistItem {
  id: string;
  order: number;
  title: string;
  subtitle: string;
}

export interface RecognitionClue {
  clue: string;
  technique: string;
  category: 'Array' | 'Linear' | 'Trees & Graphs' | 'Optimization';
}

export interface PracticeGroup {
  id: string;
  name: string;
  target: number;
  focus: string;
}

export interface AnimationLink {
  site: string;
  label: string;
  url: string;
}

export interface TreeNodeData {
  id: string;
  name: string;
  kind: 'root' | 'group' | 'ds' | 'technique' | 'algorithm';
  difficulty?: Difficulty;
  summary?: string;
  worksWith?: string[];
  timeComplexity?: string;
  spaceComplexity?: string;
  exampleProblems?: string[];
  animation?: AnimationLink;
  children?: TreeNodeData[];
}
