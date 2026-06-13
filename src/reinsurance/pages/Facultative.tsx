import { useEffect, useState } from "react";
import { api, formatAed, formatPct } from "../api/client";
import type { Facultative } from "../types";
import { DataTable, Panel } from "../components/ui";
import { StatusBadge } from "../components/StatusBadge";

const WORKFLOW = ["submission", "market_placement", "offered", "bound"];

export function FacultativePage() {
  const [items, setItems] = useState<Facultative[]>([]);
  const [selected, setSelected] = useState<Facultative | null>(null);

  useEffect(() => {
    api.facultative().then((r) => setItems(r.items));
  }, []);

  const openDetail = async (f: Facultative) => {
    setSelected(await api.fac(f.id));
  };

  const advanceWorkflow = async () => {
    if (!selected) return;
    const idx = WORKFLOW.indexOf(selected.workflow_stage);
    const next = WORKFLOW[Math.min(idx + 1, WORKFLOW.length - 1)];
    const status = next === "bound" ? "bound" : next === "offered" ? "offered" : selected.status;
    const updated = await api.updateFac(selected.id, { status, workflow_stage: next });
    setSelected(updated);
    api.facultative().then((r) => setItems(r.items));
  };

  return (
    <div className="ri-page">
      <p className="ri-lead">
        Facultative outward placement for risks exceeding treaty capacity — slip lines, market placement, binding.
      </p>
      <Panel title="Facultative Register">
        <DataTable
          rows={items}
          onRowClick={openDetail}
          columns={[
            { key: "reference", label: "Reference" },
            { key: "insured", label: "Insured" },
            { key: "line_of_business", label: "LOB" },
            { key: "sum_insured", label: "Sum Insured", render: (r) => formatAed(r.sum_insured) },
            { key: "facultative_cession", label: "Fac Cession", render: (r) => formatAed(r.facultative_cession) },
            { key: "workflow_stage", label: "Stage", render: (r) => <StatusBadge status={r.workflow_stage} /> },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      </Panel>

      {selected && (
        <Panel
          title={`Fac Slip — ${selected.reference}`}
          action={
            <div className="ri-actions">
              {selected.workflow_stage !== "bound" && (
                <button type="button" className="ri-btn" onClick={advanceWorkflow}>Advance workflow →</button>
              )}
              <button type="button" className="ri-btn-ghost" onClick={() => setSelected(null)}>Close</button>
            </div>
          }
        >
          <div className="ri-workflow">
            {WORKFLOW.map((w) => (
              <span key={w} className={`ri-wf-step${selected.workflow_stage === w ? " active" : ""}${WORKFLOW.indexOf(w) < WORKFLOW.indexOf(selected.workflow_stage) ? " done" : ""}`}>
                {w.replace(/_/g, " ")}
              </span>
            ))}
          </div>
          <div className="ri-detail-grid">
            <dl className="ri-dl">
              <dt>Insured</dt><dd>{selected.insured}</dd>
              <dt>Risk</dt><dd>{selected.risk_description}</dd>
              <dt>Period</dt><dd>{selected.inception} → {selected.expiry}</dd>
              <dt>Sum Insured</dt><dd>{formatAed(selected.sum_insured)}</dd>
              <dt>Retention</dt><dd>{formatAed(selected.retention)}</dd>
              <dt>Fac cession</dt><dd>{formatAed(selected.facultative_cession)}</dd>
              <dt>Premium / Rate</dt><dd>{formatAed(selected.premium)} @ {formatPct(selected.rate_pct)}</dd>
              <dt>Broker</dt><dd>{selected.broker_name}</dd>
            </dl>
            <div>
              <h3>Signed Lines</h3>
              {(selected.slip_lines_detail ?? selected.slip_lines).length ? (
                <table className="ri-table ri-table--compact">
                  <thead><tr><th>Reinsurer</th><th>Line</th><th>Status</th></tr></thead>
                  <tbody>
                    {(selected.slip_lines_detail ?? selected.slip_lines).map((sl) => (
                      <tr key={sl.reinsurer_id}>
                        <td>{sl.reinsurer_name ?? sl.reinsurer_id}</td>
                        <td>{formatPct(sl.signed_line_pct)}</td>
                        <td><StatusBadge status={sl.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="ri-empty">No market lines yet — submission stage</p>
              )}
            </div>
          </div>
          <p className="ri-notes">{selected.notes}</p>
        </Panel>
      )}
    </div>
  );
}
