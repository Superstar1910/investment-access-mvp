"use client";
import { useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";

export default function Home() {
  const [goal, setGoal] = useState("Retirement");
  const [age, setAge] = useState(30);
  const [income, setIncome] = useState(1200);
  const [risk, setRisk] = useState("medium");
  const [years, setYears] = useState(10);
  const [target, setTarget] = useState(10000);
  const [liquidity, setLiquidity] = useState("low");

  const [ips, setIps] = useState<any>(null);
  const [sim, setSim] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitIPS = async () => {
    setLoading(true);
    setError(null);
    setSim(null);
    try {
      const res = await fetch(`${API_BASE}/ips`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: Number(age),
          income: Number(income),
          risk_level: risk,
          goal_name: goal,
          target_amount: Number(target),
          years: Number(years),
          liquidity_need: liquidity,
        }),
      });
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const data = await res.json();
      setIps(data);
    } catch (e) {
      setIps(null);
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const runSim = async () => {
    if (!ips) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initial_amount: 0,
          monthly_contribution: ips.recommended_contribution_monthly,
          years: ips.years,
          expected_return_pa: ips.expected_return_pa,
        }),
      });
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const data = await res.json();
      setSim(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <header className="p-4 rounded-2xl bg-[var(--card)] border border-white/10">
        <h1 className="text-3xl font-semibold">Investment Access MVP</h1>
        <p className="text-sm text-[var(--muted)]">Goal → IPS → Simulator</p>
      </header>

      {error && <p role="alert" className="text-red-400 text-sm">{error}</p>}

      <section className="grid md:grid-cols-2 gap-6">
        <div className="p-4 rounded-2xl bg-[var(--card)] border border-white/10 space-y-3">
          <h2 className="text-xl font-semibold">Goal & Profile</h2>
          <div className="grid grid-cols-2 gap-3 items-center">
            <label>Goal</label>
            <input className="p-2 rounded bg-black/50" value={goal} onChange={(e)=>setGoal(e.target.value)} />
            <label>Age</label>
            <input className="p-2 rounded bg-black/50" type="number" value={age} onChange={(e)=>setAge(Number(e.target.value))} />
            <label>Monthly Income</label>
            <input className="p-2 rounded bg-black/50" type="number" value={income} onChange={(e)=>setIncome(Number(e.target.value))} />
            <label>Risk</label>
            <select className="p-2 rounded bg-black/50" value={risk} onChange={(e)=>setRisk(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <label>Years</label>
            <input className="p-2 rounded bg-black/50" type="number" value={years} onChange={(e)=>setYears(Number(e.target.value))} />
            <label>Target Amount</label>
            <input className="p-2 rounded bg-black/50" type="number" value={target} onChange={(e)=>setTarget(Number(e.target.value))} />
            <label>Liquidity need</label>
            <select className="p-2 rounded bg-black/50" value={liquidity} onChange={(e)=>setLiquidity(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <button onClick={submitIPS} className="mt-3 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20">
            {loading ? "Calculating..." : "Generate IPS"}
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--card)] border border-white/10">
          <h2 className="text-xl font-semibold">IPS Summary</h2>
          {!ips && <p className="text-[var(--muted)]">Fill your profile and click “Generate IPS”.</p>}
          {ips && (
            <div className="space-y-2 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <span>Goal:</span><span>{ips.goal_name}</span>
                <span>Horizon:</span><span>{ips.years} yrs</span>
                <span>Target:</span><span>${ips.target_amount}</span>
                <span>Expected Return (p.a.):</span><span>{(ips.expected_return_pa*100).toFixed(1)}%</span>
                <span>Expected Vol (p.a.):</span><span>{(ips.expected_vol_pa*100).toFixed(1)}%</span>
                <span>Monthly Contribution:</span><span>${ips.recommended_contribution_monthly}</span>
              </div>
              <div className="mt-3">
                <h3 className="font-semibold">Allocation</h3>
                <ul className="list-disc pl-5">
                  {Object.entries(ips.allocation).map(([k,v]) => (
                    <li key={k}>{k}: {(Number(v)*100).toFixed(0)}%</li>
                  ))}
                </ul>
              </div>
              <div className="mt-3">
                <h3 className="font-semibold">Policy Notes</h3>
                <ul className="list-disc pl-5">
                  {ips.policy_notes.map((n:string, i:number)=>(<li key={i}>{n}</li>))}
                </ul>
              </div>
              <button onClick={runSim} className="mt-4 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20">
                {loading ? "Running..." : "Run Simulator"}
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="p-4 rounded-2xl bg-[var(--card)] border border-white/10">
        <h2 className="text-xl font-semibold">Portfolio Simulator</h2>
        {!sim && <p className="text-[var(--muted)]">Run the simulator to forecast your goal.</p>}
        {sim && (
          <div className="space-y-2">
            <p>Final Value after {ips?.years} yrs: <b>${sim.final_value}</b></p>
            <div className="text-xs text-[var(--muted)]">Showing last 6 months:</div>
            <ul className="text-sm grid grid-cols-3 md:grid-cols-6 gap-1">
              {sim.series.slice(-6).map((p:any)=> (
                <li key={p.month} className="p-2 bg-black/40 rounded">{p.month}: ${p.value}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <footer className="py-6 text-center text-xs text-[var(--muted)]">
        Built for MVP validation — connect to custody/payments in Phase 2.
      </footer>
    </main>
  );
}