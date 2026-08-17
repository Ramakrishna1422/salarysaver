import type { Transaction } from "@/lib/storage";

export const createExistingTransactionKeys = (
  transactions: Transaction[],
): Set<string> =>
  new Set(
    transactions.map(
      (transaction) =>
        `${transaction.accountId}-${transaction.date}-${transaction.amount}-${transaction.description.toLowerCase()}`,
    ),
  );

export const createDuplicateKey = (
  accountId: string,
  date: string,
  amount: number,
  description: string,
): string => `${accountId}-${date}-${amount}-${description.toLowerCase()}`;
