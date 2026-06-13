import { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { api, formatAed, formatPct } from "../api/client";
import { loadTreaties, loadTreaty } from "../../platform/adapters";
import { platformApi } from "../../platform/api";
import type { Treaty } from "../types";
import { DataTable, Panel } from "../components/ui";
import { StatusBadge } from "../components/StatusBadge";

export function TreatiesPage() {
  const [items, setItems] = useState<Treaty[]>([]);
  const [selected, setSelected] = useState<Treaty | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [message, setMessage] = useState<string>("");
  const [usePlatform, setUsePlatform] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        if (usePlatform) {
          const rows = await loadTreaties();
          setItems(rows);
          return;
        }
        const type = typeFilter === "all" ? undefined : typeFilter;
        const r = await api.treaties({ type });
        setItems(r.items);
      } catch {
        if (usePlatform) {
          setUsePlatform(false);
          setMessage("Platform API unavailable — using legacy backend.");
        }
      }
    };
    load();
  }, [typeFilter, usePlatform]);

  const openDetail = async (t: Treaty) => {
    try {
      const full = usePlatform ? await loadTreaty(t.id) : await api.treaty(t.id);
      setSelected(full);
    } catch {
      setSelected(t);
    }
  };

  const handleValidate = async () => {
    if (!selected) return;
    const result = await platformApi.validateTreaty(selected.id);
    setMessage(result.valid ? "Validation passed." : `Validation failed: ${JSON.stringify(result.errors)}`);
  };

  const handleActivate = async () => {
    if (!selected) return;
    const result = await platformApi.submitTreatyActivation(selected.id);
    setMessage(`Activation: ${JSON.stringify(result)}`);
    const rows = await loadTreaties();
    setItems(rows);
  };

  const filtered =
    typeFilter === "all"
      ? items
      : items.filter((t) => t.type === typeFilter);

  return (
    <div className="ri-page">
      <p className="ri-lead">
        Treaty register — PostgreSQL + stored procedures ({usePlatform ? "platform API" : "legacy"}).
      </p>
      {message && <p className="ri-hint">{message}</p>}
      <Panel
        title="Treaty Register"
        action={
          <div className="ri-filters">
            {[
              { id: "all", label: "All" },
              { id: "quota_share", label: "Quota Share" },
              { id: "surplus", label: "Surplus" },
            ].map((f) => (
              <button key={f.id} type="button" className={typeFilter === f.id ? "active" : ""} onClick={() => setTypeFilter(f.id)}>
                {f.label}
              </button>
            ))}
          </div>
        }
      >
        <DataTable
          rows={filtered}
          onRowClick={openDetail}
          columns={[
            { key: "reference", label: "Reference" },
            { key: "name", label: "Name" },
            { key: "type", label: "Type", render: (r) => (r.type === "quota_share" ? "Quota Share" : "Surplus") },
            { key: "line_of_business", label: "LOB" },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
            { key: "estimated_premium", label: "Est. Premium", render: (r) => formatAed(r.estimated_premium) },
          ]}
        />
      </Panel>

      {selected && (
        <Panel title={`Treaty Detail — ${selected.reference}`} action={<button type="button" className="ri-btn-ghost" onClick={() => setSelected(null)}>Close</button>}>
          <div className="ri-detail-grid">
            <dl className="ri-dl">
              <dt>Type</dt><dd>{selected.type === "quota_share" ? "Quota Share (PR)" : "Surplus"}</dd>
              <dt>Period</dt><dd>{selected.inception} → {selected.expiry}</dd>
              <dt>LOB</dt><dd>{selected.line_of_business}</dd>
              <dt>Commission</dt><dd>{formatPct(selected.commission_rate)}</dd>
              <dt>Est. premium</dt><dd>{formatAed(selected.estimated_premium)}</dd>
            </dl>
            {selected.participants_detail && selected.participants_detail.length > 0 && (
              <div>
                <h4>Participants</h4>
                <ul>
                  {selected.participants_detail.map((p) => (
                    <li key={p.reinsurer_id}>
                      {p.reinsurer_name} — {formatPct(p.share_pct)} {p.leader ? "(Leader)" : ""}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {usePlatform && (
            <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
              <Button variant="outlined" size="small" onClick={handleValidate}>Validate (SP)</Button>
              <Button variant="contained" size="small" onClick={handleActivate}>Submit for Activation</Button>
            </Stack>
          )}
        </Panel>
      )}
    </div>
  );
}
