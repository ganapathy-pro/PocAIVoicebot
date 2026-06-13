import { useEffect, useState } from "react";
import { api } from "../../reinsurance/api/client";
import type { PolicySummary, RiPolicyCondition } from "../types";

type Props = {
  policyId: string;
  onBack: () => void;
};

export function PolicyDetailPage({ policyId, onBack }: Props) {
  const [policy, setPolicy] = useState<PolicySummary | null>(null);
  const [ri, setRi] = useState<RiPolicyCondition | null>(null);
  const [tab, setTab] = useState<"header" | "ri">("header");

  useEffect(() => {
    api.getPolicy(policyId).then(setPolicy).catch(() => setPolicy(null));
    api.getPolicyRiConditions(policyId).then(setRi).catch(() => setRi(null));
  }, [policyId]);

  if (!policy) {
    return <p className="pa-muted">Loading policy…</p>;
  }

  return (
    <div className="pa-page">
      <div className="pa-detail-header">
        <button type="button" className="pa-btn ghost" onClick={onBack}>
          ← Policy register
        </button>
        <h2>{policy.policy_number}</h2>
        <span className="pa-status">{policy.status}</span>
      </div>

      <div className="pa-tabs">
        <button
          type="button"
          className={tab === "header" ? "active" : ""}
          onClick={() => setTab("header")}
        >
          Policy header
        </button>
        <button
          type="button"
          className={tab === "ri" ? "active" : ""}
          onClick={() => setTab("ri")}
        >
          RI policy conditions
        </button>
      </div>

      {tab === "header" && (
        <div className="pa-card-grid">
          <div className="pa-card">
            <h3>Insured</h3>
            <p>{policy.insured_name}</p>
          </div>
          <div className="pa-card">
            <h3>Line / LoB</h3>
            <p>
              {policy.line} · {policy.lob}
            </p>
          </div>
          <div className="pa-card">
            <h3>UW year</h3>
            <p>{policy.uw_year}</p>
          </div>
          <div className="pa-card">
            <h3>Sum insured</h3>
            <p>
              {policy.currency} {policy.sum_insured.toLocaleString()}
            </p>
          </div>
        </div>
      )}

      {tab === "ri" && (
        <div className="pa-ri-panel">
          <p className="pa-hint">EPIC-12 · Treaty linkage with code, description & UW year (BRD §16)</p>
          {ri ? (
            <table className="pa-form-table">
              <tbody>
                <tr>
                  <th>Treaty ID</th>
                  <td>{ri.treaty_id}</td>
                </tr>
                <tr>
                  <th>Treaty code</th>
                  <td>{ri.treaty_code}</td>
                </tr>
                <tr>
                  <th>Treaty description</th>
                  <td>{ri.treaty_description}</td>
                </tr>
                <tr>
                  <th>Treaty UW year</th>
                  <td>{ri.treaty_uw_year}</td>
                </tr>
              </tbody>
            </table>
          ) : (
            <p className="pa-muted">No reinsurance treaty linked.</p>
          )}
          <div className="pa-actions">
            <button type="button" className="pa-btn" disabled>
              Simulate cession
            </button>
            <button type="button" className="pa-btn ghost" disabled>
              Check consistency
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
