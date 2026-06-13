import { useEffect, useState } from "react";
import { api } from "../api/client";
import { loadReinsurers } from "../../platform/adapters";
import type { Reinsurer } from "../types";
import { DataTable, Panel } from "../components/ui";
import { StatusBadge } from "../components/StatusBadge";

export function ReinsurersPage() {
  const [items, setItems] = useState<Reinsurer[]>([]);
  const [filter, setFilter] = useState<"all" | "reinsurer" | "broker">("all");
  const [source, setSource] = useState<"platform" | "legacy">("platform");

  useEffect(() => {
    const type = filter === "all" ? undefined : filter;
    if (source === "platform") {
      loadReinsurers(type)
        .then(setItems)
        .catch(() => {
          setSource("legacy");
          api.reinsurers(type).then((r) => setItems(r.items));
        });
    } else {
      api.reinsurers(type).then((r) => setItems(r.items));
    }
  }, [filter, source]);

  return (
    <div className="ri-page">
      <p className="ri-lead">
        Reinsurer and broker master data — {source === "platform" ? "apex.master-data component" : "legacy API"}.
      </p>
      <Panel
        title="Counterparties"
        action={
          <div className="ri-filters">
            {(["all", "reinsurer", "broker"] as const).map((f) => (
              <button key={f} type="button" className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>
                {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1) + "s"}
              </button>
            ))}
          </div>
        }
      >
        <DataTable
          rows={items}
          columns={[
            { key: "code", label: "Code" },
            { key: "name", label: "Name" },
            { key: "type", label: "Type", render: (r) => <StatusBadge status={r.type} /> },
            { key: "country", label: "Country" },
            { key: "rating", label: "Rating" },
            { key: "contact", label: "Contact" },
          ]}
        />
      </Panel>
    </div>
  );
}
