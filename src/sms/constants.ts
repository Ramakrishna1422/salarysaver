export const MESSAGE_SPLIT_PATTERN =
  /\n{2,}|\r?\n(?=(?:[A-Z][A-Z0-9-]{2,}|Dear|Alert|Your|Acct|A\/c|A\/C|Card|Rs|INR|₹|â‚¹))/;

export const DEBIT_PATTERN =
  /\b(debited|debit|spent|paid|payment|withdrawn|withdrawal|purchase|purchased|sent|transferred|transfer|upi|dr|txn|transaction|used|charged|deducted|swiped|pos|imps|neft|rtgs|atm|cash wdl|ecom|mandate|autopay)\b/i;

export const CREDIT_PATTERN =
  /\b(credited|credit(?:ed)?\sto|received|deposited|refund|cashback|reversal|reversed|reward|salary|interest credited)\b/i;
