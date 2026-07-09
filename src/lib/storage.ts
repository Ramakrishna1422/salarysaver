// Local storage management for expense tracker
export interface Transaction {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description: string;
  date: string;
  createdAt: string;
  accountId: string;
  savingsGoalId?: string;
}

export interface Account {
  id: string;
  name: string;
  type: "checking" | "savings" | "credit_card" | "cash";
  balance: number;
  creditLimit?: number; // For credit cards
  isActive: boolean;
  createdAt: string;
}

export interface CategoryBudget {
  category: string;
  budget: number;
}

export interface UserProfile {
  monthlyBudget: number;
  currency: string;
  categoryBudgets: CategoryBudget[];
}

export interface SavingsGoal {
  id: string;
  name: string;
  category: string;
  targetAmount: number;
  currentAmount: number;
  startDate: string;
  targetDate: string;
  expectedAnnualReturn: number;
  notes: string;
  createdAt: string;
}

export interface SavingsGoalMetrics {
  monthsRemaining: number;
  progressPercentage: number;
  requiredMonthlyContribution: number;
}

const STORAGE_KEYS = {
  TRANSACTIONS: "expense_tracker_transactions",
  PROFILE: "expense_tracker_profile",
  ACCOUNTS: "expense_tracker_accounts",
  SAVINGS_GOALS: "expense_tracker_savings_goals",
} as const;

// Transaction storage
export const getTransactions = (): Transaction[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error loading transactions:", error);
    return [];
  }
};

export const saveTransaction = (
  transaction: Omit<Transaction, "id" | "createdAt">,
): Transaction => {
  const newTransaction: Transaction = {
    ...transaction,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };

  const transactions = getTransactions();
  transactions.unshift(newTransaction);

  try {
    localStorage.setItem(
      STORAGE_KEYS.TRANSACTIONS,
      JSON.stringify(transactions),
    );

    if (transaction.savingsGoalId && transaction.type === "expense") {
      updateSavingsGoalAmount(transaction.savingsGoalId, transaction.amount);
    }

    return newTransaction;
  } catch (error) {
    console.error("Error saving transaction:", error);
    throw new Error("Failed to save transaction");
  }
};

export const updateSavingsGoalAmount = (
  goalId: string,
  amountDelta: number,
): void => {
  const goals = getSavingsGoals();
  const index = goals.findIndex((goal) => goal.id === goalId);

  if (index !== -1) {
    goals[index] = {
      ...goals[index],
      currentAmount: Math.max(0, goals[index].currentAmount + amountDelta),
    };
    localStorage.setItem(STORAGE_KEYS.SAVINGS_GOALS, JSON.stringify(goals));
  }
};

export const deleteTransaction = (id: string): void => {
  const transactions = getTransactions();
  const transactionToDelete = transactions.find((t) => t.id === id);
  const remainingTransactions = transactions.filter((t) => t.id !== id);

  try {
    if (
      transactionToDelete?.savingsGoalId &&
      transactionToDelete.type === "expense"
    ) {
      updateSavingsGoalAmount(
        transactionToDelete.savingsGoalId,
        -transactionToDelete.amount,
      );
    }

    localStorage.setItem(
      STORAGE_KEYS.TRANSACTIONS,
      JSON.stringify(remainingTransactions),
    );
  } catch (error) {
    console.error("Error deleting transaction:", error);
    throw new Error("Failed to delete transaction");
  }
};

export const updateTransaction = (
  id: string,
  updates: Partial<Transaction>,
): void => {
  const transactions = getTransactions();
  const index = transactions.findIndex((t) => t.id === id);

  if (index !== -1) {
    const updatedTx = { ...transactions[index], ...updates, id };
    transactions[index] = updatedTx;
    try {
      localStorage.setItem(
        STORAGE_KEYS.TRANSACTIONS,
        JSON.stringify(transactions),
      );
    } catch (error) {
      console.error("Error updating transaction:", error);
      throw new Error("Failed to update transaction");
    }
  }
};

// Profile storage
export const getUserProfile = (): UserProfile => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
    return data
      ? JSON.parse(data)
      : { monthlyBudget: 0, currency: "INR", categoryBudgets: [] };
  } catch (error) {
    console.error("Error loading profile:", error);
    return { monthlyBudget: 0, currency: "INR", categoryBudgets: [] };
  }
};

