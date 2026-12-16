import { createRemoteJWKSet, jwtVerify } from 'jose';
import type { OwnerSession } from '../shared/notes';
import { readJson, RequestError } from './validation';

export interface Env {
  DB: D1Database;
  SITE_ORIGIN: string;
  OWNER_PASSWORD?: string;
  AUTH_KEY?: string;
  DEPLOY_REPOSITORY_ID?: string;
  DEPLOY_WORKFLOW_REF?: string;
}

const encoder = new TextEncoder();
const issuer = 'https://token.actions.githubusercontent.com';
const githubKeys = createRemoteJWKSet(new URL(issuer + '/.well-known/jwks'), { timeoutDuration: 5000 });
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const SESSION_MS = 8 * 60 * 60 * 1000;
const LOGIN_ATTEMPTS = 8;

export const validSession = 'SELECT 1 FROM sessions JOIN owner ON owner.generation = sessions.generation WHERE token = ? AND expires_at > ?';
const hex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
const digest = async (value: string) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))));

export function reply(body: unknown, status = 200, headers?: HeadersInit) {
  return Response.json(body, { status, headers });
}

async function passwordDigest(env: Env, password: string) {
  const secret = env.AUTH_KEY || env.OWNER_PASSWORD;
  if (!secret) throw new RequestError(503, 'Owner login has not been set up.');
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(`notes-password:${password}`))));
}

async function setOwner(env: Env, password: string, issuedAt: number) {
  const stored = await passwordDigest(env, password);
  await env.DB.prepare(`
    INSERT INTO owner (id, digest, generation, synced_at) VALUES (1, ?, 1, ?)
    ON CONFLICT(id) DO UPDATE SET
      generation = CASE WHEN owner.digest <> excluded.digest THEN owner.generation + 1 ELSE owner.generation END,
      digest = excluded.digest,
      synced_at = excluded.synced_at
    WHERE owner.synced_at <= excluded.synced_at
  `).bind(stored, issuedAt).run();
}

export async function ownerReady(env: Env): Promise<boolean> {
  return Boolean(env.OWNER_PASSWORD || await env.DB.prepare('SELECT 1 FROM owner WHERE id = 1').first());
}

export async function syncOwner(request: Request, env: Env) {
  const token = request.headers.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_.-]{1,8192})$/)?.[1];
  const repository = env.DEPLOY_REPOSITORY_ID;
  const workflow = env.DEPLOY_WORKFLOW_REF;
  if (!token || !repository || !workflow || !env.AUTH_KEY) throw new RequestError(401, 'A deployment identity is required.');
  let claims;
  try {
    ({ payload: claims } = await jwtVerify(token, githubKeys, {
      issuer,
      audience: `urn:learning-notes:${repository}`,
      algorithms: ['RS256'],
      maxTokenAge: '10 minutes',
      requiredClaims: ['sub', 'exp', 'iat'],
      clockTolerance: 10,
    }));
  } catch {
    throw new RequestError(401, 'The deployment identity could not be verified.');
  }
  if (claims.repository_id !== repository || claims.workflow_ref !== workflow || claims.ref !== 'refs/heads/main' ||
    claims.runner_environment !== 'github-hosted' || !['push', 'workflow_dispatch'].includes(String(claims.event_name))) {
    throw new RequestError(403, 'This workflow cannot set the owner password.');
  }
  const { password } = await readJson(request, 8192);
  if (typeof password !== 'string' || !password || password.length > 512) throw new RequestError(400, 'The owner password is missing or too long.');
  await setOwner(env, password, claims.iat!);
  return reply({ ready: true });
}

export async function authorize(request: Request, env: Env) {
  const token = request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if (token) {
    const key = await digest(token);
    if (await env.DB.prepare(validSession).bind(key, Date.now()).first()) return key;
  }
  throw new RequestError(401, 'Log in to open private notes or make changes.');
}

export async function login(request: Request, env: Env) {
  const { password } = await readJson(request, 8192);
  if (typeof password !== 'string' || !password || password.length > 512) throw new RequestError(400, 'Enter your owner password.');
  if (env.OWNER_PASSWORD) await setOwner(env, env.OWNER_PASSWORD, 0);
  const owner = await env.DB.prepare('SELECT digest FROM owner WHERE id = 1').first<{ digest: string }>();
  if (!owner) throw new RequestError(503, 'Owner login has not been set up.');

  const now = Date.now();
  const source = await digest(request.headers.get('CF-Connecting-IP') ?? 'local');
  const attempts = await env.DB.prepare(`
    INSERT INTO login_attempts (source, count, expires_at) VALUES (?, 1, ?)
    ON CONFLICT(source) DO UPDATE SET
      count = CASE WHEN login_attempts.expires_at <= ? THEN 1 ELSE min(?, login_attempts.count + 1) END,
      expires_at = CASE WHEN login_attempts.expires_at <= ? THEN excluded.expires_at ELSE login_attempts.expires_at END
    RETURNING count, expires_at
  `).bind(source, now + LOGIN_WINDOW_MS, now, LOGIN_ATTEMPTS + 1, now).first<{ count: number; expires_at: number }>();
  if (attempts && attempts.count > LOGIN_ATTEMPTS) {
    return reply({ error: 'Too many attempts. Try again in a few minutes.' }, 429, {
      'Retry-After': String(Math.ceil((attempts.expires_at - now) / 1000)),
    });
  }

  const entered = await passwordDigest(env, password);
  if (!crypto.subtle.timingSafeEqual(encoder.encode(owner.digest), encoder.encode(entered))) {
    throw new RequestError(401, 'That password is incorrect.');
  }
  const session: OwnerSession = { token: hex(crypto.getRandomValues(new Uint8Array(32))), expiresAt: Date.now() + SESSION_MS };
  const results = await env.DB.batch([
    env.DB.prepare('DELETE FROM login_attempts WHERE source = ? OR expires_at <= ?').bind(source, now),
    env.DB.prepare('DELETE FROM sessions WHERE expires_at <= ? OR generation <> (SELECT generation FROM owner WHERE id = 1)').bind(now),
    env.DB.prepare('INSERT INTO sessions (token, expires_at, generation) SELECT ?, ?, generation FROM owner WHERE id = 1 AND digest = ?')
      .bind(await digest(session.token), session.expiresAt, entered),
  ]);
  if (results[2].meta.changes !== 1) throw new RequestError(401, 'The owner password changed. Log in again.');
  return session;
}
