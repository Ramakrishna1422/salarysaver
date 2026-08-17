import type { SourceRule } from "../types";

export const HDFC_RULES: SourceRule[] = [
  { source: "HDFC", pattern: /\b(?:hdfc|hdfcbk|hdfc bank|hdfcbank|hdfcsec)\b/i },
];
