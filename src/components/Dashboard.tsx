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
} from "@/lib/storage";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  DollarSign,
  TrendingUp,
  Eye,
  EyeOff,
  Plus,
  Shuffle,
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
}

const Dashboard = ({
  transactions,
  selectedMonth,
  onNavigate,
}: DashboardProps) => {
  const { toast } = useToast();
  const [showAmounts, setShowAmounts] = useState(true);
  const profile = getUserProfile();
  const [accountBalances, setAccountBalances] = useState<any[]>(
    getAccountBalances()
  );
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

  const monthBalance = useMemo(
    () => getMonthBalance(selectedMonth),
    [transactions, selectedMonth]
  );
  const cumulativeBalance = useMemo(
    () => getCumulativeBalance(selectedMonth),
    [transactions, selectedMonth]
  );
  const recentTransactions = useMemo(
    () => getTransactionsByMonth(selectedMonth).slice(0, 5),
    [transactions, selectedMonth]
  );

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
    <div className="p-4 pb-20 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="text-center py-6">
        <h1 className="text-3xl font-bold animate-slide-up text-amber-300">
          Salary Saver
        </h1>
        <p className="text-muted-foreground text-sm animate-slide-up">
          Track your finances with ease
        </p>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 gap-4">
        {/* Main Balance */}
        <Card className="gradient-subtle shadow-elevated p-6 text-center card-hover border-0 animate-scale-in">
          <div className="flex items-center justify-center mb-2">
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
            className={`text-4xl font-bold ${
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
        <div className="grid grid-cols-2 gap-4">
          <Card className="gradient-income shadow-elevated p-4 text-white card-hover interactive-scale border-0 animate-scale-in">
            <div className="flex items-center mb-2">
              <ArrowUpCircle className="h-5 w-5 mr-2" />
              <span className="text-sm font-medium">Income</span>
            </div>
            <div className="text-2xl font-bold">
              {showAmounts ? formatCurrency(monthBalance.income) : "••••••"}
            </div>
          </Card>

          <Card className="gradient-expense shadow-elevated p-4 text-white card-hover interactive-scale border-0 animate-scale-in">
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

      {/* Recent Transactions */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Recent Transactions</h2>
          <div className="p-2 rounded-full bg-primary/10">
            <TrendingUp className="h-5 w-5 text-primary animate-bounce-subtle" />
          </div>
        </div>

        {recentTransactions.length === 0 ? (
          <Card className="p-8 text-center gradient-subtle border-0 shadow-card animate-scale-in">
            <p className="text-muted-foreground text-lg mb-2">
              No transactions yet
            </p>
            <p className="text-sm text-muted-foreground">
              Tap the + button to add your first transaction
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {recentTransactions.map((transaction) => (
              <Card
                key={transaction.id}
                className="p-4 shadow-card card-hover border-0 gradient-subtle animate-slide-up"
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
