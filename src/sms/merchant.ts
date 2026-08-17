import { MERCHANT_CLEANUP_PATTERNS } from "./merchants/aliases";
import { detectSource } from "./source";

const MERCHANT_PATTERNS = [
  /\bfrom\s+.+?\bto\s+([A-Z0-9][A-Z0-9 .&'@_/-]{2,70}?)(?=\s+(?:on|ref|rrn|upi|txn|transaction|avl|available|bal|using|by|if|call|sms)\b|[.,;]|$)/i,
  /\b(?:at|to|for|via|in favour of|towards|merchant|payee|biller)\s+([A-Z0-9][A-Z0-9 .&'@_/-]{2,70}?)(?=\s+(?:on|ref|rrn|upi|txn|transaction|avl|available|bal|from|using|by|if|call|sms)\b|[.,;]|$)/i,
  /\b(?:paid|sent|transfer(?:red)?|spent)\s+(?:to\s+)?([A-Z0-9][A-Z0-9 .&'@_/-]{2,70}?)(?=\s+(?:on|ref|rrn|upi|transaction|txn|from|using|by)\b|[.,;]|$)/i,
  /\b(?:pos|ecom)\s+(?:txn\s+)?(?:at\s+)?([A-Z0-9][A-Z0-9 .&'@_/-]{2,70}?)(?=\s+(?:on|ref|rrn|txn|transaction|avl)\b|[.,;]|$)/i,
  /\bon\s+\d{1,2}[-\s](?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*[-\s]?\d{0,4}\s+(?:for\s+)?(.+?)(?=\.?\s*avl\s+bal\b|[.,;]|\bto dispute\b|\bsms\b|\bcall\b|$)/i,
  /\bon\s+\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\s+(?:for\s+)?(.+?)(?=\.?\s*avl\s+bal\b|[.,;]|\bto dispute\b|\bsms\b|\bcall\b|$)/i,
];

export const cleanMerchantDescription = (message: string): string => {
  const merchantMatch = MERCHANT_PATTERNS.map((pattern) =>
    message.match(pattern),
  ).find(Boolean);
  const source = detectSource(message);
  const fallback = source ? `${source} expense` : "Bank message expense";

  return MERCHANT_CLEANUP_PATTERNS.reduce(
    (value, pattern) => value.replace(pattern, ""),
    merchantMatch?.[1] || fallback,
  )
    .trim()
    .replace(/\s+/g, " ");
};
