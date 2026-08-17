import { findMatchingAccount } from "./account";
import { extractAmount } from "./amount";
import { inferExpenseCategory } from "./category";
import { MESSAGE_SPLIT_PATTERN } from "./constants";
import { parseMessageDate } from "./date";
import { isDebitExpenseMessage } from "./detector";
import { createDuplicateKey, createExistingTransactionKeys } from "./duplicate";
import { cleanMerchantDescription } from "./merchant";
import { normalizeSmsText } from "./normalize";
import { findMatchingSavingsGoal } from "./savings";
import { detectSource } from "./source";
import type { ParsedSmsExpense, ParseSmsExpensesOptions } from "./types";

export const parseSmsExpenses = ({
  smsText,
  selectedMonth,
  transactions,
  accounts,
  savingsGoals = [],
}: ParseSmsExpensesOptions): ParsedSmsExpense[] => {
  const messages = smsText
    .split(MESSAGE_SPLIT_PATTERN)
    .map((message) => message.trim())
    .filter(Boolean);
  const existingKeys = createExistingTransactionKeys(transactions);

  return messages
    .map((message, index): ParsedSmsExpense | null => {
      const normalizedMessage = normalizeSmsText(message);

      if (!isDebitExpenseMessage(normalizedMessage)) return null;

      const amount = extractAmount(normalizedMessage);
      if (!Number.isFinite(amount) || amount <= 0) return null;

      const matchedAccount = findMatchingAccount(normalizedMessage, accounts);
      if (!matchedAccount) return null;

      const date = parseMessageDate(normalizedMessage, selectedMonth);
      if (!date) return null;

      const description = cleanMerchantDescription(normalizedMessage);
      const category = inferExpenseCategory(
        `${normalizedMessage} ${description}`,
      );
      const matchedSavingsGoal = findMatchingSavingsGoal(
        normalizedMessage,
        description,
        savingsGoals,
      );
      const duplicateKey = createDuplicateKey(
        matchedAccount.id,
        date,
        amount,
        description,
      );

      if (existingKeys.has(duplicateKey)) return null;

      return {
        id: `${index}-${matchedAccount.id}-${date}-${amount}`,
        amount,
        accountId: matchedAccount.id,
        accountName: matchedAccount.name,
        savingsGoalId: matchedSavingsGoal?.id,
        savingsGoalName: matchedSavingsGoal?.name,
        category,
        date,
        description,
        rawMessage: message,
        source: detectSource(normalizedMessage),
      };
    })
    .filter((item): item is ParsedSmsExpense => Boolean(item));
};
