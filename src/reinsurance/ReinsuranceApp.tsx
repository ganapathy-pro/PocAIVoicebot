import { useEffect, useState } from "react";
import { api } from "./api/client";
import { Layout } from "./components/Layout";
import { BordereauxPage } from "./pages/Bordereaux";
import { CessionsPage } from "./pages/Cessions";
import { ClaimsPage } from "./pages/Claims";
import { DashboardPage } from "./pages/Dashboard";
import { FacultativePage } from "./pages/Facultative";
import { PremiumPage } from "./pages/Premium";
import { ProcessPage } from "./pages/Process";
import { ReinsurersPage } from "./pages/Reinsurers";
import { RenewalsPage } from "./pages/Renewals";
import { TreatiesPage } from "./pages/Treaties";
import { XolPage } from "./pages/Xol";
import type { PageId } from "./types";
import "./styles/reinsurance.css";

const PAGES: Record<PageId, () => JSX.Element> = {
  dashboard: DashboardPage,
  process: ProcessPage,
  reinsurers: ReinsurersPage,
  treaties: TreatiesPage,
  xol: XolPage,
  facultative: FacultativePage,
  cessions: CessionsPage,
  claims: ClaimsPage,
  premium: PremiumPage,
  bordereaux: BordereauxPage,
  renewals: RenewalsPage,
};

export function ReinsuranceApp() {
  const [page, setPage] = useState<PageId>("dashboard");
  const [apiOk, setApiOk] = useState(false);

  useEffect(() => {
    api.health()
      .then(() => setApiOk(true))
      .catch(() => setApiOk(false));
  }, []);

  const Page = PAGES[page];

  return (
    <Layout page={page} onNavigate={setPage} apiOk={apiOk}>
      <Page />
    </Layout>
  );
}
