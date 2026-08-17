import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  getTransactionsByMonth,
  getCategoryBudgetStatus,
  getAvailableMonths,
  isStatsTransaction,
  type Transaction,
} from "@/lib/storage";
import {
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  LineChart,
  AlertTriangle,
  Target,
  Sparkles,
  Wallet,
  PieChart as PieChartIcon,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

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
  const [breakdownType, setBreakdownType] = useState<"expense" | "income">(
    "expense",
  );
  const stats = useMemo(() => {
    const currentMonthTransactions =
      getTransactionsByMonth(selectedMonth).filter(isStatsTransaction);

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

    const expenseCategories = Object.entries(expensesByCategory).sort(
      ([, a], [, b]) => b - a,
    );
    const incomeCategories = Object.entries(incomeByCategory).sort(
      ([, a], [, b]) => b - a,
    );

    return {
      totalTransactions: currentMonthTransactions.length,
      expenseCategories,
      incomeCategories,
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
  const totalFlow = stats.totalIncome + stats.totalExpenses;
  const incomeShare = totalFlow > 0 ? (stats.totalIncome / totalFlow) * 100 : 0;
  const expenseShare =
    totalFlow > 0 ? (stats.totalExpenses / totalFlow) * 100 : 0;
  const savingsRate =
    stats.totalIncome > 0 ? Math.max(0, (netFlow / stats.totalIncome) * 100) : 0;
  const topSpend = stats.expenseCategories[0];
  const budgetPreview = budgetStatus
    .slice()
    .sort((a, b) => {
      if (a.isOverBudget !== b.isOverBudget) return a.isOverBudget ? -1 : 1;
      return b.percentage - a.percentage;
    })
    .slice(0, 4);
  const monthComparison = useMemo(() => {
    const sortedMonths = availableMonths.slice().sort();
    const currentIndex = sortedMonths.indexOf(selectedMonth);
    const previousMonth =
      currentIndex > 0 ? sortedMonths[currentIndex - 1] : undefined;
    const current = {
      month: selectedMonth,
      income: stats.totalIncome,
      expenses: stats.totalExpenses,
      balance: netFlow,
    };
    const previousTransactions = previousMonth
      ? getTransactionsByMonth(previousMonth).filter(isStatsTransaction)
      : [];
    const previous = previousMonth
      ? {
          month: previousMonth,
          income: previousTransactions
            .filter((t) => t.type === "income")
            .reduce((sum, t) => sum + t.amount, 0),
          expenses: previousTransactions
            .filter((t) => t.type === "expense")
            .reduce((sum, t) => sum + t.amount, 0),
        }
      : null;

    const recentMonths = sortedMonths
      .filter((month) => month <= selectedMonth)
      .slice(-3);
    const recentSummaries = recentMonths.map((month) => {
      const monthTransactions =
        getTransactionsByMonth(month).filter(isStatsTransaction);
      const income = monthTransactions
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);
      const expenses = monthTransactions
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);
      return { month, income, expenses, balance: income - expenses };
    });

    const average = (values: number[]) =>
      values.length > 0
        ? values.reduce((sum, value) => sum + value, 0) / values.length
        : 0;
    const previousBalance = previous
      ? previous.income - previous.expenses
      : current.balance;
    const trendAdjustment = (current.balance - previousBalance) * 0.25;
    const forecastIncome = average(recentSummaries.map((item) => item.income));
    const forecastExpenses = average(
      recentSummaries.map((item) => item.expenses),
    );
    const forecastBalance = forecastIncome - forecastExpenses + trendAdjustment;
    const nextMonth = new Date(selectedMonth + "-01");
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    return {
      current,
      previous: previous
        ? {
            ...previous,
            balance: previous.income - previous.expenses,
          }
        : null,
      recentSummaries,
      forecast: {
        month: nextMonth.toISOString().substring(0, 7),
        income: forecastIncome,
        expenses: forecastExpenses,
        balance: forecastBalance,
      },
    };
  }, [availableMonths, selectedMonth, stats, netFlow]);
  const maxComparisonAmount = Math.max(
    ...monthComparison.recentSummaries.flatMap((item) => [
      item.income,
      item.expenses,
    ]),
    monthComparison.forecast.income,
    monthComparison.forecast.expenses,
    1,
  );
  const comparisonChange = monthComparison.previous
    ? monthComparison.current.balance - monthComparison.previous.balance
    : 0;
  const breakdownSource =
    breakdownType === "expense"
      ? stats.expenseCategories
      : stats.incomeCategories;
  const breakdownTotal =
    breakdownType === "expense" ? stats.totalExpenses : stats.totalIncome;
  const breakdownColors =
    breakdownType === "expense"
      ? [
          "hsl(var(--destructive))",
          "hsl(28 85% 55%)",
          "hsl(45 90% 52%)",
          "hsl(340 75% 58%)",
          "hsl(262 70% 62%)",
          "hsl(var(--muted-foreground))",
        ]
      : [
          "hsl(var(--success))",
          "hsl(var(--primary))",
          "hsl(188 72% 45%)",
          "hsl(262 70% 62%)",
          "hsl(45 90% 52%)",
          "hsl(var(--muted-foreground))",
        ];
  const breakdownData = useMemo(() => {
    const topCategories = breakdownSource.slice(0, 5);
    const otherTotal = breakdownSource
      .slice(5)
      .reduce((sum, [, amount]) => sum + amount, 0);
    const chartRows = topCategories.map(([name, value]) => ({
      name,
      value,
    }));
    if (otherTotal > 0) {
      chartRows.push({ name: "Others", value: otherTotal });
    }
    return chartRows;
  }, [breakdownSource]);

  return (
    <div className="p-4 pb-20 space-y-6">
      {/* Header */}
      <div className="rounded-2xl glass-card p-4 shadow-elevated">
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

      <Card className="rounded-2xl glass-card p-3 shadow-card sm:p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-semibold">Monthly pulse</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              A quick view of income, spending, and budget health.
            </p>
          </div>
          <div className="shrink-0 text-right">
            <div
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                netFlow >= 0
                  ? "bg-success/10 text-success"
                  : "bg-destructive/10 text-destructive"
              }`}
            >
              {netFlow >= 0 ? "Positive flow" : "Tight month"}
            </div>
            <div className="mt-1 text-[11px] text-muted-foreground">
              {stats.totalTransactions} txn
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="rounded-xl bg-background/70 p-3">
            <div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-wide text-muted-foreground">
              <Wallet className="h-3.5 w-3.5 text-primary" />
              Net balance
            </div>
            <div
              className={`text-xl font-semibold ${netFlow >= 0 ? "text-success" : "text-destructive"}`}
            >
              {formatCurrency(netFlow)}
            </div>
          </div>
          <div className="grid grid-cols-3 overflow-hidden rounded-xl bg-background/70">
            <div className="border-r border-border/60 p-3">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                Savings
              </div>
              <div className="mt-1 text-sm font-semibold text-primary">
                {savingsRate.toFixed(0)}%
              </div>
            </div>
            <div className="border-r border-border/60 p-3">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                Alerts
              </div>
              <div className="mt-1 text-sm font-semibold">
                {budgetAlerts}
              </div>
            </div>
            <div className="min-w-0 p-3">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                Top spend
              </div>
              <div className="mt-1 truncate text-sm font-semibold">
                {topSpend ? topSpend[0] : "None"}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Money movement</span>
              <span className="font-medium">
                {formatCurrency(stats.totalIncome)} in /{" "}
                {formatCurrency(stats.totalExpenses)} out
              </span>
            </div>
            <div className="flex h-3 overflow-hidden rounded-full bg-muted">
              <div
                className="bg-success transition-all duration-500"
                style={{ width: `${incomeShare}%` }}
              />
              <div
                className="bg-destructive transition-all duration-500"
                style={{ width: `${expenseShare}%` }}
              />
            </div>
          </div>
        </div>
      </Card>

      {breakdownTotal > 0 && (
        <Card className="rounded-2xl glass-card p-4 shadow-card">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-primary">
                <PieChartIcon className="h-4 w-4" />
                <h2 className="text-lg font-semibold">Category Breakdown</h2>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Visual split for this month.
              </p>
            </div>
            <div className="flex shrink-0 rounded-full border border-border/70 bg-background/70 p-1 shadow-sm">
              <Button
                variant={breakdownType === "expense" ? "default" : "ghost"}
                size="sm"
                onClick={() => setBreakdownType("expense")}
                className="h-8 rounded-full px-3 text-xs"
              >
                Expenses
              </Button>
              <Button
                variant={breakdownType === "income" ? "default" : "ghost"}
                size="sm"
                onClick={() => setBreakdownType("income")}
                className="h-8 rounded-full px-3 text-xs"
              >
                Income
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[180px_1fr] sm:items-center">
            <div className="relative h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdownData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={54}
                    outerRadius={78}
                    paddingAngle={2}
                    strokeWidth={0}
                  >
                    {breakdownData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={breakdownColors[index % breakdownColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid hsl(var(--border))",
                      background: "hsl(var(--background))",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                  Total
                </span>
                <span className="text-sm font-semibold">
                  {formatCurrency(breakdownTotal)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {breakdownData.map((item, index) => {
                const percentage = (item.value / breakdownTotal) * 100;
                return (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-3 rounded-xl bg-background/70 px-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          background:
                            breakdownColors[index % breakdownColors.length],
                        }}
                      />
                      <span className="truncate text-sm font-medium">
                        {item.name}
                      </span>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-sm font-semibold">
                        {percentage.toFixed(0)}%
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {formatCurrency(item.value)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      )}

      {/* Category Budget Tracking */}
      {budgetStatus.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center text-lg font-semibold">
              <Target className="mr-2 h-5 w-5 text-primary" />
              Budget Focus
            </h2>
            {budgetStatus.length > budgetPreview.length && (
              <span className="text-xs text-muted-foreground">
                Top {budgetPreview.length} of {budgetStatus.length}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {budgetPreview.map((budget) => {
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

      <Card className="rounded-2xl glass-card p-4 shadow-card">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-primary">
              <LineChart className="h-4 w-4" />
              <h2 className="text-lg font-semibold">Month Comparison</h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Compare recent months and estimate next month from your pattern.
            </p>
          </div>
          <div
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
              comparisonChange >= 0
                ? "bg-success/10 text-success"
                : "bg-destructive/10 text-destructive"
            }`}
          >
            {monthComparison.previous
              ? `${comparisonChange >= 0 ? "+" : ""}${formatCurrency(
                  comparisonChange,
                )}`
              : "New view"}
          </div>
        </div>

        <div className="space-y-3">
          {monthComparison.recentSummaries.map((item) => (
            <div key={item.month} className="rounded-xl bg-background/70 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">
                  {formatMonthDisplay(item.month)}
                </span>
                <span
                  className={`text-sm font-semibold ${
                    item.balance >= 0 ? "text-success" : "text-destructive"
                  }`}
                >
                  {formatCurrency(item.balance)}
                </span>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-14 text-[11px] text-muted-foreground">
                    Income
                  </span>
                  <div className="h-2 flex-1 rounded-full bg-muted">
                    <div
                      className="h-2 rounded-full bg-success"
                      style={{
                        width: `${(item.income / maxComparisonAmount) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="w-20 text-right text-xs font-medium">
                    {formatCurrency(item.income)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-14 text-[11px] text-muted-foreground">
                    Expense
                  </span>
                  <div className="h-2 flex-1 rounded-full bg-muted">
                    <div
                      className="h-2 rounded-full bg-destructive"
                      style={{
                        width: `${(item.expenses / maxComparisonAmount) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="w-20 text-right text-xs font-medium">
                    {formatCurrency(item.expenses)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-xl border border-primary/20 bg-primary/5 p-3">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-semibold">
                {formatMonthDisplay(monthComparison.forecast.month)} Forecast
              </div>
              <div className="text-[11px] text-muted-foreground">
                Based on the last {monthComparison.recentSummaries.length} month
                {monthComparison.recentSummaries.length === 1 ? "" : "s"}.
              </div>
            </div>
            <div
              className={`text-right text-base font-semibold ${
                monthComparison.forecast.balance >= 0
                  ? "text-success"
                  : "text-destructive"
              }`}
            >
              {formatCurrency(monthComparison.forecast.balance)}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-background/70 p-2">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                Expected income
              </div>
              <div className="mt-1 text-sm font-semibold text-success">
                {formatCurrency(monthComparison.forecast.income)}
              </div>
            </div>
            <div className="rounded-lg bg-background/70 p-2">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                Expected spend
              </div>
              <div className="mt-1 text-sm font-semibold text-destructive">
                {formatCurrency(monthComparison.forecast.expenses)}
              </div>
            </div>
          </div>
        </div>
      </Card>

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
