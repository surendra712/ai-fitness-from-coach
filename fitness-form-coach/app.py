# app.py
# This is the ONLY file you run. It just wires everything together.
# Run it with:  python app.py

from flask import Flask, render_template
from database import init_db
from session_routes import session_routes
from config import FLASK_HOST, FLASK_PORT, DEBUG_MODE

app = Flask(__name__)

# Register the session-related API routes (see session_routes.py)
app.register_blueprint(session_routes)


@app.route("/")
def home():
    """Show the main page with the webcam and stats panel."""
    return render_template("index.html")


@app.route("/history")
def history():
    """Show the past-sessions history page."""
    return render_template("history.html")


if __name__ == "__main__":
    init_db()  # make sure the database and table exist before we start
    app.run(host=FLASK_HOST, port=FLASK_PORT, debug=DEBUG_MODE)
