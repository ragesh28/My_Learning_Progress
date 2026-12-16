import { createContext, useContext, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ExternalLink, FileText, Globe2, LockKeyhole, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  AI_CATEGORIES, AI_STATUSES, NOTE_LIMITS, safeWebUrl, type AiCategory, type AiStatus,
  type Note, type NoteContent, type NoteScope, type Visibility,
} from '../../shared/notes';
import type { useNotes } from './useNotes';

export interface ComposeTarget {
  scope: NoteScope;
  label: string;
  note?: Note;
  category?: AiCategory;
}

interface NotesContextValue extends ReturnType<typeof useNotes> {
  compose: (target: ComposeTarget) => void;
}

export const NotesContext = createContext<NotesContextValue | null>(null);
export function useNotebook() {
  const state = useContext(NotesContext);
  if (!state) throw new Error('A notebook provider is required.');
  return state;
}

export function NotesPanel({ scope, label, heading = 'Notes' }: { scope: NoteScope; label: string; heading?: string }) {
  const book = useNotebook();
  const items = book.notes.filter((note) => note.scope === scope);
  return (
    <section className="notes-section">
      <div className="section-actions">
        <div className="heading-icon"><FileText size={21} /><h2>{heading}</h2></div>
        <button className="button button-outline" type="button" onClick={() => book.compose({ scope, label })}><Plus size={17} /> Add note</button>
      </div>
      <NoteList notes={items} label={label} empty={book.owner ? 'No notes yet.' : 'No public notes yet.'} />
    </section>
  );
}

export function NoteList({ notes, label, empty }: { notes: Note[]; label: string; empty: string }) {
  const book = useNotebook();
  return (
    <>
      {book.problem && <div className="notes-status" role="status">{book.problem} <button type="button" className="text-button" onClick={() => void book.refresh()}>Refresh notes</button></div>}
      {notes.length ? <div className="note-list">{notes.map((note) => <NoteCard key={note.id} note={note} label={label} />)}</div> :
        <div className="notes-empty">
          <FileText size={23} aria-hidden="true" />
          <p>{book.loading ? 'Loading notes…' : book.configured ? empty : 'Connect the notes server to read and save notes.'}</p>
        </div>}
    </>
  );
}

