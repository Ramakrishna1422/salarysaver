import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  getTransactionsByMonth,
  getCategoryBudgetStatus,
  getAvailableMonths,
  type Transaction,
} from "@/lib/storage";
import {
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Target,
  Sparkles,
  Wallet,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TransactionStatsProps {
  transactions: Transaction[];
  selectedMonth: string;
  onMonthChange: (month: string) => void;
}

const TransactionStats = ({
  transactions,
  selectedMonth,
  onMonthChange,
}: TransactionStatsProps) => {
  const stats = useMemo(() => {
    const currentMonthTransactions = getTransactionsByMonth(selectedMonth);

    // Category breakdown
    const expensesByCategory = currentMonthTransactions
      .filter((t) => t.type === "expense")
      .reduce(
        (acc, t) => {
          acc[t.category] = (acc[t.category] || 0) + t.amount;
          return acc;
        },
        {} as Record<string, number>,
      );

    const incomeByCategory = currentMonthTransactions
      .filter((t) => t.type === "income")
      .reduce(
        (acc, t) => {
          acc[t.category] = (acc[t.category] || 0) + t.amount;
          return acc;
        },
        {} as Record<string, number>,
      );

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
        0,
      ),
      totalExpenses: Object.values(expensesByCategory).reduce(
        (sum, amount) => sum + amount,
        0,
      ),
    };
  }, [transactions, selectedMonth]);

  const availableMonths = useMemo(() => getAvailableMonths(), [transactions]);

  const budgetStatus = useMemo(
    () => getCategoryBudgetStatus(selectedMonth),
    [transactions, selectedMonth],
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const formatMonthDisplay = (monthString: string) => {
    const date = new Date(monthString + "-01");
    return date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  };

  const getCurrentMonthIndex = () => availableMonths.indexOf(selectedMonth);
  const goToPreviousMonth = () => {
    const currentIndex = getCurrentMonthIndex();
    if (currentIndex > 0) {
      onMonthChange(availableMonths[currentIndex - 1]);
    }
  };
  const goToNextMonth = () => {
    const currentIndex = getCurrentMonthIndex();
    if (currentIndex < availableMonths.length - 1) {
      onMonthChange(availableMonths[currentIndex + 1]);
    }
  };
  const canGoPrevious = getCurrentMonthIndex() > 0;
  const canGoNext = getCurrentMonthIndex() < availableMonths.length - 1;

  const budgetAlerts = budgetStatus.filter((item) => item.isOverBudget).length;
  const netFlow = stats.totalIncome - stats.totalExpenses;

  return (
    <div className="p-4 pb-20 space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-primary/10 bg-gradient-to-br from-primary/10 via-background to-amber-100/40 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-primary">
              <BarChart3 className="h-4 w-4" />
              <span className="text-sm font-semibold">Statistics</span>
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-full border border-border/70 bg-background/70 p-1 shadow-sm">
            <Button
              variant="ghost"
              size="sm"
              onClick={goToPreviousMonth}
              disabled={!canGoPrevious}
              className="h-7 w-7 rounded-full p-0"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <div className="flex items-center gap-1.5 px-1">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              <Select value={selectedMonth} onValueChange={onMonthChange}>
                <SelectTrigger className="h-auto min-w-[112px] border-0 bg-transparent p-0 text-xs font-semibold shadow-none focus:ring-0">
                  <SelectValue
                    placeholder={formatMonthDisplay(selectedMonth)}
                  />
                </SelectTrigger>
                <SelectContent>
                  {availableMonths.map((month) => (
                    <SelectItem key={month} value={month}>
                      {formatMonthDisplay(month)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={goToNextMonth}
              disabled={!canGoNext}
              className="h-7 w-7 rounded-full p-0"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <Card className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-background to-amber-100/40 p-3 shadow-card sm:p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-semibold">Monthly pulse</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              A quick view of income, spending, and budget health.
            </p>
          </div>
          <div
            className={`rounded-full px-3 py-1 text-xs font-medium sm:text-sm ${
              netFlow >= 0
                ? "bg-success/10 text-success"
                : "bg-destructive/10 text-destructive"
            }`}
          >
            {netFlow >= 0 ? "Positive flow" : "Tight month"}
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:mt-4 sm:flex-row sm:gap-3">
          <div className="flex-1 rounded-xl bg-background/70 p-2.5 sm:p-3">
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4" />
                <span className="text-[10px] uppercase tracking-wide sm:text-xs">
                  Net balance
                </span>
              </div>
              <div
                className={`text-sm font-semibold sm:text-base ${netFlow >= 0 ? "text-success" : "text-destructive"}`}
              >
                {formatCurrency(netFlow)}
              </div>
            </div>
          </div>
          <div className="flex-1 rounded-xl bg-background/70 p-2.5 sm:p-3">
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-[10px] uppercase tracking-wide sm:text-xs">
                  Budget alerts
                </span>
              </div>
              <div className="text-sm font-semibold text-foreground sm:text-base">
                {budgetAlerts} category{budgetAlerts === 1 ? "" : "ies"}
              </div>
            </div>
          </div>
        </div>
      </Card>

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
          <h2 className="mb-3 flex items-center text-lg font-semibold">
            <Target className="mr-2 h-5 w-5 text-primary" />
            Budget Tracking
          </h2>
          <div className="space-y-2">
            {budgetStatus.map((budget) => {
              const shouldCelebrate =
                budget.isOverBudget && budget.isSavingsCategory;
              return (
                <Card
                  key={budget.category}
                  className={`rounded-2xl border p-3 shadow-sm ${
                    shouldCelebrate
                      ? "border-success/40 bg-success/5"
                      : budget.isOverBudget
                        ? "border-destructive/40 bg-destructive/5"
                        : "border-border/70 bg-background/70"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{budget.category}</span>
                        {shouldCelebrate ? (
                          <Sparkles className="h-4 w-4 text-success" />
                        ) : budget.isOverBudget ? (
                          <AlertTriangle className="h-4 w-4 text-destructive" />
                        ) : null}
                      </div>
                      <div className="mt-1 text-[11px] text-muted-foreground">
                        {budget.percentage.toFixed(1)}% of budget used
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`text-sm font-semibold ${
                          shouldCelebrate
                            ? "text-success"
                            : budget.isOverBudget
                              ? "text-destructive"
                              : "text-foreground"
                        }`}
                      >
                        {formatCurrency(budget.spent)} /{" "}
                        {formatCurrency(budget.budget)}
                      </div>
                      <div
                        className={`text-[11px] ${
                          shouldCelebrate
                            ? "text-success"
                            : budget.isOverBudget
                              ? "text-destructive"
                              : "text-muted-foreground"
                        }`}
                      >
                        {shouldCelebrate
                          ? "Great job — investing more than planned!"
                          : budget.isOverBudget
                            ? `Over by ${formatCurrency(
                                Math.abs(budget.remaining),
                              )}`
                            : `${formatCurrency(budget.remaining)} left`}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-muted">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        shouldCelebrate
                          ? "bg-success"
                          : budget.isOverBudget
                            ? "bg-destructive"
                            : "bg-primary"
                      }`}
                      style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                    />
                  </div>
                </Card>
              );
            })}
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
                <Card
                  key={category}
                  className="rounded-2xl p-4 shadow-card border-primary/10 bg-background/70"
                >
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
                <Card
                  key={category}
                  className="rounded-2xl p-4 shadow-card border-primary/10 bg-background/70"
                >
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
