import { AI_CATEGORIES, AI_STATUSES, NOTE_LIMITS, safeWebUrl, type NoteContent, type NoteScope } from '../shared/notes';

export class RequestError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export async function readJson(request: Request, limit: number): Promise<Record<string, unknown>> {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json' || !request.body) {
    throw new RequestError(415, 'Send a JSON request.');
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let bytes = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > limit) {
      await reader.cancel();
      throw new RequestError(413, 'The request is too large.');
    }
    text += decoder.decode(value, { stream: true });
  }
  text += decoder.decode();
  try {
    const parsed: unknown = JSON.parse(text);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // Both malformed JSON and non-object JSON use the same response.
  }
  throw new RequestError(400, 'Send a valid JSON object.');
}

function field(value: unknown, max: number, name: string): string {
  if (typeof value !== 'string' || value.length > max) {
    throw new RequestError(400, `${name} must be at most ${max} characters.`);
  }
  return value.trim();
}

function option<T extends string>(value: unknown, options: readonly T[], name: string): T {
  if (typeof value === 'string' && (options as readonly string[]).includes(value)) return value as T;
  throw new RequestError(400, `Choose a valid ${name}.`);
}

export function validateNote(body: Record<string, unknown>): NoteContent {
  const { scope } = body;
  if (typeof scope !== 'string' || !/^(home|learn|deep|ai|topic:[a-z0-9-]{1,64})$/.test(scope)) {
    throw new RequestError(400, 'Choose a note section.');
  }
  const suppliedTitle = field(body.title ?? '', NOTE_LIMITS.title, 'Title');
  const content = field(body.content, NOTE_LIMITS.content, 'Note');
  const visibility = option(body.visibility, ['public', 'private'] as const, 'visibility');
  const inputUrl = field(body.url ?? '', NOTE_LIMITS.url, 'Link');
  const url = inputUrl ? safeWebUrl(inputUrl) : undefined;
  if (inputUrl && !url) throw new RequestError(400, 'Enter a valid HTTP or HTTPS link.');
  if (!content && !url) throw new RequestError(400, 'Add some text or a link.');
  const title = suppliedTitle || (content ? content.split('\n')[0] : new URL(url!).hostname).slice(0, NOTE_LIMITS.title).trim();

  const note: NoteContent = { scope: scope as NoteScope, title, content, visibility, url };
  if (scope === 'ai') {
    note.category = option(body.category, AI_CATEGORIES, 'category');
    note.status = option(body.status, AI_STATUSES, 'reading status');
    if (!Array.isArray(body.tags) || body.tags.length > NOTE_LIMITS.tags) {
      throw new RequestError(400, `Use at most ${NOTE_LIMITS.tags} tags.`);
    }
    note.tags = [...new Set(body.tags.map((tag) => field(tag, NOTE_LIMITS.tag, 'Tag')).filter(Boolean))];
  }
  return note;
}
