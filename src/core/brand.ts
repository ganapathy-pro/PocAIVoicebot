/** APEX FS-AI — Financial Services AI insurance core platform */

export const PRODUCT = {
  name: "APEX FS-AI",
  fullName: "APEX Financial Services AI",
  version: "V10",
  tagline: "Insurance Core Platform",
  edition: "Enterprise",
} as const;

export type CoreModuleId = "policy" | "reinsurance" | "assistant";

export const MODULES: {
  id: CoreModuleId;
  label: string;
  description: string;
  lines: string[];
}[] = [
  {
    id: "policy",
    label: "Policy Administration",
    description: "Life, Non-life & Medical policy lifecycle",
    lines: ["Life", "Non-life", "Medical"],
  },
  {
    id: "reinsurance",
    label: "Outward Reinsurance",
    description: "Treaty, facultative & XOL programmes",
    lines: ["Proportional", "Non-proportional", "Facultative"],
  },
  {
    id: "assistant",
    label: "AI Assistant",
    description: "Speech-enabled underwriting assistant",
    lines: ["Voice", "LLM"],
  },
];

export function productTitle(module?: string): string {
  const base = `${PRODUCT.name} ${PRODUCT.version}`;
  return module ? `${base} · ${module}` : `${base} · ${PRODUCT.tagline}`;
}
