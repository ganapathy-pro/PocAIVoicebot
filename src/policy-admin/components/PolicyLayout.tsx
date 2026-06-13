import type { ReactNode } from "react";
import { PRODUCT } from "../../core/brand";
import type { PolicyPageId } from "../types";

type Props = {
  page: PolicyPageId;
  onNavigate: (p: PolicyPageId) => void;
  apiOk: boolean;
  onBack?: () => void;
  children: ReactNode;
};

export function PolicyLayout({ page, apiOk, onBack, children }: Props) {
  return (
    <div className="pa-app">
      <aside className="pa-sidebar">
        <div className="pa-brand">
          <div className="pa-brand-mark">P</div>
          <div>
            <strong>{PRODUCT.name}</strong>
            <span>Policy Administration</span>
          </div>
        </div>
        <nav className="pa-nav">
          <span className="pa-nav-label">CIMS · Non-life · Medical</span>
          <button
            type="button"
            className={`pa-nav-item${page === "policies" ? " active" : ""}`}
            onClick={onBack}
          >
            Policy Register
          </button>
          <button type="button" className="pa-nav-item" disabled>
            Endorsements
          </button>
          <button type="button" className="pa-nav-item" disabled>
            Renewals
          </button>
          <span className="pa-nav-label">Reinsurance link</span>
          <button type="button" className="pa-nav-item" disabled>
            RI Policy Conditions
          </button>
        </nav>
        <div className={`pa-api-status ${apiOk ? "ok" : "err"}`}>
          {apiOk ? "● Core API connected" : "○ API offline — start reinsurance-backend"}
        </div>
      </aside>
      <div className="pa-main">
        <header className="pa-topbar">
          <h1>Policy Administration</h1>
          <span className="pa-badge">Life · Non-life · Medical</span>
        </header>
        <div className="pa-content">{children}</div>
      </div>
    </div>
  );
}
