from flask import Blueprint, request, jsonify
from ai.master_agent import run_agents

ai_bp = Blueprint("ai", __name__)

@ai_bp.route("/predict", methods=["POST"])
def predict():
    data = request.json

    # normalize
    data["funding"] = data.get("funding") or data.get("fundingAmount") or 0
    data["cac"] = data.get("cac") or 0
    data["mau"] = data.get("mau") or 0

    revenue = float(data.get("revenue", 0))
    burn = float(data.get("burnRate", 0))
    retention = float(data.get("retention", 0))
    funding = float(data.get("funding", 0))

    # 🔥 unified risk logic
    runway = funding / burn if burn > 0 else 0

    if runway > 24:
        risk_level = "Low"
    elif runway >= 6:
        risk_level = "Medium"
    else:
        risk_level = "High"

    # score
    score = 50
    if revenue > burn:
        score += 20
    if retention > 0.6:
        score += 15

    agent_results = run_agents(data)

    return jsonify({
        "success_score": score,
        "risk_level": risk_level,
        "revenue": int(revenue * 6),
        "recommendation": agent_results["final_advice"],
        "agents": agent_results
    })