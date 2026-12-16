import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { AI_CATEGORIES, AI_STATUSES, safeWebUrl, type AiCategory, type AiStatus, type NoteContent } from '../../shared/notes';
import { ATLAS_TOPICS } from '../data/atlas';
import { useNotebook } from './Notes';

const PREVIOUS_PROGRESS = 'dsa_ai_learning_progress_v2';
type LegacyDraft = { id: string; note: NoteContent };
type RecordValue = Record<string, unknown>;
const object = (value: unknown): RecordValue => value && typeof value === 'object' ? value as RecordValue : {};
const string = (value: unknown) => typeof value === 'string' ? value.trim() : '';
const visibility = (value: unknown) => value === 'public' ? 'public' as const : 'private' as const;

async function stableId(key: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`legacy-learning-note:${key}`));
  const bytes = new Uint8Array(digest).slice(0, 16);
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

async function browserDrafts(): Promise<LegacyDraft[]> {
  const previous = object(JSON.parse(localStorage.getItem(PREVIOUS_PROGRESS) ?? '{}'));
  const drafts: { key: string; note: NoteContent }[] = [];
  for (const [key, value] of Object.entries(object(previous.topicNotes))) {
    const old = object(value);
    const topicId = string(old.topicId) || key;
    const sourceLinks = Array.isArray(old.links) ? old.links : [];
    const links = sourceLinks.map((item: unknown) => {
      const link = object(item);
      return { title: string(link.title), url: safeWebUrl(string(link.url)) };
    }).filter(({ url }) => Boolean(url));
    const additional = links.slice(1).map(({ title, url }) => title ? `${title} · ${url}` : url);
    const content = [string(old.content), ...additional].filter(Boolean).join('\n\n');
    if (!content && !links[0]?.url) continue;
    const topic = ATLAS_TOPICS.get(topicId);
    drafts.push({ key: `topic:${key}`, note: {
      title: string(old.topicName) || topic?.name || 'Study note',
      scope: topic ? `topic:${topicId}` : 'deep',
      content, url: links[0]?.url, visibility: visibility(old.visibility),
    } });
  }
  const previousAi = Array.isArray(previous.aiEntries) ? previous.aiEntries : [];
  for (const [index, item] of previousAi.entries()) {
    const old = object(item);
    const content = string(old.summary);
    const url = safeWebUrl(string(old.url));
    if (!content && !url) continue;
    const category = string(old.category) as AiCategory;
    const status = string(old.status) as AiStatus;
    drafts.push({ key: `ai:${string(old.id) || index}`, note: {
      scope: 'ai', title: string(old.title), content, url, visibility: visibility(old.visibility),
      category: AI_CATEGORIES.includes(category) ? category : 'Note',
      status: AI_STATUSES.includes(status) ? status : 'To Read',
      tags: Array.isArray(old.tags) ? old.tags.map(string).filter(Boolean) : [],
    } });
  }
  return Promise.all(drafts.map(async ({ key, note }) => ({ id: await stableId(key), note })));
}

export function LegacyNotesImport() {
  const [drafts, setDrafts] = useState<LegacyDraft[]>([]);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState('');
  const book = useNotebook();
  useEffect(() => {
    let current = true;
    browserDrafts().then((notes) => { if (current) setDrafts(notes); }).catch(() => {});
    return () => { current = false; };
  }, []);
  const ids = new Set(book.notes.map(({ id }) => id));
  const pending = drafts.filter(({ id }) => !ids.has(id));
  if (!pending.length && !message) return null;

  async function transfer() {
    setImporting(true);
    setMessage('');
    let imported = 0;
    try {
      for (const { id, note } of pending) {
        await book.save(id, 0, note);
        imported += 1;
      }
      setMessage(`Imported ${imported} ${imported === 1 ? 'note' : 'notes'}.`);
    } catch (error) {
      setMessage(`${imported} imported. ${(error as Error).message} The original notes are still in this browser.`);
    } finally {
      setImporting(false);
    }
  }

  return (
    <section className="legacy-notes-import">
      {pending.length > 0 && <>
        <div><h2>Notes from the previous site</h2><p>{pending.length} saved in this browser. Import them with their existing visibility.</p></div>
        <button className="button button-outline" type="button" disabled={importing} onClick={() => void transfer()}><Download size={16} /> {importing ? 'Importing…' : 'Import notes'}</button>
      </>}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
