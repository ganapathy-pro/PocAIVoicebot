import { useEffect, useState } from "react";
import { api, formatAed, formatPct } from "../api/client";
import type { XolProgram } from "../types";
import { DataTable, Panel } from "../components/ui";
import { StatusBadge } from "../components/StatusBadge";

export function XolPage() {
  const [items, setItems] = useState<XolProgram[]>([]);
  const [selected, setSelected] = useState<XolProgram | null>(null);

  useEffect(() => {
    api.xolPrograms().then((r) => setItems(r.items));
  }, []);

  const openDetail = async (p: XolProgram) => {
    setSelected(await api.xolProgram(p.id));
  };

  return (
    <div className="ri-page">
      <p className="ri-lead">
        Non-proportional Excess of Loss programmes with layered capacity — attachment, limit, ROL, reinstatements.
      </p>
      <Panel title="XOL Programmes">
        <DataTable
          rows={items}
          onRowClick={openDetail}
          columns={[
            { key: "reference", label: "Reference" },
            { key: "name", label: "Programme" },
            { key: "line_of_business", label: "LOB" },
            { key: "layers", label: "Layers", render: (r) => r.layers.length },
            { key: "aggregate_limit", label: "Agg. Limit", render: (r) => formatAed(r.aggregate_limit) },
            { key: "total_deposit_premium", label: "Deposit Premium", render: (r) => formatAed(r.total_deposit_premium) },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      </Panel>

      {selected && (
        <Panel title={`Layer Structure — ${selected.name}`} action={<button type="button" className="ri-btn-ghost" onClick={() => setSelected(null)}>Close</button>}>
          <p className="ri-meta">{selected.reference} · {selected.basis.replace(/_/g, " ")} · Broker: {selected.broker_name}</p>
          <div className="ri-layer-stack">
            {selected.layers.map((layer) => {
              const used = layer.limit - layer.remaining_limit;
              const pct = layer.limit ? (used / layer.limit) * 100 : 0;
              return (
                <div key={layer.layer_no} className="ri-layer-card">
                  <div className="ri-layer-head">
                    <strong>Layer {layer.layer_no}</strong>
                    <span>{layer.name}</span>
                    <StatusBadge status={used > 0 ? "open" : "active"} />
                  </div>
                  <div className="ri-layer-visual">
                    <div className="ri-layer-bar">
                      <div className="ri-layer-burn" style={{ width: `${pct}%` }} />
                    </div>
                    <span>{formatAed(layer.remaining_limit)} remaining of {formatAed(layer.limit)}</span>
                  </div>
                  <dl className="ri-dl ri-dl--inline">
                    <dt>Attachment</dt><dd>{formatAed(layer.attachment)}</dd>
                    <dt>Limit</dt><dd>{formatAed(layer.limit)}</dd>
                    <dt>ROL</dt><dd>{formatPct(layer.rate_on_line_pct)}</dd>
                    <dt>Deposit</dt><dd>{formatAed(layer.deposit_premium)}</dd>
                    <dt>Reinstatements</dt><dd>{layer.reinstatements} @ {layer.reinstatement_rate_pct}%</dd>
                    <dt>Burn YTD</dt><dd>{formatAed(layer.burning_cost_ytd)}</dd>
                  </dl>
                  <table className="ri-table ri-table--compact">
                    <thead><tr><th>Reinsurer</th><th>Share</th><th>Leader</th></tr></thead>
                    <tbody>
                      {(layer.participants_detail ?? layer.participants).map((p) => (
                        <tr key={p.reinsurer_id}>
                          <td>{p.reinsurer_name ?? p.reinsurer_id}</td>
                          <td>{formatPct(p.share_pct)}</td>
                          <td>{p.leader ? "✓" : ""}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {layer.claims_on_layer?.length ? (
                    <p className="ri-layer-claims">Claims on layer: {layer.claims_on_layer.join(", ")}</p>
                  ) : null}
                </div>
              );
            })}
          </div>
          <p className="ri-notes">{selected.notes}</p>
        </Panel>
      )}
    </div>
  );
}
