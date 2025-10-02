import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import {
  getTransactionsByMonth,
  getCategoryBudgetStatus,
  type Transaction,
} from "@/lib/storage";
import {
  BarChart3,
  Calendar,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Target,
} from "lucide-react";

interface TransactionStatsProps {
  transactions: Transaction[];
  selectedMonth: string;
}

const TransactionStats = ({
  transactions,
  selectedMonth,
}: TransactionStatsProps) => {
  const stats = useMemo(() => {
    const currentMonthTransactions = getTransactionsByMonth(selectedMonth);

    // Category breakdown
    const expensesByCategory = currentMonthTransactions
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    const incomeByCategory = currentMonthTransactions
      .filter((t) => t.type === "income")
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    // Top categories
    const topExpenseCategories = Object.entries(expensesByCategory)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5);

    const topIncomeCategories = Object.entries(incomeByCategory)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3);

    return {
      totalTransactions: currentMonthTransactions.length,
      topExpenseCategories,
      topIncomeCategories,
      totalIncome: Object.values(incomeByCategory).reduce(
        (sum, amount) => sum + amount,
        0
      ),
      totalExpenses: Object.values(expensesByCategory).reduce(
        (sum, amount) => sum + amount,
        0
      ),
    };
  }, [transactions, selectedMonth]);

  const budgetStatus = useMemo(
    () => getCategoryBudgetStatus(selectedMonth),
    [transactions, selectedMonth]
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const currentMonthName = new Date(selectedMonth + "-01").toLocaleDateString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    }
  );

  return (
    <div className="p-4 pb-20 space-y-6">
      {/* Header */}
      <div className="text-center py-4">
        <h1 className="text-2xl font-bold mb-2">Statistics</h1>
        <p className="text-muted-foreground flex items-center justify-center">
          <Calendar className="h-4 w-4 mr-1" />
          {currentMonthName}
        </p>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-1 gap-4">
        <Card className="gradient-card shadow-card p-6 text-center">
          <div className="flex items-center justify-center mb-2">
            <BarChart3 className="h-6 w-6 text-primary mr-2" />
            <span className="text-lg font-medium">Total Transactions</span>
          </div>
          <div className="text-3xl font-bold text-primary">
            {stats.totalTransactions}
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Card className="p-4 shadow-card">
            <div className="flex items-center mb-2 text-success">
              <TrendingUp className="h-5 w-5 mr-2" />
              <span className="font-medium">Income</span>
            </div>
            <div className="text-xl font-bold text-success">
              {formatCurrency(stats.totalIncome)}
            </div>
          </Card>

          <Card className="p-4 shadow-card">
            <div className="flex items-center mb-2 text-destructive">
              <TrendingDown className="h-5 w-5 mr-2" />
              <span className="font-medium">Expenses</span>
            </div>
            <div className="text-xl font-bold text-destructive">
              {formatCurrency(stats.totalExpenses)}
            </div>
          </Card>
        </div>
      </div>

      {/* Category Budget Tracking */}
      {budgetStatus.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <Target className="h-5 w-5 mr-2 text-primary" />
            Budget Tracking
          </h2>
          <div className="space-y-3">
            {budgetStatus.map((budget) => (
              <Card
                key={budget.category}
                className={`p-4 shadow-card ${
                  budget.isOverBudget
                    ? "border-destructive/50 bg-destructive/5"
                    : ""
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{budget.category}</span>
                    {budget.isOverBudget && (
                      <AlertTriangle className="h-4 w-4 text-destructive" />
                    )}
                  </div>
                  <div className="text-right">
                    <div
                      className={`font-semibold ${
                        budget.isOverBudget
                          ? "text-destructive"
                          : "text-foreground"
                      }`}
                    >
                      {formatCurrency(budget.spent)} /{" "}
                      {formatCurrency(budget.budget)}
                    </div>
                    <div
                      className={`text-sm ${
                        budget.isOverBudget
                          ? "text-destructive"
                          : "text-muted-foreground"
                      }`}
                    >
                      {budget.isOverBudget
                        ? `Over by ${formatCurrency(
                            Math.abs(budget.remaining)
                          )}`
                        : `${formatCurrency(budget.remaining)} remaining`}
                    </div>
                  </div>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      budget.isOverBudget ? "bg-destructive" : "bg-primary"
                    }`}
                    style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                  />
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {budget.percentage.toFixed(1)}% of budget used
                  {budget.isOverBudget && (
                    <span className="text-destructive font-medium">
                      {" "}
                      • Over Budget!
                    </span>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Top Expense Categories */}
      {stats.topExpenseCategories.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <TrendingDown className="h-5 w-5 mr-2 text-destructive" />
            Top Expense Categories
          </h2>
          <div className="space-y-3">
            {stats.topExpenseCategories.map(([category, amount], index) => {
              const percentage = (amount / stats.totalExpenses) * 100;
              return (
                <Card key={category} className="p-4 shadow-card">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{category}</span>
                    <span className="font-semibold text-destructive">
                      {formatCurrency(amount)}
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-destructive h-2 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {percentage.toFixed(1)}% of total expenses
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Income Categories */}
      {stats.topIncomeCategories.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-success" />
            Income Sources
          </h2>
          <div className="space-y-3">
            {stats.topIncomeCategories.map(([category, amount]) => {
              const percentage = (amount / stats.totalIncome) * 100;
              return (
                <Card key={category} className="p-4 shadow-card">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{category}</span>
                    <span className="font-semibold text-success">
                      {formatCurrency(amount)}
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-success h-2 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {percentage.toFixed(1)}% of total income
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {stats.totalTransactions === 0 && (
        <Card className="p-8 text-center">
          <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No Data Yet</h3>
          <p className="text-muted-foreground">
            Start adding transactions to see your spending patterns and
            statistics.
          </p>
        </Card>
      )}
    </div>
  );
};

export default TransactionStats;
