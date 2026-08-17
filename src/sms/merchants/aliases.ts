export const MERCHANT_CLEANUP_PATTERNS = [
  /\b(?:avl|available)\s+bal(?:ance)?\b.*$/i,
  /\b(?:ref|rrn|utr|upi ref|txn|transaction|tid|stan)\b.*$/i,
  /\bto dispute\b.*$/i,
  /\bsms\s+block\b.*$/i,
  /\bcall\b.*$/i,
  /\b(?:using|from)\s+(?:a\/c|acct|account|card)\b.*$/i,
];
