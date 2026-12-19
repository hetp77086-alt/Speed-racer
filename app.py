import os
import sqlite3
from flask import Flask, render_template, request, jsonify

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "speed_racer.db")
SCHEMA_PATH = os.path.join(BASE_DIR, "schema.sql")

app = Flask(__name__)


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create the SQLite database and table if they do not exist."""
    with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
        script = f.read()
    conn = get_db()
    try:
        conn.executescript(script)
        conn.commit()
    finally:
        conn.close()


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/scores", methods=["GET"])
def get_scores():
    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT player_name, score, created_at FROM scores "
            "ORDER BY score DESC, created_at ASC LIMIT 10"
        ).fetchall()
    finally:
        conn.close()
    return jsonify([dict(r) for r in rows])


@app.route("/api/scores", methods=["POST"])
def save_score():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()[:15] or "Racer"
    try:
        score = max(0, int(data.get("score", 0)))
    except (TypeError, ValueError):
        return jsonify(error="Invalid score"), 400

    conn = get_db()
    try:
        conn.execute(
            "INSERT INTO scores (player_name, score) VALUES (?, ?)", (name, score)
        )
        conn.commit()
    finally:
        conn.close()
    return jsonify(ok=True), 201


init_db()

if __name__ == "__main__":
    app.run(debug=True)
