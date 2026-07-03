from config import client

def market_agent(data):
    try:
        users = float(data.get("mau") or 0)
        growth = float(data.get("growthRate") or 0)

        # -----------------------------
        # HARD LOGIC (CONTROL)
        # -----------------------------
        demand = "strong" if users >= 10000 else "moderate" if users >= 1000 else "low"
        growth_label = "high" if growth >= 15 else "moderate" if growth >= 5 else "low"

        # -----------------------------
        # FINAL PROMPT (STABLE)
        # -----------------------------
        prompt = f"""
Startup data:
- Users: {users}
- Growth Rate: {growth}%

Derived:
- Market demand: {demand}
- Growth level: {growth_label}

TASK:
Write a 4-line paragraph:

1. Explain demand using "{demand}" and users
2. Explain meaning of this demand (no future prediction)
3. Explain growth using EXACT label "{growth_label}" (DO NOT change it)
4. Give overall position combining both

STRICT RULES:
- DO NOT change labels ({demand}, {growth_label})
- DO NOT interpret growth differently
- DO NOT say moderate if label is high
- DO NOT predict future
- Use only given numbers
- DO NOT assume anything beyond given data
- DO NOT explain reasons not present in data
- DO NOT predict future (no "if", "may", "could")
- Use only given numbers
- DO NOT assume anything beyond given data
- DO NOT predict future (no "will", "may", "long term")
- DO NOT convert values (0.75 → 75%)
- DO NOT create contradictions
"""

        res = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": "You are a strict startup analyst. No prediction."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
            max_tokens=180
        )

        return res.choices[0].message.content.strip()

    except Exception as e:
        print("Market Error:", e)
        return "Market insight unavailable."