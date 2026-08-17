import type { SourceRule } from "../types";

export const FEDERAL_RULES: SourceRule[] = [
  { source: "Federal Bank", pattern: /\b(?:federal bank|federalbnk|fedbank|fdrbank)\b/i },
];
