const AMOUNT_PATTERNS = [
  /(?:inr|rs\.?|rupees?|₹|â‚¹)\s*([0-9,]+(?:\.\d{1,2})?)/i,
  /([0-9,]+(?:\.\d{1,2})?)\s*(?:inr|rs\.?|rupees?|₹|â‚¹)/i,
  /\bamt\.?\s*(?:of\s*)?(?:inr|rs\.?|₹|â‚¹)?\s*([0-9,]+(?:\.\d{1,2})?)/i,
  /\bamount\s*(?:of\s*)?(?:inr|rs\.?|₹|â‚¹)?\s*([0-9,]+(?:\.\d{1,2})?)/i,
  /\b(?:debited|spent|paid|withdrawn|charged|deducted)\s*(?:by|with|for|of)?\s*(?:inr|rs\.?|₹|â‚¹)?\s*([0-9,]+(?:\.\d{1,2})?)/i,
];

export const extractAmount = (message: string): number => {
  for (const pattern of AMOUNT_PATTERNS) {
    const match = message.match(pattern);
    const amountText = match?.[1];

    if (amountText) {
      return Number(amountText.replace(/,/g, ""));
    }
  }

  return Number.NaN;
};