export const saveUserProfile = (profile: UserProfile): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  } catch (error) {
    console.error("Error saving profile:", error);
    throw new Error("Failed to save profile");
  }
};

// Savings goals storage
export const getSavingsGoals = (): SavingsGoal[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SAVINGS_GOALS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error loading savings goals:", error);
    return [];
  }
};

export const saveSavingsGoal = (
  goal: Omit<SavingsGoal, "id" | "createdAt">,
): SavingsGoal => {
  const newGoal: SavingsGoal = {
    ...goal,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };

  const goals = getSavingsGoals();
  goals.unshift(newGoal);

  try {
    localStorage.setItem(STORAGE_KEYS.SAVINGS_GOALS, JSON.stringify(goals));
    return newGoal;
  } catch (error) {
    console.error("Error saving savings goal:", error);
    throw new Error("Failed to save savings goal");
  }
};

export const saveSavingsGoals = (goals: SavingsGoal[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.SAVINGS_GOALS, JSON.stringify(goals));
  } catch (error) {
    console.error("Error saving savings goals:", error);
    throw new Error("Failed to save savings goals");
  }
};

export const updateSavingsGoal = (
  id: string,
  updates: Partial<SavingsGoal>,
): void => {
  const goals = getSavingsGoals();
  const index = goals.findIndex((goal) => goal.id === id);

  if (index !== -1) {
    goals[index] = { ...goals[index], ...updates, id };
    localStorage.setItem(STORAGE_KEYS.SAVINGS_GOALS, JSON.stringify(goals));
  }
};

export const deleteSavingsGoal = (id: string): void => {
  const goals = getSavingsGoals().filter((goal) => goal.id !== id);
  localStorage.setItem(STORAGE_KEYS.SAVINGS_GOALS, JSON.stringify(goals));
};

export const calculateSavingsGoalMetrics = (
  goal: SavingsGoal,
): SavingsGoalMetrics => {
  const start = new Date(goal.startDate);
  const target = new Date(goal.targetDate);
  const monthsRemaining = Math.max(
    1,
    Math.round(
      (target.getFullYear() - start.getFullYear()) * 12 +
        (target.getMonth() - start.getMonth()),
    ),
  );

  const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);
  const monthlyGrowthRate = goal.expectedAnnualReturn / 100 / 12;
  const compoundedFactor =
    monthlyGrowthRate > 0
      ? Math.pow(1 + monthlyGrowthRate, monthsRemaining)
      : 1;
  const requiredMonthlyContribution =
    monthlyGrowthRate > 0
      ? remainingAmount / ((compoundedFactor - 1) / monthlyGrowthRate)
      : remainingAmount / monthsRemaining;

  const progressPercentage =
    goal.targetAmount > 0
      ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)
      : 0;

  return {
    monthsRemaining,
    progressPercentage,
    requiredMonthlyContribution: Math.max(0, requiredMonthlyContribution),
  };
};

// Utility functions
export const getTransactionsByMonth = (month: string): Transaction[] => {
  const transactions = getTransactions();
  return transactions.filter((t) => t.date.substring(0, 7) === month);
};

export const getCurrentMonthBalance = (): {
  income: number;
  expenses: number;
  balance: number;
} => {
  const currentMonth = new Date().toISOString().substring(0, 7);
  const transactions = getTransactionsByMonth(currentMonth);

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    income,
    expenses,
    balance: income - expenses,
  };
};

export const getMonthBalance = (
  month: string,
): { income: number; expenses: number; balance: number } => {
  const transactions = getTransactionsByMonth(month);

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    income,
    expenses,
    balance: income - expenses,
  };
};

export const getCumulativeBalance = (upToMonth: string): number => {
  const allTransactions = getTransactions();
  const upToDate = new Date(upToMonth + "-31");

  return allTransactions
    .filter((t) => new Date(t.date) <= upToDate)
    .reduce((total, t) => {
      return total + (t.type === "income" ? t.amount : -t.amount);
    }, 0);
};

