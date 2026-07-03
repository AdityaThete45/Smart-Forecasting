from config import client

def customer_agent(data):
    try:
        retention = float(data.get("retention") or 0)
        users = float(data.get("mau") or 0)
        cac = float(data.get("cac") or 0)

        # 🔥 BACKEND CONTROL
        loyalty = "high" if retention >= 0.6 else "moderate" if retention >= 0.3 else "low"
        engagement = "strong" if users >= 10000 else "moderate" if users >= 1000 else "weak"
        acquisition = "efficient" if cac <= 10 else "average" if cac <= 30 else "expensive"

        prompt = f"""
Startup Data:
- Retention Rate: {retention} (where 1.0 is 100% retention)
- Monthly Active Users: {users}
- Customer Acquisition Cost (CAC): ₹{cac} per user

Derived Facts (defined as standard thresholds):
- Customer Loyalty: {loyalty} (based on retention rate of {retention})
- User Engagement: {engagement} (based on {users} monthly active users)
- Acquisition Cost Efficiency: {acquisition} (based on CAC of ₹{cac} per user)

TASK:
Write a 4-line paragraph:
1. State that customer loyalty is "{loyalty}" based on the retention rate of {retention} (convert retention to percentage, e.g. 0.12 is 12%).
2. Explain what this loyalty level means (e.g. if retention is 12%, only 12% of customers return, meaning the product has a churn issue).
3. State that user engagement is "{engagement}" with {users} monthly active users.
4. State that the customer acquisition cost (CAC) is ₹{cac} per user, which is "{acquisition}", and give a brief concluding insight on user acquisition strategy.

STRICT RULES:
- DO NOT change labels ("{loyalty}", "{engagement}", "{acquisition}")
- Always refer to CAC as "₹{cac} per user" (do not state it is the total cost for the whole user base).
- Treat all Derived Facts as absolute truths; do not output meta-comments like "not specified" or "not defined".
- DO NOT predict future.
- Use only given numbers.
- DO NOT create contradictions.
"""

        res = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": "Strict customer analyst. No assumptions."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
            max_tokens=160
        )

        return res.choices[0].message.content.strip()

    except Exception as e:
        print("Customer Error:", e)
        return "Customer insight unavailable."