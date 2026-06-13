export type PolicyPageId = "policies" | "detail";

export type PolicyLine = "life" | "non-life" | "medical";

export type PolicySummary = {
  id: string;
  policy_number: string;
  line: PolicyLine;
  lob: string;
  insured_name: string;
  uw_year: number;
  status: string;
  sum_insured: number;
  currency: string;
  treaty_reference?: string;
};

export type RiPolicyCondition = {
  treaty_id: string;
  treaty_code: string;
  treaty_description: string;
  treaty_uw_year: number;
};
