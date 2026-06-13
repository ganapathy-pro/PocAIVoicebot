import { useEffect, useState } from "react";
import { api } from "../reinsurance/api/client";
import { PolicyLayout } from "./components/PolicyLayout";
import { PolicyDetailPage } from "./pages/PolicyDetail";
import { PoliciesPage } from "./pages/Policies";
import type { PolicyPageId } from "./types";
import "./styles/policy-admin.css";

export function PolicyAdminApp() {
  const [page, setPage] = useState<PolicyPageId>("policies");
  const [selectedPolicyId, setSelectedPolicyId] = useState<string | null>(null);
  const [apiOk, setApiOk] = useState(false);

  useEffect(() => {
    api.health()
      .then(() => setApiOk(true))
      .catch(() => setApiOk(false));
  }, []);

  const openPolicy = (id: string) => {
    setSelectedPolicyId(id);
    setPage("detail");
  };

  const backToList = () => {
    setSelectedPolicyId(null);
    setPage("policies");
  };

  return (
    <PolicyLayout
      page={page}
      onNavigate={setPage}
      apiOk={apiOk}
      onBack={page === "detail" ? backToList : undefined}
    >
      {page === "policies" && <PoliciesPage onOpenPolicy={openPolicy} />}
      {page === "detail" && selectedPolicyId && (
        <PolicyDetailPage policyId={selectedPolicyId} onBack={backToList} />
      )}
    </PolicyLayout>
  );
}
