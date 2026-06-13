import type {
  Bordereau,
  Cession,
  CessionSimulation,
  Claim,
  DashboardStats,
  Facultative,
  PremiumAccount,
  ProcessStep,
  Renewal,
  Reinsurer,
  Treaty,
  XolProgram,
} from "../types";

const BASE =
  import.meta.env.VITE_APEX_FS_AI_API ??
  import.meta.env.VITE_COVERIS_API ??
  import.meta.env.VITE_REINSURANCE_API ??
  "http://localhost:8100";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `API error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => request<{ status: string }>("/health"),

  dashboard: () => request<DashboardStats>("/api/dashboard/stats"),
  processMap: () => request<{ steps: ProcessStep[] }>("/api/process-map"),

  reinsurers: (type?: string) =>
    request<{ items: Reinsurer[] }>(`/api/reinsurers${type ? `?type=${type}` : ""}`),

  treaties: (params?: { type?: string; status?: string; lob?: string }) => {
    const q = new URLSearchParams();
    if (params?.type) q.set("type", params.type);
    if (params?.status) q.set("status", params.status);
    if (params?.lob) q.set("lob", params.lob);
    const qs = q.toString();
    return request<{ items: Treaty[] }>(`/api/treaties${qs ? `?${qs}` : ""}`);
  },
  treaty: (id: string) => request<Treaty & { cessions: Cession[]; premium_statements: PremiumAccount[] }>(`/api/treaties/${id}`),

  xolPrograms: () => request<{ items: XolProgram[] }>("/api/xol-programs"),
  xolProgram: (id: string) => request<XolProgram>(`/api/xol-programs/${id}`),

  facultative: (status?: string) =>
    request<{ items: Facultative[] }>(`/api/facultative${status ? `?status=${status}` : ""}`),
  fac: (id: string) => request<Facultative>(`/api/facultative/${id}`),
  updateFac: (id: string, body: { status: string; workflow_stage: string }) =>
    request<Facultative>(`/api/facultative/${id}`, { method: "PATCH", body: JSON.stringify(body) }),

  cessions: () => request<{ items: Cession[] }>("/api/cessions"),
  simulateCession: (body: {
    policy_number: string;
    insured: string;
    line_of_business: string;
    gross_premium: number;
    sum_insured: number;
    apply?: boolean;
  }) =>
    request<CessionSimulation>("/api/cessions/simulate", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  claims: (status?: string) =>
    request<{ items: Claim[] }>(`/api/claims${status ? `?status=${status}` : ""}`),
  claim: (id: string) => request<Claim>(`/api/claims/${id}`),
  calculateRecovery: (id: string) =>
    request<{ recoveries: Claim["recoveries"]; total_recovery: number }>(
      `/api/claims/${id}/calculate-recovery`,
      { method: "POST" }
    ),
  notifyReinsurers: (id: string) =>
    request(`/api/claims/${id}/notify-reinsurers`, { method: "POST" }),

  premiumAccounts: () => request<{ items: PremiumAccount[] }>("/api/premium-accounts"),

  bordereaux: () => request<{ items: Bordereau[] }>("/api/bordereaux"),
  generateBordereau: (body: { type: string; treaty_id: string; period_from: string; period_to: string }) =>
    request<Bordereau>("/api/bordereaux/generate", { method: "POST", body: JSON.stringify(body) }),

  renewals: () => request<{ items: Renewal[] }>("/api/renewals"),
  updateRenewal: (id: string, status: string) =>
    request<Renewal>(`/api/renewals/${id}?status=${status}`, { method: "PATCH" }),

  reset: () => request("/api/reset", { method: "POST" }),

  getPolicies: (params?: { line?: string; lob?: string; status?: string }) => {
    const q = new URLSearchParams();
    if (params?.line) q.set("line", params.line);
    if (params?.lob) q.set("lob", params.lob);
    if (params?.status) q.set("status", params.status);
    const qs = q.toString();
    return request<{ items: import("../../policy-admin/types").PolicySummary[] }>(
      `/api/policies${qs ? `?${qs}` : ""}`
    ).then((r) => r.items);
  },
  getPolicy: (id: string) =>
    request<import("../../policy-admin/types").PolicySummary>(`/api/policies/${id}`),
  getPolicyRiConditions: (id: string) =>
    request<import("../../policy-admin/types").RiPolicyCondition | null>(
      `/api/policies/${id}/ri-conditions`
    ),
};

export function formatAed(n: number): string {
  if (n >= 1_000_000) return `AED ${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `AED ${(n / 1_000).toFixed(0)}K`;
  return `AED ${n.toLocaleString()}`;
}

export function formatPct(n: number): string {
  return `${n.toFixed(1)}%`;
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    active: "green",
    bound: "green",
    settled: "green",
    closed: "green",
    sent: "blue",
    acknowledged: "blue",
    draft: "gray",
    offered: "amber",
    open: "amber",
    outstanding: "amber",
    in_negotiation: "amber",
    planning: "blue",
    not_started: "gray",
    generated: "blue",
    posted: "green",
  };
  return map[status] ?? "gray";
}
