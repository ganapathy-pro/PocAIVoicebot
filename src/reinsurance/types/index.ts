export type Reinsurer = {
  id: string;
  name: string;
  code: string;
  country: string;
  rating: string;
  contact: string;
  type: "reinsurer" | "broker";
  active: boolean;
};

export type TreatyParticipant = {
  reinsurer_id: string;
  share_pct: number;
  leader: boolean;
  reinsurer_name?: string;
};

export type Treaty = {
  id: string;
  reference: string;
  name: string;
  type: "quota_share" | "surplus";
  line_of_business: string;
  inception: string;
  expiry: string;
  status: string;
  currency: string;
  cession_rate?: number;
  retention_rate?: number;
  retention?: number;
  lines?: number;
  line_capacity?: number;
  commission_rate: number;
  broker_id: string;
  broker_name?: string;
  participants: TreatyParticipant[];
  participants_detail?: TreatyParticipant[];
  estimated_premium: number;
  ceded_premium_ytd: number;
  claims_recovery_ytd: number;
  territory: string;
  basis: string;
  notes: string;
};

export type XolLayer = {
  layer_no: number;
  name: string;
  attachment: number;
  limit: number;
  rate_on_line_pct: number;
  deposit_premium: number;
  reinstatements: number;
  reinstatement_rate_pct: number;
  participants: TreatyParticipant[];
  participants_detail?: TreatyParticipant[];
  burning_cost_ytd: number;
  remaining_limit: number;
  claims_on_layer?: string[];
};

export type XolProgram = {
  id: string;
  reference: string;
  name: string;
  line_of_business: string;
  inception: string;
  expiry: string;
  status: string;
  currency: string;
  basis: string;
  broker_id: string;
  broker_name?: string;
  aggregate_limit: number;
  aggregate_deductible: number;
  reinstatement_provision: string;
  layers: XolLayer[];
  total_deposit_premium: number;
  notes: string;
};

export type FacSlipLine = {
  reinsurer_id: string;
  signed_line_pct: number;
  status: string;
  reinsurer_name?: string;
};

export type Facultative = {
  id: string;
  reference: string;
  insured: string;
  risk_description: string;
  line_of_business: string;
  sum_insured: number;
  retention: number;
  facultative_cession: number;
  currency: string;
  inception: string;
  expiry: string;
  status: string;
  broker_id: string;
  broker_name?: string;
  premium: number;
  rate_pct: number;
  commission_rate: number;
  slip_lines: FacSlipLine[];
  slip_lines_detail?: FacSlipLine[];
  policy_number: string | null;
  created_at: string;
  workflow_stage: string;
  notes: string;
};

export type Cession = {
  id: string;
  policy_number: string;
  insured: string;
  line_of_business: string;
  gross_premium: number;
  sum_insured: number;
  cession_date: string;
  treaty_id: string | null;
  treaty_reference: string | null;
  cession_type: string;
  cession_pct: number;
  ceded_premium: number;
  ceded_sum_insured: number;
  retention_premium: number;
  retention_sum_insured: number;
  xol_allocation?: Record<string, unknown> | null;
  facultative_id?: string;
  status: string;
};

export type ClaimRecovery = {
  type: string;
  treaty_id?: string;
  facultative_id?: string;
  program_id?: string;
  layer_no?: number;
  recovery_amount: number;
  status: string;
  treaty_name?: string;
  program_name?: string;
};

export type Claim = {
  id: string;
  claim_number: string;
  policy_number: string;
  insured: string;
  line_of_business: string;
  date_of_loss: string;
  notification_date: string;
  cause: string;
  gross_incurred: number;
  gross_paid: number;
  gross_outstanding: number;
  status: string;
  currency: string;
  recoveries: ClaimRecovery[];
  recoveries_detail?: ClaimRecovery[];
  xol_burn?: { program_id: string; layer_no: number; amount: number } | null;
};

export type PremiumAccount = {
  id: string;
  treaty_id: string;
  treaty_name?: string;
  treaty_reference?: string;
  period: string;
  gross_premium: number;
  ceded_premium: number;
  commission: number;
  net_ceded: number;
  status: string;
  statement_date: string;
};

export type Bordereau = {
  id: string;
  type: string;
  reference: string;
  treaty_id: string;
  period_from: string;
  period_to: string;
  generated_at: string;
  status: string;
  record_count: number;
  total_ceded_premium?: number;
  total_recovery?: number;
  format: string;
};

export type Renewal = {
  id: string;
  entity_type: string;
  entity_id: string;
  entity_name: string;
  expiring_reference: string;
  renewal_date: string;
  status: string;
  assigned_to: string;
  priority: string;
  notes: string;
};

export type ProcessStep = {
  id: string;
  order: number;
  title: string;
  description: string;
  modules: string[];
  outputs: string[];
};

export type DashboardStats = {
  company: string;
  program_year: number;
  summary: {
    active_treaties: number;
    xol_programs: number;
    xol_layers_total: number;
    fac_placements: number;
    fac_bound: number;
    open_claims: number;
    ceded_premium_ytd: number;
    claims_recovery_ytd: number;
    net_reinsurance_cost_ytd: number;
    renewals_due_90d: number;
  };
  lob_breakdown: { lob: string; ceded_premium: number; recovery: number; loss_ratio: number }[];
  xol_capacity: { total_program_limit: number; layers_burned: number; remaining_aggregate: number };
  recent_activity: { type: string; ref: string; desc: string; date: string }[];
};

export type CessionSimulation = {
  policy_number: string;
  insured: string;
  line_of_business: string;
  gross_premium: number;
  sum_insured: number;
  allocations: Record<string, unknown>[];
  summary: {
    total_ceded_premium: number;
    total_ceded_sum_insured: number;
    retention_premium: number;
    retention_sum_insured: number;
  };
  cession_id?: string;
  applied?: boolean;
};

export type PageId =
  | "dashboard"
  | "process"
  | "reinsurers"
  | "treaties"
  | "xol"
  | "facultative"
  | "cessions"
  | "claims"
  | "premium"
  | "bordereaux"
  | "renewals";
