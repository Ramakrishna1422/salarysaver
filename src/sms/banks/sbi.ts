import type { SourceRule } from "../types";

export const SBI_RULES: SourceRule[] = [
  { source: "SBI", pattern: /\b(?:sbi|state bank of india|sbin|sbidrcard|sbi card|sbicard)\b/i },
];
