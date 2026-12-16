import type { Note, NoteContent } from '../shared/notes';
import { authorize, login, ownerReady, reply, syncOwner, validSession, type Env } from './auth';
import { readJson, RequestError, validateNote } from './validation';

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

async function list(env: Env, owner: boolean): Promise<Note[]> {
  const query = owner
    ? 'SELECT payload FROM notes ORDER BY updated_at DESC, id'
    : "SELECT payload FROM notes WHERE visibility = 'public' ORDER BY updated_at DESC, id";
  return (await env.DB.prepare(query).all<{ payload: string }>()).results.map(({ payload }) => JSON.parse(payload) as Note);
}

function contentOf(note: Note): NoteContent {
  const { id: _id, revision: _revision, createdAt: _created, updatedAt: _updated, ...content } = note;
  return content;
}

async function existing(env: Env, id: string): Promise<Note | undefined> {
  const row = await env.DB.prepare('SELECT payload FROM notes WHERE id = ?').bind(id).first<{ payload: string }>();
  return row ? JSON.parse(row.payload) as Note : undefined;
}

async function save(request: Request, env: Env, id: string) {
  const input = await readJson(request, 65536);
  const content = validateNote(input);
  const session = await authorize(request, env);
  const old = await existing(env, id);
  if (old && JSON.stringify(contentOf(old)) === JSON.stringify(content)) return reply({ note: old });
  if (input.revision !== (old?.revision ?? 0)) throw new RequestError(409, 'This note changed elsewhere. Refresh before editing again.');
  const now = new Date().toISOString();
  const note: Note = { ...content, id, revision: (old?.revision ?? 0) + 1, createdAt: old?.createdAt ?? now, updatedAt: now };
  const checkedAt = Date.now();
  const result = await (old
    ? env.DB.prepare(`UPDATE notes SET visibility = ?, updated_at = ?, revision = ?, payload = ?
        WHERE id = ? AND revision = ? AND EXISTS (${validSession})`)
      .bind(note.visibility, now, note.revision, JSON.stringify(note), id, old.revision, session, checkedAt)
    : env.DB.prepare(`INSERT INTO notes (id, visibility, revision, updated_at, payload)
        SELECT ?, ?, ?, ?, ? WHERE EXISTS (${validSession}) ON CONFLICT(id) DO NOTHING`)
      .bind(id, note.visibility, note.revision, now, JSON.stringify(note), session, checkedAt)).run();
  if (result.meta.changes !== 1) {
    await authorize(request, env);
    const latest = await existing(env, id);
    if (latest && JSON.stringify(contentOf(latest)) === JSON.stringify(content)) return reply({ note: latest });
    throw new RequestError(409, 'This note changed elsewhere. Refresh before editing again.');
  }
  return reply({ note }, old ? 200 : 201);
}

async function remove(request: Request, env: Env, id: string, version: string | null) {
  const session = await authorize(request, env);
  const old = await existing(env, id);
  if (old && version !== String(old.revision)) throw new RequestError(409, 'This note changed elsewhere. Refresh before deleting it.');
  if (old) {
    const result = await env.DB.prepare(`DELETE FROM notes WHERE id = ? AND revision = ? AND EXISTS (${validSession})`)
      .bind(id, old.revision, session, Date.now()).run();
    if (result.meta.changes !== 1) {
      await authorize(request, env);
      if (await existing(env, id)) throw new RequestError(409, 'This note changed elsewhere. Refresh before deleting it.');
    }
  }
  return new Response(null, { status: 204 });
}

async function route(request: Request, env: Env) {
  const url = new URL(request.url);
  const method = request.method;
  const path = url.pathname;
  if (path === '/' && method === 'GET') return new Response('My Learning Progress notes service');
  if (path === '/api/health' && method === 'GET') return reply({ ok: true, ownerReady: await ownerReady(env) });
  if (path === '/api/owner-config' && method === 'PUT') return syncOwner(request, env);
  if (path === '/api/session' && method === 'POST') {
    const session = await login(request, env);
    return session instanceof Response ? session : reply({ session, notes: await list(env, true) });
  }
  if (path === '/api/session' && method === 'DELETE') {
    const key = await authorize(request, env);
    await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(key).run();
    return new Response(null, { status: 204 });
  }
  if (path === '/api/notes' && method === 'GET') {
    const owner = request.headers.has('Authorization');
    if (owner) await authorize(request, env);
    return reply({ notes: await list(env, owner) });
  }
  const id = path.match(/^\/api\/notes\/([^/]+)$/)?.[1];
  if (id && UUID.test(id) && method === 'PUT') {
    await authorize(request, env);
    return save(request, env, id);
  }
  if (id && UUID.test(id) && method === 'DELETE') return remove(request, env, id, url.searchParams.get('revision'));
  return reply({ error: 'Route not found.' }, 404);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const headers = new Headers({ 'Cache-Control': 'no-store', 'Vary': 'Origin', 'X-Content-Type-Options': 'nosniff' });
    if (origin && origin !== env.SITE_ORIGIN) return reply({ error: 'This origin is not allowed.' }, 403, headers);
    if (origin) headers.set('Access-Control-Allow-Origin', origin);
    if (request.method === 'OPTIONS') {
      headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
      headers.set('Access-Control-Max-Age', '600');
      return new Response(null, { status: 204, headers });
    }
    let response;
    try {
      response = await route(request, env);
    } catch (error) {
      if (error instanceof RequestError) {
        response = reply({ error: error.message }, error.status);
      } else {
        console.error('Notes request failed', error instanceof Error ? error.name : 'UnknownError');
        response = reply({ error: 'Notes are temporarily unavailable. Try again shortly.' }, 503);
      }
    }
    response = new Response(response.body, response);
    headers.forEach((value, key) => response.headers.set(key, value));
    return response;
  },
} satisfies ExportedHandler<Env>;
