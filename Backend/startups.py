from flask import Blueprint, request, jsonify
from db import get_db

startup = Blueprint("startup", __name__)

@startup.route("/add_startup", methods=["POST"])
def add_startup():
    data = request.json
    conn = get_db()

    try:
        conn.execute("""
        INSERT INTO startups
        (user_id, name, sector, year, team_size, funding, revenue, burn_rate, growth_rate, mau, cac, retention)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            data.get("user_id"),
            data.get("name"),
            data.get("sector"),
            data.get("year"),
            data.get("teamSize"),
            data.get("funding"),
            data.get("revenue"),
            data.get("burnRate"),
            data.get("growthRate"),
            data.get("mau"),
            data.get("cac"),
            data.get("retention")
        ))

        conn.commit()
        conn.close()

        return jsonify({"message": "Startup added"})

    except Exception as e:
        print("Error:", e)
        return jsonify({"error": str(e)}), 500
