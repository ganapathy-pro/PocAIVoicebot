import { useEffect, useState } from "react";
import { api, formatAed } from "../api/client";
import type { Cession, CessionSimulation } from "../types";
import { DataTable, Panel } from "../components/ui";
import { StatusBadge } from "../components/StatusBadge";

const LOBS = ["Motor", "Property", "Medical", "Marine", "Engineering"];

export function CessionsPage() {
  const [items, setItems] = useState<Cession[]>([]);
  const [sim, setSim] = useState<CessionSimulation | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    policy_number: "ADNIC-NEW-001",
    insured: "Sample Insured LLC",
    line_of_business: "Property",
    gross_premium: 250_000,
    sum_insured: 50_000_000,
  });

  useEffect(() => {
    api.cessions().then((r) => setItems(r.items));
  }, []);

  const runSim = async (apply: boolean) => {
    setLoading(true);
    try {
      const result = await api.simulateCession({ ...form, apply });
      setSim(result);
      if (apply) api.cessions().then((r) => setItems(r.items));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ri-page">
      <p className="ri-lead">
        Cession engine — allocates gross risks to Treaty (QS/Surplus), Facultative overflow, and XOL attachment.
      </p>

      <Panel title="Simulate New Cession">
        <div className="ri-form-grid">
          <label>
            Policy number
            <input value={form.policy_number} onChange={(e) => setForm({ ...form, policy_number: e.target.value })} />
          </label>
          <label>
            Insured
            <input value={form.insured} onChange={(e) => setForm({ ...form, insured: e.target.value })} />
          </label>
          <label>
            Line of business
            <select value={form.line_of_business} onChange={(e) => setForm({ ...form, line_of_business: e.target.value })}>
              {LOBS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </label>
          <label>
            Gross premium (AED)
            <input type="number" value={form.gross_premium} onChange={(e) => setForm({ ...form, gross_premium: +e.target.value })} />
          </label>
          <label>
            Sum insured (AED)
            <input type="number" value={form.sum_insured} onChange={(e) => setForm({ ...form, sum_insured: +e.target.value })} />
          </label>
        </div>
        <div className="ri-actions">
          <button type="button" className="ri-btn" disabled={loading} onClick={() => runSim(false)}>Simulate</button>
          <button type="button" className="ri-btn ri-btn--primary" disabled={loading} onClick={() => runSim(true)}>Apply cession</button>
        </div>
      </Panel>

      {sim && (
        <Panel title="Cession Allocation Result">
          <div className="ri-kpi-grid ri-kpi-grid--4">
            <div className="ri-kpi"><span>Ceded premium</span><strong>{formatAed(sim.summary.total_ceded_premium)}</strong></div>
            <div className="ri-kpi"><span>Ceded SI</span><strong>{formatAed(sim.summary.total_ceded_sum_insured)}</strong></div>
            <div className="ri-kpi"><span>Retention premium</span><strong>{formatAed(sim.summary.retention_premium)}</strong></div>
            <div className="ri-kpi"><span>Retention SI</span><strong>{formatAed(sim.summary.retention_sum_insured)}</strong></div>
          </div>
          <table className="ri-table">
            <thead><tr><th>Type</th><th>Reference</th><th>Ceded SI</th><th>Ceded Premium</th><th>Note</th></tr></thead>
            <tbody>
              {sim.allocations.map((a, i) => (
                <tr key={i}>
                  <td><StatusBadge status={String(a.type)} /></td>
                  <td>{String(a.treaty_reference ?? a.program_reference ?? "—")}</td>
                  <td>{a.ceded_sum_insured != null ? formatAed(Number(a.ceded_sum_insured)) : "—"}</td>
                  <td>{a.ceded_premium != null ? formatAed(Number(a.ceded_premium)) : a.xol_premium_allocation != null ? formatAed(Number(a.xol_premium_allocation)) : "—"}</td>
                  <td>{String(a.note ?? "")}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {sim.applied && <p className="ri-success">✓ Cession posted — ID: {sim.cession_id}</p>}
        </Panel>
      )}

      <Panel title="Posted Cessions">
        <DataTable
          rows={items}
          columns={[
            { key: "policy_number", label: "Policy" },
            { key: "insured", label: "Insured" },
            { key: "line_of_business", label: "LOB" },
            { key: "cession_type", label: "Type", render: (r) => <StatusBadge status={r.cession_type} /> },
            { key: "ceded_premium", label: "Ceded Prem.", render: (r) => formatAed(r.ceded_premium) },
            { key: "ceded_sum_insured", label: "Ceded SI", render: (r) => formatAed(r.ceded_sum_insured) },
            { key: "cession_date", label: "Date" },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      </Panel>
    </div>
  );
}
