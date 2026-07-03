from config import client

def risk_agent(data):
    try:
        revenue = float(data.get("revenue") or 0)
        burn = float(data.get("burnRate") or 0)
        funding = float(data.get("funding") or 0)
        growth = float(data.get("growthRate") or 0)

        profit = revenue - burn
        runway = funding / burn if burn > 0 else 0

        # 🔥 BACKEND CONTROL (MOST IMPORTANT)
        if runway > 12:
            risk_level = "low"
        elif runway >= 6:
            risk_level = "medium"
        else:
            risk_level = "high"

        prompt = f"""
Startup Data:
- Profit: ₹{profit}
- Runway: {round(runway,1)} months
- Growth: {growth}%

Derived:
- Risk Level: {risk_level}

TASK:
Write a 4-line paragraph:
1. financial condition (profit)
2. cash runway risk
3. operational risk (growth)
4. final risk conclusion

STRICT RULES:
- DO NOT change risk level ({risk_level})
- DO NOT assume anything
- DO NOT predict future
- Use only given numbers
- Keep explanation practical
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
                {"role": "system", "content": "Strict risk analyst. No assumptions."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
            max_tokens=160
        )

        return res.choices[0].message.content.strip()

    except Exception as e:
        print("Risk Error:", e)
        return "Risk insight unavailable."