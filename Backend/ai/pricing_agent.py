from config import client

def pricing_agent(data):
    try:
        revenue = float(data.get("revenue") or 0)
        burn = float(data.get("burnRate") or 0)
        users = float(data.get("mau") or 1)
        cac = float(data.get("cac") or 0)

        rpu = revenue / users if users > 0 else 0
        profit = revenue - burn

        efficiency = "efficient" if rpu > cac else "inefficient"
        profitability = "profitable" if profit > 0 else "loss-making"

        prompt = f"""
Startup Data:
- Revenue per user (RPU): ₹{round(rpu,2)}
- Customer Acquisition Cost (CAC): ₹{cac} per user
- Overall Monthly Profit/Loss: ₹{profit}

Derived Facts:
- Pricing Efficiency: {efficiency} (defined as RPU vs CAC per user)
- Profitability Status: {profitability}

TASK:
Write a 4-line paragraph:
1. State that pricing is "{efficiency}" by comparing Revenue per User (₹{round(rpu,2)}) directly to CAC (₹{cac} per user).
2. Explain what this pricing efficiency label means (if RPU is less than CAC, we lose money on each new customer acquired).
3. State the overall company profitability status ("{profitability}" with a profit/loss of ₹{profit}).
4. Explain how the company is {profitability} overall (e.g. if profitable but pricing is inefficient, explain that existing user volume or low monthly burn keeps the company overall profitable, but unit economics must be optimized).

STRICT RULES:
- DO NOT change labels ("{efficiency}", "{profitability}")
- DO NOT compare company-wide overall costs/burn to a single user's RPU. Only compare RPU to CAC.
- DO NOT predict future.
- Use only given numbers.
- DO NOT create contradictions.
"""

        res = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": "Strict financial analyst. Clear logic, no confusion."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
            max_tokens=180
        )

        return res.choices[0].message.content.strip()

    except Exception as e:
        print("Pricing Error:", e)
        return "Pricing insight unavailable."