CREATE TABLE owner (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  digest TEXT NOT NULL,
  generation INTEGER NOT NULL,
  synced_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  visibility TEXT NOT NULL CHECK (visibility IN ('public', 'private')),
  revision INTEGER NOT NULL,
  updated_at TEXT NOT NULL,
  payload TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX public_notes ON notes (visibility, updated_at DESC);
--> statement-breakpoint
CREATE TABLE sessions (token TEXT PRIMARY KEY, expires_at INTEGER NOT NULL, generation INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE login_attempts (source TEXT PRIMARY KEY, count INTEGER NOT NULL, expires_at INTEGER NOT NULL);
