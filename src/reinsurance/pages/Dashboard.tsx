import { useEffect, useState } from "react";
import { api, formatAed } from "../api/client";
import type { DashboardStats } from "../types";
import { KpiCard, Panel } from "../components/ui";

export function DashboardPage() {
  const [data, setData] = useState<DashboardStats | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api.dashboard().then(setData).catch((e) => setErr(e.message));
  }, []);

  if (err) return <p className="ri-error">Failed to load dashboard: {err}</p>;
  if (!data) return <p className="ri-loading">Loading dashboard…</p>;

  const s = data.summary;
  return (
    <div className="ri-page">
      <p className="ri-lead">{data.company} — {data.program_year} Outward Programme Overview</p>
      <div className="ri-kpi-grid">
        <KpiCard title="Active Treaties" value={s.active_treaties} sub="QS + Surplus" />
        <KpiCard title="XOL Programs" value={s.xol_programs} sub={`${s.xol_layers_total} layers`} />
        <KpiCard title="Fac Placements" value={s.fac_placements} sub={`${s.fac_bound} bound`} accent />
        <KpiCard title="Open Claims" value={s.open_claims} />
        <KpiCard title="Ceded Premium YTD" value={formatAed(s.ceded_premium_ytd)} accent />
        <KpiCard title="Recovery YTD" value={formatAed(s.claims_recovery_ytd)} />
        <KpiCard title="Net RI Cost" value={formatAed(s.net_reinsurance_cost_ytd)} />
        <KpiCard title="Renewals (90d)" value={s.renewals_due_90d} />
      </div>

      <div className="ri-grid-2">
        <Panel title="Line of Business — Ceded Premium & Loss Ratio">
          <div className="ri-lob-bars">
            {data.lob_breakdown.map((l) => (
              <div key={l.lob} className="ri-lob-row">
                <span className="ri-lob-name">{l.lob}</span>
                <div className="ri-lob-bar-wrap">
                  <div
                    className="ri-lob-bar"
                    style={{ width: `${Math.min(100, (l.ceded_premium / 15_000_000) * 100)}%` }}
                  />
                </div>
                <span className="ri-lob-val">{formatAed(l.ceded_premium)}</span>
                <span className={`ri-lr ri-lr--${l.loss_ratio > 40 ? "high" : "ok"}`}>{l.loss_ratio}% LR</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="XOL Capacity">
          <dl className="ri-dl">
            <dt>Total programme limit</dt>
            <dd>{formatAed(data.xol_capacity.total_program_limit)}</dd>
            <dt>Layers with burn</dt>
            <dd>{data.xol_capacity.layers_burned}</dd>
            <dt>Remaining aggregate capacity</dt>
            <dd>{formatAed(data.xol_capacity.remaining_aggregate)}</dd>
          </dl>
        </Panel>
      </div>

      <Panel title="Recent Activity">
        <ul className="ri-activity">
          {data.recent_activity.map((a) => (
            <li key={a.ref}>
              <span className={`ri-act-type ri-act-type--${a.type}`}>{a.type}</span>
              <strong>{a.ref}</strong>
              <span>{a.desc}</span>
              <time>{a.date}</time>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
