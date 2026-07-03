import sqlite3
from flask import Blueprint, request, jsonify
from db import get_db


auth = Blueprint("auth", __name__)

@auth.route("/signup", methods=["POST"])
def signup():
    data = request.json
    conn = get_db()
    try:
        conn.execute(
            "INSERT INTO users (name,email,password) VALUES (?,?,?)",
            (data["name"], data["email"], data["password"])
        )
        conn.commit()
        return jsonify({"message": "User created"}), 201
    except sqlite3.IntegrityError:
        return jsonify({"error": "Email already registered"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@auth.route("/login", methods=["POST"])
def login():
    data = request.json
    conn = get_db()

    user = conn.execute(
        "SELECT * FROM users WHERE email=? AND password=?",
        (data["email"], data["password"])
    ).fetchone()

    if user:
        return jsonify({
            "id": user["id"],
            "name": user["name"],
            "email": user["email"]
        })
    else:
        return jsonify({"error": "Invalid email or password"}), 401
