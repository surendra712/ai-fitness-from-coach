-- schema.sql
-- One simple table that stores one row per finished workout session.

CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    exercise TEXT NOT NULL,
    total_reps INTEGER NOT NULL,
    depth_errors INTEGER NOT NULL,
    valgus_errors INTEGER NOT NULL,
    duration_seconds INTEGER NOT NULL,
    created_at TEXT NOT NULL
);
