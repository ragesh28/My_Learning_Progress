export const AI_CATEGORIES = ['Paper', 'LLMs', 'Agents', 'RAG', 'ML Foundations', 'Tool / Repo', 'Note'] as const;
export const AI_STATUSES = ['To Read', 'Reading', 'Mastered'] as const;
export type AiCategory = typeof AI_CATEGORIES[number];
export type AiStatus = typeof AI_STATUSES[number];
export type Visibility = 'public' | 'private';
export type NoteScope = 'home' | 'learn' | 'deep' | 'ai' | `topic:${string}`;

export const NOTE_LIMITS = { title: 120, content: 6000, url: 2048, tags: 8, tag: 32 } as const;

export interface NoteContent {
  scope: NoteScope;
  title: string;
  content: string;
  visibility: Visibility;
  url?: string;
  category?: AiCategory;
  status?: AiStatus;
  tags?: string[];
}

export interface Note extends NoteContent {
  id: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

export interface OwnerSession {
  token: string;
  expiresAt: number;
}

export function safeWebUrl(value: string): string | undefined {
  try {
    const url = new URL(value);
    if ((url.protocol === 'http:' || url.protocol === 'https:') && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    return undefined;
  }
}
