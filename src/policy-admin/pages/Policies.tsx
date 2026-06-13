import { useEffect, useState } from "react";
import { api } from "../../reinsurance/api/client";
import type { PolicySummary } from "../types";

type Props = {
  onOpenPolicy: (id: string) => void;
};

const LINE_LABEL: Record<string, string> = {
  "non-life": "Non-life",
  medical: "Medical",
  life: "Life",
};

export function PoliciesPage({ onOpenPolicy }: Props) {
  const [policies, setPolicies] = useState<PolicySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    api
      .getPolicies()
      .then(setPolicies)
      .catch(() => setPolicies([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = policies.filter(
    (p) =>
      !filter ||
      p.policy_number.toLowerCase().includes(filter.toLowerCase()) ||
      p.insured_name.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="pa-page">
      <div className="pa-toolbar">
        <input
          type="search"
          placeholder="Search policy number or insured…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="pa-search"
        />
      </div>

      {loading ? (
        <p className="pa-muted">Loading policies…</p>
      ) : (
        <table className="pa-table">
          <thead>
            <tr>
              <th>Policy number</th>
              <th>Line</th>
              <th>LoB</th>
              <th>Insured</th>
              <th>UW year</th>
              <th>Sum insured</th>
              <th>Status</th>
              <th>Treaty</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id}>
                <td>
                  <strong>{p.policy_number}</strong>
                </td>
                <td>{LINE_LABEL[p.line] ?? p.line}</td>
                <td>{p.lob}</td>
                <td>{p.insured_name}</td>
                <td>{p.uw_year}</td>
                <td>
                  {p.currency} {p.sum_insured.toLocaleString()}
                </td>
                <td>
                  <span className="pa-status">{p.status}</span>
                </td>
                <td className="pa-muted">{p.treaty_reference ?? "—"}</td>
                <td>
                  <button type="button" className="pa-btn" onClick={() => onOpenPolicy(p.id)}>
                    Open
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
