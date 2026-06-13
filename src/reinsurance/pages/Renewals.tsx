import { useEffect, useState } from "react";
import { api } from "../api/client";
import type { Renewal } from "../types";
import { DataTable, Panel } from "../components/ui";
import { StatusBadge } from "../components/StatusBadge";

const STATUSES = ["not_started", "planning", "in_negotiation", "submitted", "bound"];

export function RenewalsPage() {
  const [items, setItems] = useState<Renewal[]>([]);

  const load = () => api.renewals().then((r) => setItems(r.items));

  useEffect(() => { load(); }, []);

  const advance = async (r: Renewal) => {
    const idx = STATUSES.indexOf(r.status);
    const next = STATUSES[Math.min(idx + 1, STATUSES.length - 1)];
    await api.updateRenewal(r.id, next);
    load();
  };

  return (
    <div className="ri-page">
      <p className="ri-lead">
        Treaty and XOL renewal pipeline — programme review, market negotiation and binding for next period.
      </p>
      <Panel title="Renewal Pipeline">
        <DataTable
          rows={items}
          columns={[
            { key: "entity_name", label: "Programme" },
            { key: "entity_type", label: "Type", render: (r) => r.entity_type.toUpperCase() },
            { key: "expiring_reference", label: "Expiring ref." },
            { key: "renewal_date", label: "Target date" },
            { key: "priority", label: "Priority", render: (r) => <StatusBadge status={r.priority} /> },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
            { key: "assigned_to", label: "Owner" },
            {
              key: "action",
              label: "",
              render: (r) =>
                r.status !== "bound" ? (
                  <button type="button" className="ri-btn ri-btn--sm" onClick={() => advance(r)}>Advance →</button>
                ) : null,
            },
          ]}
        />
      </Panel>
      <Panel title="Renewal Notes">
        <ul className="ri-renewal-notes">
          {items.map((r) => (
            <li key={r.id}>
              <strong>{r.entity_name}</strong> — {r.notes}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
