import type { SourceRule } from "../types";

export const KOTAK_RULES: SourceRule[] = [
  {
    source: "Kotak",
    pattern:
      /\b(?:kotak|kotak mahindra|kotakbank|kotak bank|kmb|kmbank|kotak811|811|kmbl|kaypay)\b/i,
  },
];
