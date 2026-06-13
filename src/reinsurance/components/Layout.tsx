import type { ReactNode } from "react";
import { PRODUCT } from "../../core/brand";
import type { PageId } from "../types";

const NAV: { id: PageId; label: string; group: string }[] = [
  { id: "dashboard", label: "Dashboard", group: "Overview" },
  { id: "process", label: "Process Guide", group: "Overview" },
  { id: "reinsurers", label: "Reinsurers & Brokers", group: "Master Data" },
  { id: "treaties", label: "Treaties (QS / Surplus)", group: "Programs" },
  { id: "xol", label: "XOL Programs & Layers", group: "Programs" },
  { id: "facultative", label: "Facultative", group: "Programs" },
  { id: "cessions", label: "Cession Engine", group: "Operations" },
  { id: "claims", label: "Claims & Recovery", group: "Operations" },
  { id: "premium", label: "Premium Accounting", group: "Finance" },
  { id: "bordereaux", label: "Bordereaux", group: "Finance" },
  { id: "renewals", label: "Renewals", group: "Planning" },
];

type Props = {
  page: PageId;
  onNavigate: (p: PageId) => void;
  children: ReactNode;
  apiOk: boolean;
};

export function Layout({ page, onNavigate, children, apiOk }: Props) {
  const groups = [...new Set(NAV.map((n) => n.group))];

  return (
    <div className="ri-app">
      <aside className="ri-sidebar">
        <div className="ri-brand">
          <div className="ri-brand-mark">R</div>
          <div>
            <strong>{PRODUCT.name}</strong>
            <span>Outward Reinsurance</span>
          </div>
        </div>
        <nav className="ri-nav">
          {groups.map((g) => (
            <div key={g} className="ri-nav-group">
              <span className="ri-nav-label">{g}</span>
              {NAV.filter((n) => n.group === g).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className={`ri-nav-item${page === n.id ? " active" : ""}`}
                  onClick={() => onNavigate(n.id)}
                >
                  {n.label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className={`ri-api-status ${apiOk ? "ok" : "err"}`}>
          {apiOk ? "● Core API connected" : "○ API offline — start reinsurance-backend"}
        </div>
      </aside>
      <div className="ri-main">
        <header className="ri-topbar">
          <h1>Outward Reinsurance</h1>
          <span className="ri-badge">{PRODUCT.name} {PRODUCT.version}</span>
        </header>
        <div className="ri-content">{children}</div>
      </div>
    </div>
  );
}