export const getAvailableMonths = (): string[] => {
  const transactions = getTransactions();
  const months = new Set<string>();

  // Add current month even if no transactions
  const currentMonth = new Date().toISOString().substring(0, 7);
  months.add(currentMonth);

  // Add months from transactions
  transactions.forEach((t) => {
    months.add(t.date.substring(0, 7));
  });

  return Array.from(months).sort().reverse(); // Most recent first
};

const DEFAULT_EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Petrol & Transport",
  "Shopping",
  "Entertainment",
  "Bills & Utilities",
  "Healthcare",
  "Loan & EMI",
  "Education",
  "Personal Care",
  "Groceries",
  "Other",
];

const DEFAULT_INCOME_CATEGORIES = [
  "Salary",
  "Investment",
  "Bonus",
  "Gift",
  "Refund & Cashback",
  "Other",
];

export const getExpenseCategories = (): string[] => {
  const stored = localStorage.getItem("expenseCategories");
  return stored ? JSON.parse(stored) : DEFAULT_EXPENSE_CATEGORIES;
};

export const getIncomeCategories = (): string[] => {
  const stored = localStorage.getItem("incomeCategories");
  return stored ? JSON.parse(stored) : DEFAULT_INCOME_CATEGORIES;
};

export const saveExpenseCategories = (categories: string[]): void => {
  localStorage.setItem("expenseCategories", JSON.stringify(categories));
};

export const saveIncomeCategories = (categories: string[]): void => {
  localStorage.setItem("incomeCategories", JSON.stringify(categories));
};

export const addExpenseCategory = (category: string): void => {
  const categories = getExpenseCategories();
  if (!categories.includes(category)) {
    categories.push(category);
    saveExpenseCategories(categories);
  }
};

export const addIncomeCategory = (category: string): void => {
  const categories = getIncomeCategories();
  if (!categories.includes(category)) {
    categories.push(category);
    saveIncomeCategories(categories);
  }
};

export const deleteExpenseCategory = (category: string): void => {
  const categories = getExpenseCategories().filter((c) => c !== category);
  saveExpenseCategories(categories);
};

export const deleteIncomeCategory = (category: string): void => {
  const categories = getIncomeCategories().filter((c) => c !== category);
  saveIncomeCategories(categories);
};

export const getCategoryBudgetStatus = (
  month?: string,
): Array<{
  category: string;
  budget: number;
  spent: number;
  remaining: number;
  isOverBudget: boolean;
  percentage: number;
}> => {
  const profile = getUserProfile();
  const targetMonth = month || new Date().toISOString().substring(0, 7);
  const transactions = getTransactionsByMonth(targetMonth);

  const expensesByCategory = transactions
    .filter((t) => t.type === "expense")
    .reduce(
      (acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      },
      {} as Record<string, number>,
    );

  const savingsCategoryPattern =
    /saving|savings|investment|investments|sip|mutual|retirement|epf|ppf|emergency fund|emergency/i;

  return profile.categoryBudgets.map((categoryBudget) => {
    const spent = expensesByCategory[categoryBudget.category] || 0;
    const remaining = categoryBudget.budget - spent;
    const isOverBudget = spent > categoryBudget.budget;
    const percentage =
      categoryBudget.budget > 0 ? (spent / categoryBudget.budget) * 100 : 0;
    const isSavingsCategory = savingsCategoryPattern.test(
      categoryBudget.category,
    );

    return {
      category: categoryBudget.category,
      budget: categoryBudget.budget,
      spent,
      remaining,
      isOverBudget,
      isSavingsCategory,
      percentage: Math.min(percentage, 100),
    };
  });
};

// Account storage functions
export const getAccounts = (): Account[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    const accounts = data ? JSON.parse(data) : [];

    // Create default cash account if no accounts exist
    if (accounts.length === 0) {
      const defaultAccount: Account = {
        id: "default-cash",
        name: "Cash",
        type: "cash",
        balance: 0,
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      accounts.push(defaultAccount);
      saveAccounts(accounts);
    }

    return accounts;
  } catch (error) {
    console.error("Error loading accounts:", error);
    return [];
  }
};

export const saveAccounts = (accounts: Account[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
  } catch (error) {
    console.error("Error saving accounts:", error);
    throw new Error("Failed to save accounts");
  }
};

export const addAccount = (
  account: Omit<Account, "id" | "createdAt">,
): Account => {
  const newAccount: Account = {
    ...account,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };

  const accounts = getAccounts();
  accounts.push(newAccount);
  saveAccounts(accounts);

  return newAccount;
};

