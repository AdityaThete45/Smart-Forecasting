from flask import Blueprint, request, jsonify
from groq import Groq
import os

chat_bp = Blueprint("chat", __name__)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


@chat_bp.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.json

        user_message = data.get("message", "")
        history = data.get("history", [])

        revenue = float(data.get("revenue", 0))
        burn = float(data.get("burnRate", 0))
        growth = float(data.get("growthRate", 0))
        users = float(data.get("mau", 0))
        retention = float(data.get("retention", 0))
        cac = float(data.get("cac", 0))

        agents = data.get("agents", {})

        # 🔥 SYSTEM CONTEXT (STRICT CONTROL)
        context = f"""
You are a sharp and professional startup business advisor.

Startup Data:
Revenue: ₹{revenue}
Burn: ₹{burn}
Growth: {growth}%
Users: {users}
Retention: {retention}
CAC: ₹{cac}

AI Insights:
Market: {agents.get("market", "")}
Pricing: {agents.get("pricing", "")}
Customer: {agents.get("customer", "")}
Risk: {agents.get("risk", "")}

STRICT RULES:
- Use ONLY given data
- DO NOT invent numbers
- DO NOT assume missing values
- DO NOT perform multi-step calculations unless clearly possible
- DO NOT guess investment amount or ROI
- If insufficient data → say "cannot be determined exactly"

STYLE:
- Write like a professional, decision-focused startup consultant.
- Keep responses concise (3-5 sentences) by default.
- If the user explicitly asks for steps, lists, plans, summaries, or bullet points, you MUST use clean Markdown bullet points (`- Item`) and bolding (`**text**`) to structure your response clearly.
- Always remain practical, actionable, and metrics-driven.
"""

        # 🔥 BUILD MESSAGE FLOW (WITH MEMORY)
        messages = [
            {"role": "system", "content": context}
        ]

        # 🔥 ADD LAST CHAT HISTORY (IMPORTANT)
        for msg in history:
            role = "user" if msg["role"] == "user" else "assistant"
            messages.append({
                "role": role,
                "content": msg["text"]
            })

        # 🔥 CURRENT QUESTION
        messages.append({
            "role": "user",
            "content": user_message
        })

        # 🔥 LLM CALL
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=messages,
            temperature=0.2,
            max_tokens=250
        )

        return jsonify({
            "reply": response.choices[0].message.content.strip()
        })

    except Exception as e:
        print("Chat Error:", e)
        return jsonify({
            "reply": "AI error"
        })