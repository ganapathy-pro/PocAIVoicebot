import { useEffect, useState } from "react";
import { api, formatAed } from "../api/client";
import type { PremiumAccount } from "../types";
import { DataTable, Panel } from "../components/ui";
import { StatusBadge } from "../components/StatusBadge";

export function PremiumPage() {
  const [items, setItems] = useState<PremiumAccount[]>([]);

  useEffect(() => {
    api.premiumAccounts().then((r) => setItems(r.items));
  }, []);

  const totalCeded = items.reduce((s, i) => s + i.ceded_premium, 0);
  const totalNet = items.reduce((s, i) => s + i.net_ceded, 0);
  const totalComm = items.reduce((s, i) => s + i.commission, 0);

  return (
    <div className="ri-page">
      <p className="ri-lead">
        Treaty premium accounting — ceded premium, reinsurance commission, net ceded and quarterly settlement.
      </p>
      <div className="ri-kpi-grid ri-kpi-grid--3">
        <div className="ri-kpi ri-kpi--accent"><span>Total ceded</span><strong>{formatAed(totalCeded)}</strong></div>
        <div className="ri-kpi"><span>Commission</span><strong>{formatAed(totalComm)}</strong></div>
        <div className="ri-kpi"><span>Net ceded</span><strong>{formatAed(totalNet)}</strong></div>
      </div>
      <Panel title="Quarterly Statements">
        <DataTable
          rows={items}
          columns={[
            { key: "treaty_reference", label: "Treaty" },
            { key: "treaty_name", label: "Name" },
            { key: "period", label: "Period" },
            { key: "gross_premium", label: "Gross", render: (r) => formatAed(r.gross_premium) },
            { key: "ceded_premium", label: "Ceded", render: (r) => formatAed(r.ceded_premium) },
            { key: "commission", label: "Commission", render: (r) => formatAed(r.commission) },
            { key: "net_ceded", label: "Net Ceded", render: (r) => formatAed(r.net_ceded) },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
            { key: "statement_date", label: "Statement date" },
          ]}
        />
      </Panel>
    </div>
  );
}
