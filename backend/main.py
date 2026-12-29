from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict
import datetime as dt

app = FastAPI(title="Investment Access MVP API", version="0.1.0")

# CORS for local dev + Vercel preview
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,  # wildcard origins are invalid with credentials
    allow_methods=["*"],
    allow_headers=["*"],
)

class IPSInput(BaseModel):
    age: int = Field(..., ge=18, le=100)
    income: float = Field(..., ge=0)
    risk_level: str = Field(..., description="low | medium | high")
    goal_name: str = "General Goal"
    target_amount: float = Field(..., ge=100)
    years: int = Field(..., ge=1, le=60)
    liquidity_need: str = "low"  # low | medium | high

class IPSOutput(BaseModel):
    goal_name: str
    years: int
    target_amount: float
    recommended_contribution_monthly: float
    expected_return_pa: float
    expected_vol_pa: float
    allocation: Dict[str, float]
    policy_notes: List[str]

RISK_MAP = {
    "low":    {"ret": 0.05, "vol": 0.06, "mix": {"Bonds": 0.70, "Equities": 0.20, "Cash": 0.10}},
    "medium": {"ret": 0.08, "vol": 0.12, "mix": {"Bonds": 0.45, "Equities": 0.45, "Cash": 0.10}},
    "high":   {"ret": 0.12, "vol": 0.20, "mix": {"Bonds": 0.20, "Equities": 0.70, "Cash": 0.10}},
}

def monthly_saving_needed(fv: float, years: int, exp_ret_pa: float) -> float:
    """Level monthly contribution to reach target FV with monthly compounding."""
    r = exp_ret_pa / 12.0
    n = years * 12
    if r == 0:
        return fv / n
    return fv * r / ((1 + r)**n - 1)

@app.get("/health")
def health():
    return {"status": "ok", "time": dt.datetime.now(dt.timezone.utc).isoformat()}

@app.post("/ips", response_model=IPSOutput)
def generate_ips(payload: IPSInput):
    risk_key = payload.risk_level.strip().lower()
    if risk_key not in RISK_MAP:
        raise HTTPException(status_code=422, detail="risk_level must be low, medium or high")
    profile = RISK_MAP[risk_key]

    # Adjust expected return slightly for liquidity needs
    ret = profile["ret"]
    if payload.liquidity_need == "high":
        ret -= 0.01
    elif payload.liquidity_need == "low":
        ret += 0.005
    vol = profile["vol"]

    mix = dict(profile["mix"])

    # Simple monthly contribution calc
    contrib = monthly_saving_needed(payload.target_amount, payload.years, ret)

    notes = [
        f"Risk level: {risk_key.title()}",
        f"Time horizon: {payload.years} years",
        "Policy: Rebalance annually or if drift > 5%.",
        "Contributions: Automate monthly funding to stay on track.",
        "Liquidity sleeve (Cash) set at 10% baseline for emergencies."
    ]

    return IPSOutput(
        goal_name=payload.goal_name,
        years=payload.years,
        target_amount=payload.target_amount,
        recommended_contribution_monthly=round(contrib, 2),
        expected_return_pa=round(ret, 4),
        expected_vol_pa=round(vol, 4),
        allocation=mix,
        policy_notes=notes
    )

class SimInput(BaseModel):
    initial_amount: float = Field(0.0, ge=0)
    monthly_contribution: float = Field(50.0, ge=0)
    years: int = Field(5, ge=1, le=60)
    expected_return_pa: float = Field(0.08, gt=-1, le=1)

class SimPoint(BaseModel):
    month: int
    value: float

class SimOutput(BaseModel):
    series: List[SimPoint]
    final_value: float

@app.post("/simulate", response_model=SimOutput)
def simulate_portfolio(payload: SimInput):
    r = payload.expected_return_pa / 12.0
    n = payload.years * 12
    value = payload.initial_amount
    series = []
    for m in range(1, n + 1):
        value = value * (1 + r) + payload.monthly_contribution
        series.append(SimPoint(month=m, value=round(value, 2)))
    return SimOutput(series=series, final_value=round(value, 2))
