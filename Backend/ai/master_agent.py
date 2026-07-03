from ai.market_agent import market_agent
from ai.pricing_agent import pricing_agent
from ai.customer_agent import customer_agent
from ai.risk_agent import risk_agent

def run_agents(data):
    market = market_agent(data)
    pricing = pricing_agent(data)
    customer = customer_agent(data)
    risk = risk_agent(data)

    recommendation = f"""
MARKET:
{market}

PRICING:
{pricing}

CUSTOMER:
{customer}

RISK:
{risk}
"""

    return {
        "market": market,
        "pricing": pricing,
        "customer": customer,
        "risk": risk,
        "final_advice": recommendation
    }