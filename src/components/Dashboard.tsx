import { Card } from "@/components/ui/card";
import {
  getMonthBalance,
  getCumulativeBalance,
  getTransactionsByMonth,
  getUserProfile,
  getAccountBalances,
  type Transaction,
  getAccounts,
  transferBetweenAccounts,
  getSavingsGoals,
  calculateSavingsGoalMetrics,
  getAvailableMonths,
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
  PiggyBank,
  Sparkles,
  Target,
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

interface DashboardProps {
  transactions: Transaction[];
  selectedMonth: string;
  onNavigate: (tab: string) => void;
  onMonthChange: (month: string) => void;
}

const Dashboard = ({
  transactions,
  selectedMonth,
  onNavigate,
  onMonthChange,
}: DashboardProps) => {
  const { toast } = useToast();
  const [showAmounts, setShowAmounts] = useState(true);
  const profile = getUserProfile();
  const [accountBalances, setAccountBalances] =
    useState<any[]>(getAccountBalances());
  const [fabOpen, setFabOpen] = useState(false);

  // transfer modal
  const [transferOpen, setTransferOpen] = useState(false);
  const [accounts, setAccounts] = useState<any[]>([]);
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
    () => getTransactionsByMonth(selectedMonth).slice(0, 5),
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

  return (
    <div className="p-3 pb-20 space-y-4 animate-fade-in">
      {/* Header */}
      <div className="rounded-2xl border border-primary/10 bg-gradient-to-br from-primary/10 via-background to-amber-100/40 p-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-semibold">Salary Saver</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Your money overview
            </p>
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

      {/* Balance Cards */}
      <div className="grid grid-cols-1 gap-3">
        {/* Main Balance */}
        <Card className="gradient-subtle shadow-elevated p-4 text-center card-hover border-0 animate-scale-in">
          <div className="flex items-center justify-center mb-1">
            <span className="text-2xl font-bold text-primary mr-2">₹</span>
            <span className="text-lg font-medium text-muted-foreground">
              Total Balance
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAmounts(!showAmounts)}
              className="p-1 h-8 w-8 ml-2"
            >
              {showAmounts ? (
                <Eye className="h-4 w-4" />
              ) : (
                <EyeOff className="h-4 w-4" />
              )}
            </Button>
          </div>
          <div
            className={`text-3xl font-bold leading-tight ${
              totalBalance >= 0 ? "text-success" : "text-destructive"
            }`}
          >
            {showAmounts ? formatCurrency(totalBalance) : "••••••"}
          </div>
          <div className="text-sm text-muted-foreground mt-2">
            This Month:{" "}
            {showAmounts ? formatCurrency(monthBalance.balance) : "••••••"}
          </div>
          {profile.monthlyBudget > 0 && (
            <div className="text-sm text-muted-foreground mt-1">
              Monthly Budget:{" "}
              {showAmounts ? formatCurrency(profile.monthlyBudget) : "••••••"}
              {showAmounts && (
                <span
                  className={`ml-2 ${
                    monthBalance.expenses > profile.monthlyBudget
                      ? "text-destructive"
                      : "text-success"
                  }`}
                >
                  (
                  {monthBalance.expenses > profile.monthlyBudget
                    ? "Over"
                    : "Under"}{" "}
                  budget)
                </span>
              )}
            </div>
          )}
        </Card>

        {/* Income & Expenses */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="gradient-income shadow-elevated p-3 text-white card-hover interactive-scale border-0 animate-scale-in">
            <div className="flex items-center mb-2">
              <ArrowUpCircle className="h-5 w-5 mr-2" />
              <span className="text-sm font-medium">Income</span>
            </div>
            <div className="text-2xl font-bold">
              {showAmounts ? formatCurrency(monthBalance.income) : "••••••"}
            </div>
          </Card>

          <Card className="gradient-expense shadow-elevated p-3 text-white card-hover interactive-scale border-0 animate-scale-in">
            <div className="flex items-center mb-2">
              <ArrowDownCircle className="h-5 w-5 mr-2" />
              <span className="text-sm font-medium">Expenses</span>
            </div>
            <div className="text-2xl font-bold">
              {showAmounts ? formatCurrency(monthBalance.expenses) : "••••••"}
            </div>
          </Card>
        </div>
      </div>

      {savingsSnapshot && (
        <Card className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-background to-amber-100/40 p-2.5 shadow-card">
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
      <div className="rounded-2xl border border-border/70 bg-background/80 p-3 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">Recent Transactions</h2>
            <p className="text-xs text-muted-foreground">
              Your latest activity for this month
            </p>
          </div>
          <div className="rounded-full bg-primary/10 p-2">
            <TrendingUp className="h-4 w-4 text-primary" />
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
    </div>
  );
};

export default Dashboard;
