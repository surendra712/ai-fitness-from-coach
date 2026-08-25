# database.py
# Small helper functions for talking to the SQLite database.
# Every function here does ONE simple job.

import sqlite3
from config import DATABASE_PATH


def get_connection():
    """Open a connection to the SQLite database file."""
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row  # lets us read rows like dictionaries
    return connection


def init_db():
    """Create the sessions table if it does not exist yet."""
    connection = get_connection()
    with open("schema.sql", "r") as schema_file:
        connection.executescript(schema_file.read())
    connection.commit()
    connection.close()


def save_session(session_data):
    """
    Save one finished workout session to the database.
    session_data is a dictionary with the keys:
    exercise, total_reps, depth_errors, valgus_errors, duration_seconds, created_at
    """
    connection = get_connection()
    connection.execute(
        """
        INSERT INTO sessions
            (exercise, total_reps, depth_errors, valgus_errors, duration_seconds, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            session_data["exercise"],
            session_data["total_reps"],
            session_data["depth_errors"],
            session_data["valgus_errors"],
            session_data["duration_seconds"],
            session_data["created_at"],
        ),
    )
    connection.commit()
    connection.close()


def get_all_sessions():
    """Return every saved session, most recent first."""
    connection = get_connection()
    rows = connection.execute(
        "SELECT * FROM sessions ORDER BY id DESC"
    ).fetchall()
    connection.close()
    # Convert sqlite3.Row objects into plain dictionaries for easy JSON output
    return [dict(row) for row in rows]
