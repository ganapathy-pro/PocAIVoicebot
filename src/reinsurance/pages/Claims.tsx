import { useEffect, useState } from "react";
import { api, formatAed } from "../api/client";
import type { Claim } from "../types";
import { DataTable, Panel } from "../components/ui";
import { StatusBadge } from "../components/StatusBadge";

export function ClaimsPage() {
  const [items, setItems] = useState<Claim[]>([]);
  const [selected, setSelected] = useState<Claim | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () => api.claims().then((r) => setItems(r.items));

  useEffect(() => { load(); }, []);

  const openDetail = async (c: Claim) => {
    setSelected(await api.claim(c.id));
  };

  const calcRecovery = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      await api.calculateRecovery(selected.id);
      setSelected(await api.claim(selected.id));
      load();
    } finally {
      setBusy(false);
    }
  };

  const notify = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      await api.notifyReinsurers(selected.id);
      setSelected(await api.claim(selected.id));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ri-page">
      <p className="ri-lead">
        Claims outward recovery — treaty, facultative and XOL layer burn with reinsurer notification.
      </p>
      <Panel title="Claims Register">
        <DataTable
          rows={items}
          onRowClick={openDetail}
          columns={[
            { key: "claim_number", label: "Claim #" },
            { key: "insured", label: "Insured" },
            { key: "line_of_business", label: "LOB" },
            { key: "gross_incurred", label: "Incurred", render: (r) => formatAed(r.gross_incurred) },
            { key: "gross_outstanding", label: "OS", render: (r) => formatAed(r.gross_outstanding) },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      </Panel>

      {selected && (
        <Panel
          title={`Claim — ${selected.claim_number}`}
          action={
            <div className="ri-actions">
              <button type="button" className="ri-btn" disabled={busy} onClick={calcRecovery}>Calculate recovery</button>
              <button type="button" className="ri-btn ri-btn--primary" disabled={busy} onClick={notify}>Notify reinsurers</button>
              <button type="button" className="ri-btn-ghost" onClick={() => setSelected(null)}>Close</button>
            </div>
          }
        >
          <dl className="ri-dl ri-dl--inline">
            <dt>Policy</dt><dd>{selected.policy_number}</dd>
            <dt>Cause</dt><dd>{selected.cause}</dd>
            <dt>Date of loss</dt><dd>{selected.date_of_loss}</dd>
            <dt>Incurred / Paid / OS</dt>
            <dd>{formatAed(selected.gross_incurred)} / {formatAed(selected.gross_paid)} / {formatAed(selected.gross_outstanding)}</dd>
          </dl>

          {selected.xol_burn && (
            <div className="ri-alert">
              XOL burn: Layer {selected.xol_burn.layer_no} — {formatAed(selected.xol_burn.amount)}
            </div>
          )}

          <h3>Recoveries</h3>
          <table className="ri-table">
            <thead><tr><th>Type</th><th>Source</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {(selected.recoveries_detail ?? selected.recoveries).map((rec, i) => (
                <tr key={i}>
                  <td><StatusBadge status={rec.type} /></td>
                  <td>{rec.treaty_name ?? rec.program_name ?? rec.type}</td>
                  <td>{formatAed(rec.recovery_amount)}</td>
                  <td><StatusBadge status={rec.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
    </div>
  );
}
