import { useState } from "react";
import { VoiceTester } from "../components/VoiceTester";
import { PolicyAdminApp } from "../policy-admin/PolicyAdminApp";
import { ReinsuranceApp } from "../reinsurance/ReinsuranceApp";
import { PlatformShell } from "../platform/PlatformShell";
import { MODULES, PRODUCT, productTitle, type CoreModuleId } from "./brand";
import "./core-shell.css";

export function CoreShell() {
  const [module, setModule] = useState<CoreModuleId>("reinsurance");

  return (
    <PlatformShell>
    <div className="apex-shell">
      <header className="apex-top">
        <div className="apex-brand">
          <div className="apex-mark">A</div>
          <div>
            <strong>{PRODUCT.name}</strong>
            <span>
              {PRODUCT.fullName} {PRODUCT.version}
            </span>
          </div>
        </div>
        <nav className="apex-modules" aria-label="Core modules">
          {MODULES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`apex-module-btn${module === m.id ? " active" : ""}`}
              onClick={() => setModule(m.id)}
              title={m.description}
            >
              {m.label}
            </button>
          ))}
        </nav>
        <div className="apex-meta">
          <span className="apex-edition">{PRODUCT.edition}</span>
        </div>
      </header>

      <main className="apex-main">
        {module === "policy" && <PolicyAdminApp />}
        {module === "reinsurance" && <ReinsuranceApp />}
        {module === "assistant" && (
          <div className="apex-assistant">
            <header className="apex-assistant-header">
              <h1>{productTitle("AI Assistant")}</h1>
              <p>Speech LLM interface for underwriting support.</p>
            </header>
            <VoiceTester />
          </div>
        )}
      </main>
    </div>
    </PlatformShell>
  );
}
