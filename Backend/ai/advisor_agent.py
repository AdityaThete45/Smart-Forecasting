from config import client
import time


def advisor_agent(startup_data, agent_results, retrieved_docs):
    prompt = f"""
You are a startup advisor.

You MUST ONLY use the following data.

----------------------------------
STARTUP DATA:
----------------------------------
Revenue: ₹{startup_data.get('revenue')}
Burn Rate: ₹{startup_data.get('burnRate')}
Growth Rate: {startup_data.get('growthRate')}%
Users: {startup_data.get('mau')}
Retention: {startup_data.get('retention')}
CAC: ₹{startup_data.get('cac')}

----------------------------------
STRICT RULES:
----------------------------------
- DO NOT assume any values
- DO NOT use external knowledge
- DO NOT generate generic advice
- Every statement must use given numbers

----------------------------------
TASK:
----------------------------------
1. Is startup profitable? (yes/no + reason)
2. Risk level (Low/Medium/High)
3. 3 specific actions based on data
"""

    for _ in range(2):
        try:
            response = client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[
                    {"role": "system", "content": "You are a strict startup consultant."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2,
                max_tokens=250
            )

            return response.choices[0].message.content

        except Exception as e:
            print("Retrying advisor...")
            time.sleep(1)

    return "Advisor failed due to API limit."