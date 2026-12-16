import { useCallback, useEffect, useRef, useState } from 'react';
import type { Note, NoteContent, OwnerSession } from '../../shared/notes';

const apiHost = import.meta.env.VITE_NOTES_API_URL?.trim().replace(/\/+$/, '') || (import.meta.env.DEV ? '' : null);

class ApiError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

async function api<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  if (apiHost === null) throw new ApiError(503, 'The notes server has not been connected to this site.');
  let response: Response;
  try {
    const headers = new Headers(options.headers);
    if (options.body) headers.set('Content-Type', 'application/json');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    response = await fetch(`${apiHost}/api${path}`, {
      ...options, headers, cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new ApiError(503, 'Could not reach the notes server. Try again shortly.');
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new ApiError(response.status, data?.error ?? 'The notes server is unavailable.');
  return data as T;
}

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [session, setSession] = useState<OwnerSession | null>(null);
  const [loading, setLoading] = useState(apiHost !== null);
  const [problem, setProblem] = useState('');
  const active = useRef<OwnerSession | null>(null);
  const requestVersion = useRef(0);

  const clearSession = useCallback((message = '') => {
    requestVersion.current += 1;
    active.current = null;
    setSession(null);
    setNotes((items) => items.filter((note) => note.visibility === 'public'));
    setProblem(message);
    setLoading(false);
  }, []);

  const refresh = useCallback(async () => {
    if (apiHost === null) return;
    const version = ++requestVersion.current;
    const token = active.current?.token;
    setLoading(true);
    try {
      const result = await api<{ notes: Note[] }>('/notes', {}, token);
      if (version === requestVersion.current) {
        setNotes(result.notes);
        setProblem('');
      }
    } catch (error) {
      if (version !== requestVersion.current) return;
      if (token && error instanceof ApiError && error.status === 401) {
        clearSession('Your session ended. Log in again to edit notes.');
      } else {
        setProblem((error as Error).message);
      }
    } finally {
      if (version === requestVersion.current) setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    void refresh();
    return () => { requestVersion.current += 1; };
  }, [refresh]);

  useEffect(() => {
    if (!session) return;
    const timer = window.setTimeout(() => {
      clearSession('Your session ended. Log in again to edit notes.');
    }, Math.max(0, session.expiresAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [session, clearSession]);

  async function login(password: string) {
    const result = await api<{ session: OwnerSession; notes: Note[] }>('/session', {
      method: 'POST', body: JSON.stringify({ password }),
    });
    requestVersion.current += 1;
    active.current = result.session;
    setNotes(result.notes);
    setSession(result.session);
    setProblem('');
    setLoading(false);
  }

  async function logout() {
    const token = active.current?.token;
    clearSession();
    try {
      if (token) await api('/session', { method: 'DELETE' }, token);
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 401) {
        setProblem('This browser is signed out. The server could not confirm the session ended.');
      }
    }
  }

  function revokeIfExpired(error: unknown, token: string) {
    if (active.current?.token === token && error instanceof ApiError && error.status === 401) {
      clearSession('Your session ended. Log in again to edit notes.');
    }
  }

  async function save(id: string, revision: number, content: NoteContent) {
    const token = active.current?.token;
    if (!token) throw new Error('Log in before saving a note.');
    try {
      const { note } = await api<{ note: Note }>(`/notes/${id}`, {
        method: 'PUT', body: JSON.stringify({ ...content, revision }),
      }, token);
      if (active.current?.token !== token) return;
      requestVersion.current += 1;
      setLoading(false);
      setProblem('');
      setNotes((items) => [note, ...items.filter((item) => item.id !== id)]);
    } catch (error) {
      revokeIfExpired(error, token);
      throw error;
    }
  }

  async function remove(note: Note) {
    const token = active.current?.token;
    if (!token) throw new Error('Log in before deleting a note.');
    try {
      await api(`/notes/${note.id}?revision=${note.revision}`, { method: 'DELETE' }, token);
      if (active.current?.token !== token) return;
      requestVersion.current += 1;
      setLoading(false);
      setProblem('');
      setNotes((items) => items.filter((item) => item.id !== note.id));
    } catch (error) {
      revokeIfExpired(error, token);
      throw error;
    }
  }

  return { notes, owner: !!session, loading, problem, configured: apiHost !== null, login, logout, save, remove, refresh };
}
