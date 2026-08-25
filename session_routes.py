# session_routes.py
# All the API endpoints related to saving/reading workout sessions.
# Kept separate from app.py so app.py stays small.

from flask import Blueprint, jsonify, request
from database import save_session, get_all_sessions

session_routes = Blueprint("session_routes", __name__)


@session_routes.route("/api/sessions", methods=["POST"])
def create_session():
    """Save a finished workout session sent from the browser."""
    session_data = request.get_json()

    required_fields = [
        "exercise",
        "total_reps",
        "depth_errors",
        "valgus_errors",
        "duration_seconds",
        "created_at",
    ]
    missing = [field for field in required_fields if field not in session_data]
    if missing:
        return jsonify({"error": f"Missing fields: {missing}"}), 400

    save_session(session_data)
    return jsonify({"message": "Session saved successfully"}), 201


@session_routes.route("/api/sessions", methods=["GET"])
def list_sessions():
    """Return all previously saved sessions."""
    sessions = get_all_sessions()
    return jsonify(sessions), 200
