import { useEffect, useState } from "react";
import { api, formatAed } from "../api/client";
import type { Bordereau, Treaty } from "../types";
import { DataTable, Panel } from "../components/ui";
import { StatusBadge } from "../components/StatusBadge";

export function BordereauxPage() {
  const [items, setItems] = useState<Bordereau[]>([]);
  const [treaties, setTreaties] = useState<Treaty[]>([]);
  const [form, setForm] = useState({
    type: "premium",
    treaty_id: "",
    period_from: "2025-06-01",
    period_to: "2025-06-30",
  });

  useEffect(() => {
    api.bordereaux().then((r) => setItems(r.items));
    api.treaties({ status: "active" }).then((r) => {
      setTreaties(r.items);
      if (r.items[0]) setForm((f) => ({ ...f, treaty_id: r.items[0].id }));
    });
  }, []);

  const generate = async () => {
    const b = await api.generateBordereau(form);
    setItems((prev) => [b, ...prev]);
  };

  return (
    <div className="ri-page">
      <p className="ri-lead">
        Premium and claims bordereaux — periodic data exchange with reinsurers for settlement and reconciliation.
      </p>

      <Panel title="Generate Bordereau">
        <div className="ri-form-grid">
          <label>
            Type
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="premium">Premium</option>
              <option value="claims">Claims</option>
            </select>
          </label>
          <label>
            Treaty
            <select value={form.treaty_id} onChange={(e) => setForm({ ...form, treaty_id: e.target.value })}>
              {treaties.map((t) => (
                <option key={t.id} value={t.id}>{t.reference}</option>
              ))}
            </select>
          </label>
          <label>
            Period from
            <input type="date" value={form.period_from} onChange={(e) => setForm({ ...form, period_from: e.target.value })} />
          </label>
          <label>
            Period to
            <input type="date" value={form.period_to} onChange={(e) => setForm({ ...form, period_to: e.target.value })} />
          </label>
        </div>
        <button type="button" className="ri-btn ri-btn--primary" onClick={generate}>Generate</button>
      </Panel>

      <Panel title="Bordereau Register">
        <DataTable
          rows={items}
          columns={[
            { key: "reference", label: "Reference" },
            { key: "type", label: "Type", render: (r) => <StatusBadge status={r.type} /> },
            { key: "period_from", label: "From" },
            { key: "period_to", label: "To" },
            { key: "record_count", label: "Records" },
            {
              key: "amount",
              label: "Amount",
              render: (r) =>
                r.type === "premium"
                  ? formatAed(r.total_ceded_premium ?? 0)
                  : formatAed(r.total_recovery ?? 0),
            },
            { key: "format", label: "Format" },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
            { key: "generated_at", label: "Generated", render: (r) => r.generated_at.slice(0, 10) },
          ]}
        />
      </Panel>
    </div>
  );
}
