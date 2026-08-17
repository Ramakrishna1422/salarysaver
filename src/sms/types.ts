import type { Account, SavingsGoal, Transaction } from "@/lib/storage";

export type ParsedSmsExpense = {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
  accountId: string;
  accountName: string;
  savingsGoalId?: string;
  savingsGoalName?: string;
  rawMessage: string;
  source?: string;
};

export type ParseSmsExpensesOptions = {
  smsText: string;
  selectedMonth: string;
  transactions: Transaction[];
  accounts: Account[];
  savingsGoals?: SavingsGoal[];
};

export type SourceRule = {
  source: string;
  pattern: RegExp;
};