export const updateAccount = (id: string, updates: Partial<Account>): void => {
  const accounts = getAccounts();
  const index = accounts.findIndex((a) => a.id === id);

  if (index !== -1) {
    accounts[index] = { ...accounts[index], ...updates };
    saveAccounts(accounts);
  }
};

export const deleteAccount = (id: string): void => {
  const accounts = getAccounts().filter((a) => a.id !== id);
  saveAccounts(accounts);
};

export const getAccountBalances = (): Array<{
  account: Account;
  currentBalance: number;
  availableBalance: number;
  utilization?: number;
}> => {
  const accounts = getAccounts();
  const transactions = getTransactions();

  return accounts.map((account) => {
    const accountTransactions = transactions.filter(
      (t) => t.accountId === account.id,
    );

    const transactionBalance = accountTransactions.reduce((total, t) => {
      return total + (t.type === "income" ? t.amount : -t.amount);
    }, 0);

    let currentBalance: number;
    let availableBalance: number;
    let utilization: number | undefined;

    if (account.type === "credit_card") {
      // For credit cards, initial balance is existing debt + transaction expenses - payments
      const creditBalance = accountTransactions.reduce((total, t) => {
        return total + (t.type === "expense" ? t.amount : -t.amount);
      }, account.balance); // Start with initial balance (existing debt)

      currentBalance = creditBalance;
      availableBalance = (account.creditLimit || 0) - creditBalance;
      utilization = account.creditLimit
        ? (creditBalance / account.creditLimit) * 100
        : 0;
    } else {
      // For other accounts, start with initial balance and add transactions
      currentBalance = account.balance + transactionBalance;
      availableBalance = currentBalance;
    }

    return {
      account,
      currentBalance,
      availableBalance,
      utilization,
    };
  });
};

// Replace the old transferBetweenAccounts in storage.ts with this:
export function transferBetweenAccounts(
  fromId: string,
  toId: string,
  amount: number,
): void {
  if (amount <= 0) throw new Error("Amount must be greater than zero");

  const accounts = getAccounts();
  const fromAcc = accounts.find((a) => a.id === fromId);
  const toAcc = accounts.find((a) => a.id === toId);

  if (!fromAcc || !toAcc) throw new Error("Invalid account(s)");
  if (fromAcc.type !== "savings") {
    throw new Error("Only savings accounts can be used as source");
  }

  // Use getAccountBalances() to get the up-to-date available balance (considers transactions).
  const balances = getAccountBalances();
  const fromBalInfo = balances.find((b) => b.account.id === fromId);
  const available =
    typeof fromBalInfo?.availableBalance === "number"
      ? fromBalInfo!.availableBalance
      : fromAcc.balance; // fallback (should rarely happen)

  if (available < amount) {
    throw new Error("Insufficient available balance in source account");
  }

  // Use the same date format other transactions use (YYYY-MM-DD)
  const date = new Date().toISOString().substring(0, 10);

  // 1) Create an expense transaction on the source (savings) account
  saveTransaction({
    type: "expense",
    amount,
    category: "Transfer",
    description: `Transfer to ${toAcc.name}`,
    date,
    accountId: fromAcc.id,
  });

  // 2) Create appropriate transaction on destination:
  if (toAcc.type === "credit_card") {
    // Bill payment -> credit card gets an INCOME transaction (reduces debt)
    saveTransaction({
      type: "income",
      amount,
      category: "Bill Payment",
      description: `Bill payment from ${fromAcc.name}`,
      date,
      accountId: toAcc.id,
    });
  } else if (toAcc.type === "cash") {
    // Withdraw -> cash account receives INCOME
    saveTransaction({
      type: "income",
      amount,
      category: "Withdraw",
      description: `Withdrawn from ${fromAcc.name}`,
      date,
      accountId: toAcc.id,
    });
  } else {
    // savings/checking/etc. => normal incoming transfer
    saveTransaction({
      type: "income",
      amount,
      category: "Transfer",
      description: `Received from ${fromAcc.name}`,
      date,
      accountId: toAcc.id,
    });
  }

  // No direct updateAccount(...) calls required — balances are computed from base + transactions.
}
