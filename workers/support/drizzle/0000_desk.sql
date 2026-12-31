CREATE TABLE tickets (
 id INTEGER PRIMARY KEY AUTOINCREMENT, proof TEXT UNIQUE NOT NULL,
 topic TEXT NOT NULL, tool TEXT NOT NULL, market TEXT NOT NULL, experience TEXT NOT NULL,
 state TEXT NOT NULL, thread TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1,
 created INTEGER NOT NULL, updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX recent ON tickets(updated);
