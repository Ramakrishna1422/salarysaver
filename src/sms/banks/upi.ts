import type { SourceRule } from "../types";

export const UPI_AND_PAYMENT_RULES: SourceRule[] = [
  { source: "Yes Bank", pattern: /\b(?:yes bank|yesbank)\b/i },
  { source: "AU Bank", pattern: /\b(?:au bank|aubank|au small finance)\b/i },
  { source: "PhonePe", pattern: /\b(?:phonepe|phonpe|ybl|ibl)\b/i },
  { source: "Google Pay", pattern: /\b(?:google pay|gpay|okaxis|okhdfcbank|oksbi|okicici|okyesbank)\b/i },
  { source: "Paytm", pattern: /\b(?:paytm|paytmqr|paytm payments|ptm)\b/i },
  { source: "Amazon Pay", pattern: /\b(?:amazon pay|apl|amazonpay)\b/i },
  { source: "BHIM", pattern: /\b(?:bhim|upi app)\b/i },
  { source: "UPI", pattern: /\b(?:upi|vpa|upi ref|utr|rrn|umrn)\b/i },
  { source: "Debit Card", pattern: /\b(?:debit card|debitcard|dc\b|card no|card ending)\b/i },
  { source: "Credit Card", pattern: /\b(?:credit card|creditcard|cc\b|card ending)\b/i },
];
