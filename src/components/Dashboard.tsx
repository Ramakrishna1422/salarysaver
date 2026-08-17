import { Card } from "@/components/ui/card";
import {
  getMonthBalance,
  getCumulativeBalance,
  getTransactionsByMonth,
  getUserProfile,
  getAccountBalances,
  type Transaction,
  type Account,
  getAccounts,
  transferBetweenAccounts,
  getSavingsGoals,
  calculateSavingsGoalMetrics,
  getAvailableMonths,
  runRecurringAutoPost,
} from "@/lib/storage";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  TrendingUp,
  Eye,
  EyeOff,
  Plus,
  Shuffle,
  MessageSquareText,
  PiggyBank,
  Sparkles,
  Target,
  PlayCircle,
  Repeat,
  MessageCircle,
} from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import SmsExpenseImportDialog from "@/components/SmsExpenseImportDialog";

interface DashboardProps {
  transactions: Transaction[];
  selectedMonth: string;
  onNavigate: (tab: string) => void;
  onMonthChange: (month: string) => void;
  onTransactionsChanged: () => void;
}

const Dashboard = ({
  transactions,
  selectedMonth,
  onNavigate,
  onMonthChange,
  onTransactionsChanged,
}: DashboardProps) => {
  const { toast } = useToast();
  const [showAmounts, setShowAmounts] = useState(true);
  const profile = getUserProfile();
  const [accountBalances, setAccountBalances] =
    useState<any[]>(getAccountBalances());
  const [fabOpen, setFabOpen] = useState(false);
  const [smsDialogOpen, setSmsDialogOpen] = useState(false);

  // transfer modal
  const [transferOpen, setTransferOpen] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transferFrom, setTransferFrom] = useState("");
  const [transferTo, setTransferTo] = useState("");
  const [transferAmount, setTransferAmount] = useState("");

  useEffect(() => {
    setAccounts(getAccounts());
    setAccountBalances(getAccountBalances());
  }, [transactions]);

  const availableMonths = useMemo(() => getAvailableMonths(), [transactions]);

  const monthBalance = useMemo(
    () => getMonthBalance(selectedMonth),
    [transactions, selectedMonth],
  );
  const cumulativeBalance = useMemo(
    () => getCumulativeBalance(selectedMonth),
    [transactions, selectedMonth],
  );
  const recentTransactions = useMemo(
    () =>
      getTransactionsByMonth(selectedMonth)
        .slice()
        .sort(
          (a, b) =>
            new Date(b.date).getTime() - new Date(a.date).getTime() ||
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 5),
    [transactions, selectedMonth],
  );

  const savingsSnapshot = useMemo(() => {
    const goals = getSavingsGoals();
    if (goals.length === 0) {
      return null;
    }

    const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
    const totalSaved = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
    const averageMonthlyContribution =
      goals.reduce(
        (sum, goal) =>
          sum + calculateSavingsGoalMetrics(goal).requiredMonthlyContribution,
        0,
      ) / goals.length;

    return {
      activeGoals: goals.length,
      totalTarget,
      totalSaved,
      progress:
        totalTarget > 0 ? Math.min(100, (totalSaved / totalTarget) * 100) : 0,
      averageMonthlyContribution,
    };
  }, [transactions]);

  // Calculate total balance including account balances
  const totalBalance = useMemo(() => {
    const savingsBalance = accountBalances
      .filter((acc) => acc.account.type !== "credit_card")
      .reduce((sum, acc) => sum + acc.availableBalance, 0);

    return savingsBalance;
  }, [cumulativeBalance, accountBalances]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);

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

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

  const handleTransfer = () => {
    try {
      const amount = parseFloat(transferAmount);
      if (isNaN(amount) || amount <= 0) return;
      transferBetweenAccounts(transferFrom, transferTo, amount);
      setAccounts(getAccounts());
      setTransferFrom("");
      setTransferTo("");
      setTransferAmount("");
      toast({
        title: "Success",
        description: "Transfer completed successfully",
      });
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Transfer failed",
        variant: "destructive",
      });
    }
    window.location.reload();
  };

  const handleRunRecurring = () => {
    const postedCount = runRecurringAutoPost();
    onTransactionsChanged();
    toast({
      title: postedCount > 0 ? "Recurring posted" : "Nothing to post",
      description:
        postedCount > 0
          ? `${postedCount} transaction(s) added.`
          : "All recurring items are up to date.",
    });
  };

  return (
    <div className="p-3 pb-20 space-y-4 animate-fade-in">
      {/* Brand Header */}
      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
              Salary <span className="text-gold">Saver</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5 tracking-wide uppercase">
              Personal Finance
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAmounts(!showAmounts)}
            className="h-9 w-9 p-0 rounded-full hover:bg-primary/10"
          >
            {showAmounts ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </Button>
        </div>

        <div className="rounded-2xl glass-card p-3 shadow-sm">
          <div className="flex items-center justify-between gap-3 flex-nowrap overflow-hidden">
            <div className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4 text-primary" />
              <span className="font-medium">Month</span>
            </div>
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-background/80 border border-border/70 p-1 shadow-sm">
              <Button
                variant="ghost"
                size="sm"
                onClick={goToPreviousMonth}
                disabled={!canGoPrevious}
                className="h-10 w-10 rounded-full p-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="min-w-[140px] max-w-[240px] flex-1">
                <Select value={selectedMonth} onValueChange={onMonthChange}>
                  <SelectTrigger className="h-10 w-full rounded-full border-0 bg-transparent px-4 text-sm font-semibold text-foreground shadow-none focus:ring-0">
                    <SelectValue />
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
                className="h-10 w-10 rounded-full p-0"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 gap-3">
        <Card
          className="hero-surface p-6 border-0 shadow-elevated animate-scale-in text-primary-foreground"
          style={{ background: "var(--gradient-primary)" }}
        >
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-primary-foreground/70 font-medium">
                Total Balance
              </p>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-gold-light text-2xl font-display font-medium">
                  ₹
                </span>
                <span className="text-4xl font-display font-semibold tabular-nums tracking-tight">
                  {showAmounts
                    ? new Intl.NumberFormat("en-IN", {
                        maximumFractionDigits: 2,
                      }).format(totalBalance)
                    : "••••••"}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs text-primary-foreground/70">
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  This Month
                </span>
                <span className="tabular-nums text-primary-foreground/90">
                  {showAmounts
                    ? formatCurrency(monthBalance.balance)
                    : "••••••"}
                </span>
              </div>
            </div>
            <div className="relative rounded-xl p-3 gradient-gold shadow-glow">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
          </div>

          {profile.monthlyBudget > 0 && (
            <div className="relative mt-5 pt-4 border-t border-primary-foreground/15">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-primary-foreground/70">
                  Monthly Budget
                </span>
                <span className="tabular-nums font-medium">
                  {showAmounts ? formatCurrency(monthBalance.expenses) : "••••"}{" "}
                  /{" "}
                  {showAmounts ? formatCurrency(profile.monthlyBudget) : "••••"}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-primary-foreground/15 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (monthBalance.expenses / profile.monthlyBudget) * 100)}%`,
                    background:
                      monthBalance.expenses > profile.monthlyBudget
                        ? "hsl(8 72% 60%)"
                        : "var(--gradient-gold)",
                  }}
                />
              </div>
            </div>
          )}
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4 border-0 shadow-card bg-card card-hover animate-scale-in">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-medium">
                Income
              </span>
              <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center">
                <ArrowUpCircle className="h-3.5 w-3.5 text-primary" />
              </div>
            </div>
            <div className="text-xl font-display font-semibold tabular-nums text-primary">
              {showAmounts ? formatCurrency(monthBalance.income) : "••••••"}
            </div>
          </Card>

          <Card className="p-4 border-0 shadow-card bg-card card-hover animate-scale-in">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground font-medium">
                Expenses
              </span>
              <div className="h-7 w-7 rounded-full bg-destructive/10 flex items-center justify-center">
                <ArrowDownCircle className="h-3.5 w-3.5 text-destructive" />
              </div>
            </div>
            <div className="text-xl font-display font-semibold tabular-nums text-destructive">
              {showAmounts ? formatCurrency(monthBalance.expenses) : "••••••"}
            </div>
          </Card>
        </div>
      </div>

      {savingsSnapshot && (
        <Card className="rounded-2xl glass-card p-2.5 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-primary">
                <PiggyBank className="h-4 w-4" />
                <span className="text-sm font-semibold">Saving momentum</span>
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {savingsSnapshot.activeGoals} active plan
                {savingsSnapshot.activeGoals > 1 ? "s" : ""} in motion
              </p>
            </div>
            <div className="rounded-full bg-primary/10 p-2">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            <div className="flex-1 min-w-[110px] rounded-xl bg-background/70 p-2">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                Goal total
              </div>
              <div className="mt-1 text-sm font-semibold">
                {formatCurrency(savingsSnapshot.totalTarget)}
              </div>
            </div>
            <div className="flex-1 min-w-[110px] rounded-xl bg-background/70 p-2">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                Saved so far
              </div>
              <div className="mt-1 text-sm font-semibold text-success">
                {formatCurrency(savingsSnapshot.totalSaved)}
              </div>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between rounded-xl bg-background/70 px-2.5 py-2 text-xs text-muted-foreground">
            <span>Monthly target</span>
            <span className="font-semibold text-primary">
              {formatCurrency(savingsSnapshot.averageMonthlyContribution)}
            </span>
          </div>

          <div className="mt-2">
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">
                {savingsSnapshot.progress.toFixed(0)}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-muted">
              <div
                className="h-2 rounded-full bg-primary transition-all"
                style={{ width: `${savingsSnapshot.progress}%` }}
              />
            </div>
          </div>

          <Button
            variant="outline"
            className="mt-2 h-8 w-full text-sm"
            onClick={() => onNavigate("savings")}
          >
            View savings plans
          </Button>
        </Card>
      )}

      {/* Recent Transactions */}
      <div className="rounded-2xl glass-card p-3 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">Recent Transactions</h2>
            <p className="text-xs text-muted-foreground">
              Your latest activity for this month
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRunRecurring}
              className="h-9 rounded-full border-primary/20 bg-background/75 px-3 text-xs font-semibold text-primary shadow-sm hover:bg-primary/10"
            >
              <PlayCircle className="h-3.5 w-3.5" />
              Run
              <span className="hidden sm:inline"> recurring</span>
            </Button>
            <div className="rounded-full bg-primary/10 p-2">
              <Repeat className="h-4 w-4 text-primary" />
            </div>
          </div>
        </div>

        {recentTransactions.length === 0 ? (
          <Card className="rounded-2xl border border-dashed border-border/70 bg-background/70 p-5 text-center shadow-sm">
            <p className="text-muted-foreground text-lg mb-2">
              No transactions yet
            </p>
            <p className="text-sm text-muted-foreground">
              Tap the + button to add your first transaction
            </p>
          </Card>
        ) : (
          <div className="space-y-2">
            {recentTransactions.map((transaction) => (
              <Card
                key={transaction.id}
                className="rounded-xl border border-border/60 bg-background/70 p-3 shadow-sm transition-colors hover:bg-background"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`p-2 rounded-full ${
                        transaction.type === "income"
                          ? "bg-success/10 text-success"
                          : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {transaction.type === "income" ? (
                        <ArrowUpCircle className="h-4 w-4" />
                      ) : (
                        <ArrowDownCircle className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium break-words">
                        {transaction.description}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {transaction.category} • {formatDate(transaction.date)}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`font-semibold ${
                      transaction.type === "income"
                        ? "text-success"
                        : "text-destructive"
                    }`}
                  >
                    {showAmounts
                      ? `${
                          transaction.type === "income" ? "+" : "-"
                        }${formatCurrency(transaction.amount)}`
                      : "••••••"}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
        {/* View All Transactions */}
        <div className="text-center mt-4">
          <Button
            variant="outline"
            onClick={() => onNavigate("transactions")}
            className="w-full bg-secondary"
          >
            View All Transactions
          </Button>
        </div>
      </div>

      {/* Floating Action Button Menu */}
      <div className="fixed bottom-20 right-5 flex flex-col items-end space-y-3">
        {fabOpen && (
          <>
            <Button
              onClick={() => setSmsDialogOpen(true)}
              className="rounded-full shadow-lg bg-warning text-white flex items-center gap-2"
            >
              <MessageCircle className="h-4 w-4" /> SMS (beta)
            </Button>
            <Button
              onClick={() => onNavigate("add_income")}
              className="rounded-full shadow-lg bg-success text-white flex items-center gap-2"
            >
              <ArrowUpCircle className="h-4 w-4" /> Income
            </Button>

            <Button
              onClick={() => onNavigate("add_expense")}
              className="rounded-full shadow-lg bg-destructive text-white flex items-center gap-2"
            >
              <ArrowDownCircle className="h-4 w-4" /> Expense
            </Button>

            <Button
              onClick={() => setTransferOpen(true)}
              className="rounded-full shadow-lg bg-primary text-white flex items-center gap-2"
            >
              <Shuffle className="h-4 w-4" /> Transfer
            </Button>
          </>
        )}

        <Button
          onClick={() => setFabOpen((prev) => !prev)}
          className="rounded-full w-14 h-14 shadow-lg bg-primary text-white flex items-center justify-center"
        >
          <Plus
            className={`h-6 w-6 transition-transform ${
              fabOpen ? "rotate-45" : ""
            }`}
          />
        </Button>
      </div>

      {/* Transfer Modal */}
      <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Transfer Funds</DialogTitle>
            <DialogDescription>
              Move money between your accounts
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">From Account</label>
              <Select value={transferFrom} onValueChange={setTransferFrom}>
                <SelectTrigger>
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {accounts
                    .filter((a) => a.type === "savings")
                    .map((acc) => (
                      <SelectItem key={acc.id} value={acc.id}>
                        {acc.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">To Account</label>
              <Select value={transferTo} onValueChange={setTransferTo}>
                <SelectTrigger>
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {accounts
                    .filter((a) => a.id !== transferFrom)
                    .map((acc) => (
                      <SelectItem key={acc.id} value={acc.id}>
                        {acc.name}{" "}
                        {acc.type === "credit_card"
                          ? "(Bill Payment)"
                          : acc.type === "cash"
                            ? "(Withdraw)"
                            : ""}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Amount</label>
              <Input
                type="number"
                step="0.01"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setTransferOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleTransfer} className="bg-primary text-white">
              Transfer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <SmsExpenseImportDialog
        open={smsDialogOpen}
        onOpenChange={setSmsDialogOpen}
        selectedMonth={selectedMonth}
        transactions={transactions}
        accounts={accounts}
        onImported={onTransactionsChanged}
      />
    </div>
  );
};

export default Dashboard;