function NoteCard({ note, label }: { note: Note; label: string }) {
  const book = useNotebook();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const VisibilityIcon = note.visibility === 'private' ? LockKeyhole : Globe2;
  const url = note.url && safeWebUrl(note.url);

  async function remove() {
    setBusy(true);
    setError('');
    try {
      await book.remove(note);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="note-card">
      <div className="note-card-top">
        <div className="note-meta">
          <span className={`visibility-tag ${note.visibility}`}><VisibilityIcon size={13} />{note.visibility === 'private' ? 'Private' : 'Public'}</span>
          {note.category && <span>{note.category}</span>}
          {note.status && <span>{note.status}</span>}
        </div>
        {book.owner && <div className="note-tools">
          <button type="button" className="icon-button" aria-label={`Edit ${note.title}`} onClick={() => book.compose({ scope: note.scope, label, note })}><Pencil size={15} /></button>
          <button type="button" className="icon-button" aria-label={`Delete ${note.title}`} onClick={() => setConfirm(true)}><Trash2 size={15} /></button>
        </div>}
      </div>
      <h3>{note.title}</h3>
      {note.content && <p className="note-content">{note.content}</p>}
      {url && <a className="inline-link" href={url} target="_blank" rel="noreferrer">Open link <ExternalLink size={14} /></a>}
      {note.tags && note.tags.length > 0 && <ul className="tag-row">{note.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>}
      {confirm && book.owner && (
        <div className="delete-confirm">
          <p>Delete this note?</p>
          <button type="button" className="button button-outline" disabled={busy} onClick={() => setConfirm(false)}>Cancel</button>
          <button type="button" className="button button-danger" disabled={busy} onClick={() => void remove()}>{busy ? 'Deleting…' : 'Delete note'}</button>
        </div>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
    </article>
  );
}

function Dialog({ title, close, busy, children }: { title: string; close: () => void; busy: boolean; children: ReactNode }) {
  const node = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (!node.current?.open) node.current?.showModal();
  }, []);

  return (
    <dialog ref={node} className="dialog" aria-labelledby={titleId} onCancel={(event) => {
      event.preventDefault();
      if (!busy) close();
    }}>
      <h2 id={titleId}>{title}</h2>
      {children}
      <button className="icon-button dialog-close" type="button" aria-label="Close dialog" disabled={busy} onClick={close}><X size={20} /></button>
    </dialog>
  );
}

export function LoginDialog({ target, close, success }: { target: ComposeTarget | null; close: () => void; success: () => void }) {
  const book = useNotebook();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await book.login(password);
      setPassword('');
      success();
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog title="Owner login" busy={busy} close={close}>
      <p className="dialog-intro">{target ? `Enter the owner password to add a note to ${target.label}.` : 'Enter your password to read private notes and make changes.'}</p>
      {book.configured ? (
        <form className="form-stack" onSubmit={(event) => void submit(event)}>
          <label htmlFor="owner-password">Password</label>
          <input id="owner-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} maxLength={512} required autoFocus />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="button button-primary" disabled={busy}><LockKeyhole size={16} />{busy ? 'Logging in…' : 'Log in'}</button>
        </form>
      ) : <p className="form-error">The notes server has not been connected to this site.</p>}
    </Dialog>
  );
}

export function NoteEditor({ target, close, saved }: { target: ComposeTarget; close: () => void; saved: (visibility: Visibility) => void }) {
  const book = useNotebook();
  const { scope, note, label } = target;
  const ai = scope === 'ai';
  const [id] = useState(() => note?.id ?? crypto.randomUUID());
  const formId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const visibility: Visibility = button?.value === 'public' ? 'public' : 'private';
    const values = new FormData(event.currentTarget);
    const title = String(values.get('title') ?? '').trim();
    const content = String(values.get('content') ?? '').trim();
    const url = String(values.get('url') ?? '').trim();
    if (!content && !url) {
      setError('Add some text or a link.');
      return;
    }
    if (url && !safeWebUrl(url)) {
      setError('Enter a valid HTTP or HTTPS link.');
      return;
    }
    const data: NoteContent = { scope, title, content, url: url || undefined, visibility };
    if (ai) {
      data.category = values.get('category') as AiCategory;
      data.status = values.get('status') as AiStatus;
      data.tags = String(values.get('tags') ?? '').split(',').map((tag) => tag.trim()).filter(Boolean);
      if (data.tags.length > NOTE_LIMITS.tags || data.tags.some((tag) => tag.length > NOTE_LIMITS.tag)) {
        setError(`Use up to ${NOTE_LIMITS.tags} tags, each at most ${NOTE_LIMITS.tag} characters.`);
        return;
      }
    }
    setBusy(true);
    setError('');
    try {
      await book.save(id, note?.revision ?? 0, data);
      saved(visibility);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog title={note ? 'Edit note' : 'Add note'} busy={busy} close={close}>
      <p className="dialog-intro">{label}{note ? ` · Currently ${note.visibility}` : ''}</p>
      <form className="form-stack" onSubmit={(event) => void submit(event)}>
        <label>Title <span className="optional">(optional)</span><input name="title" defaultValue={note?.title} maxLength={NOTE_LIMITS.title} /></label>
        {ai && <div className="form-columns">
          <div className="form-field">
            <label htmlFor={`${formId}-category`}>Category</label>
            <select id={`${formId}-category`} name="category" defaultValue={note?.category ?? target.category ?? 'Note'}>{AI_CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select>
          </div>
          <div className="form-field">
            <label htmlFor={`${formId}-status`}>Reading status</label>
            <select id={`${formId}-status`} name="status" defaultValue={note?.status ?? 'To Read'}>{AI_STATUSES.map((status) => <option key={status}>{status}</option>)}</select>
          </div>
        </div>}
        <label>Note<textarea name="content" rows={4} defaultValue={note?.content} placeholder="What did you learn?" maxLength={NOTE_LIMITS.content} autoFocus /></label>
        <label>{ai ? 'Paper or resource URL' : 'Resource URL'} <span className="optional">(optional)</span><input name="url" type="url" placeholder="https://" defaultValue={note?.url} maxLength={NOTE_LIMITS.url} /></label>
        {ai && <label>Tags <span className="optional">(comma-separated)</span><input name="tags" defaultValue={note?.tags?.join(', ')} maxLength={NOTE_LIMITS.tags * (NOTE_LIMITS.tag + 2)} /></label>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <p className="visibility-help">Public notes are visible to everyone. Private notes are visible after owner login.</p>
        <div className="save-actions">
          <button type="submit" className="button button-outline" value="private" disabled={busy}><LockKeyhole size={16} /> Save as private</button>
          <button type="submit" className="button button-primary" value="public" disabled={busy}><Globe2 size={16} /> Save as public</button>
        </div>
        {busy && <p className="form-status" role="status">Saving note…</p>}
      </form>
    </Dialog>
  );
}
