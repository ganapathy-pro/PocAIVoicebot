import { useEffect, useState } from "react";
import { api } from "../api/client";
import type { ProcessStep } from "../types";
import { Panel } from "../components/ui";

export function ProcessPage() {
  const [steps, setSteps] = useState<ProcessStep[]>([]);

  useEffect(() => {
    api.processMap().then((r) => setSteps(r.steps));
  }, []);

  return (
    <div className="ri-page">
      <p className="ri-lead">
        End-to-end outward reinsurance process for a carrier like ADNIC — from programme design through renewal.
      </p>
      <div className="ri-process-flow">
        {steps.map((s, i) => (
          <div key={s.id} className="ri-process-step">
            <div className="ri-process-num">{s.order}</div>
            <Panel title={s.title}>
              <p>{s.description}</p>
              <div className="ri-process-meta">
                <div>
                  <strong>Modules</strong>
                  <div className="ri-tags">
                    {s.modules.map((m) => (
                      <span key={m} className="ri-tag">{m}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <strong>Outputs</strong>
                  <ul>
                    {s.outputs.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Panel>
            {i < steps.length - 1 && <div className="ri-process-arrow">↓</div>}
          </div>
        ))}
      </div>

      <Panel title="Reinsurance Structure — How Treaty, Fac & XOL Work Together">
        <div className="ri-structure-diagram">
          <pre>{`┌─────────────────────────────────────────────────────────────────┐
│                     POLICY / RISK (Gross)                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
         ┌───────────────────┼───────────────────┐
         ▼                   ▼                   ▼
   ┌───────────┐      ┌────────────┐     ┌──────────────┐
   │  TREATY   │      │ FACULTATIVE │     │  XOL LAYERS  │
   │ QS/Surplus│      │ (oversize)  │     │ (non-prop)   │
   └─────┬─────┘      └──────┬─────┘     └──────┬───────┘
         │                   │                   │
         │  Ceded premium    │  Fac premium      │  Deposit / burning cost
         │  + commission     │  + slip lines     │  + reinstatement
         ▼                   ▼                   ▼
   ┌─────────────────────────────────────────────────────────────┐
   │              REINSURERS (Munich Re, Swiss Re, etc.)         │
   └─────────────────────────────────────────────────────────────┘

CLAIM FLOW: Gross loss → Treaty recovery → Fac recovery → XOL layer burn
ACCOUNTING: Quarterly statements + Premium/Claims bordereaux → Settlement`}</pre>
        </div>
      </Panel>
    </div>
  );
}
