import { platformApi, type PlatformReinsurer, type PlatformTreaty, type PlatformTreatyDetail } from "./api";
import type { Reinsurer, Treaty, TreatyParticipant } from "../reinsurance/types";

export function mapReinsurer(r: PlatformReinsurer): Reinsurer {
  return {
    id: r.id,
    code: r.code,
    name: r.name,
    country: r.countryCode ?? "",
    rating: r.rating ?? "N/A",
    contact: "",
    type: r.partnerType === "broker" ? "broker" : "reinsurer",
    active: r.active,
  };
}

export function mapTreatySummary(t: PlatformTreaty): Treaty {
  return {
    id: t.id,
    reference: t.reference,
    name: t.name,
    type: t.contractType === "PR" ? "quota_share" : "surplus",
    line_of_business: t.lineOfBusiness,
    inception: t.validFrom,
    expiry: t.validTo,
    status: mapAuxStatus(t.auxStatus),
    currency: t.currencyCode,
    commission_rate: 0,
    broker_id: "",
    participants: [],
    estimated_premium: Number(t.estimatedPremium ?? 0),
    ceded_premium_ytd: 0,
    claims_recovery_ytd: 0,
    territory: "UAE",
    basis: "risk_attaching",
    notes: "",
  };
}

export function mapTreatyDetail(d: PlatformTreatyDetail): Treaty {
  const base = mapTreatySummary(d.treaty);
  const participants: TreatyParticipant[] = d.participants.map((p) => ({
    reinsurer_id: p.reinsurerId,
    share_pct: Number(p.sharePct),
    leader: p.leader,
    reinsurer_name: p.reinsurerName,
  }));
  return {
    ...base,
    commission_rate: Number(d.commissionRate ?? 0),
    participants,
    participants_detail: participants,
  };
}

function mapAuxStatus(aux: string): string {
  const map: Record<string, string> = {
    activated_final: "active",
    activated_not_final: "active",
    on_hold: "planning",
    not_valid: "draft",
  };
  return map[aux] ?? aux;
}

export async function loadReinsurers(type?: string): Promise<Reinsurer[]> {
  const rows = await platformApi.reinsurers(type);
  return rows.map(mapReinsurer);
}

export async function loadTreaties(): Promise<Treaty[]> {
  const rows = await platformApi.treaties();
  return rows.map(mapTreatySummary);
}

export async function loadTreaty(id: string): Promise<Treaty> {
  const detail = await platformApi.treaty(id);
  return mapTreatyDetail(detail);
}
