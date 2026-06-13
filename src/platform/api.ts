import { getTenantId } from "./tenantContext";

const GATEWAY =
  import.meta.env.VITE_APEX_GATEWAY_URL ?? "http://localhost:8080";

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message: string | null;
  timestamp: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${GATEWAY}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-Tenant-Id": getTenantId(),
      ...init?.headers,
    },
  });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  const body = (await res.json()) as ApiEnvelope<T>;
  return body.data;
}

export interface TenantCurrent {
  id: string;
  slug: string;
  name: string;
  tier: string;
  status: string;
  defaultCompany?: {
    id: string;
    code: string;
    name: string;
    countryCode: string;
    currencyCode: string;
  };
}

export interface PlatformReinsurer {
  id: string;
  code: string;
  name: string;
  countryCode: string;
  rating: string;
  partnerType: string;
  active: boolean;
}

export interface PlatformTreaty {
  id: string;
  reference: string;
  name: string;
  uwYear: number;
  contractType: string;
  lineOfBusiness: string;
  validFrom: string;
  validTo: string;
  currencyCode: string;
  auxStatus: string;
  estimatedPremium: number;
}

export interface PlatformTreatyDetail {
  treaty: PlatformTreaty;
  participants: Array<{
    id: string;
    reinsurerId: string;
    reinsurerCode: string;
    reinsurerName: string;
    sharePct: number;
    leader: boolean;
  }>;
  commissionRate: number | null;
}

export const platformApi = {
  health: () => request<{ status: string }>("/health"),
  version: () => request<Record<string, string>>("/version"),
  currentTenant: () => request<TenantCurrent>("/tenant/current"),
  reinsurers: (type?: string) =>
    request<PlatformReinsurer[]>(
      `/api/master/reinsurers${type ? `?type=${type}` : ""}`
    ),
  brokers: () => request<Array<{ id: string; code: string; name: string }>>("/api/master/brokers"),
  treaties: (params?: { contractType?: string; auxStatus?: string }) => {
    const q = new URLSearchParams();
    if (params?.contractType) q.set("contractType", params.contractType);
    if (params?.auxStatus) q.set("auxStatus", params.auxStatus);
    const qs = q.toString();
    return request<PlatformTreaty[]>(`/api/treaties${qs ? `?${qs}` : ""}`);
  },
  treaty: (id: string) => request<PlatformTreatyDetail>(`/api/treaties/${id}`),
  validateTreaty: (id: string) =>
    request<Record<string, unknown>>(`/api/treaties/${id}/validate`, { method: "POST" }),
  submitTreatyActivation: (id: string) =>
    request<Record<string, unknown>>(`/api/treaties/${id}/submit-for-activation`, {
      method: "POST",
    }),
};
