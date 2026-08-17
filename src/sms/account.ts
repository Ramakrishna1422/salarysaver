import type { Account } from "@/lib/storage";
import { detectSource } from "./source";

export const findMatchingAccount = (
  message: string,
  accounts: Account[],
): Account | undefined => {
  const digitMatchedAccount = accounts.find((account) => {
    if (!account.lastFourDigits) return false;

    const lastDigits = account.lastFourDigits;
    const suffixes = [lastDigits, lastDigits.slice(-3)].filter(
      (value, index, values) => value && values.indexOf(value) === index,
    );

    return suffixes.some((suffix) =>
      new RegExp(
        `(?:x+|\\*+|ending\\s*|no\\.?\\s*|a\\/?c\\s*x*|ac\\s*x*|acct\\s*x*|account\\s*x*|card\\s*x*|card ending\\s*x*|card no\\.?\\s*x*)${suffix}\\b|\\b${suffix}\\b`,
        "i",
      ).test(message),
    );
  });

  if (digitMatchedAccount) return digitMatchedAccount;

  const source = detectSource(message);
  if (!source) return undefined;

  const normalizedSource = source.toLowerCase();
  const sourceMatchedAccounts = accounts.filter((account) =>
    account.name.toLowerCase().includes(normalizedSource),
  );

  return sourceMatchedAccounts.length === 1
    ? sourceMatchedAccounts[0]
    : undefined;
};
