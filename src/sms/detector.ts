import { CREDIT_PATTERN, DEBIT_PATTERN } from "./constants";

export const isDebitExpenseMessage = (message: string): boolean => {
  if (CREDIT_PATTERN.test(message)) return false;

  return (
    DEBIT_PATTERN.test(message) ||
    /\b(?:dear customer|alert|transaction alert)\b/i.test(message) ||
    /\b(?:debit card|credit card|upi|phonepe|gpay|paytm|pos|ecom|atm)\b/i.test(message)
  );
};
