import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import {
  Banknote,
  CreditCard,
  Landmark,
  PiggyBank,
  SaveIcon,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  getAccountBalances,
  getTransactions,
  type Account,
} from "@/lib/storage";

type AccountBalance = {
  account: Account;
  currentBalance: number;
  availableBalance: number;
  utilization?: number;
};

const AccountOverview = () => {
  const [accountBalances, setAccountBalances] = useState<AccountBalance[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    setAccountBalances(getAccountBalances());
  }, []);

  const selectedAccount = accountBalances.find(
    ({ account }) => account.id === selectedAccountId,
  );

  const statementTransactions = useMemo(() => {
    if (!selectedAccountId) return [];

    return getTransactions()
      .filter((transaction) => transaction.accountId === selectedAccountId)
      .sort(
        (a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime() ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [selectedAccountId]);

  const statementSummary = statementTransactions.reduce(
    (summary, transaction) => {
      if (transaction.type === "income") {
        summary.credits += transaction.amount;
      } else {
        summary.debits += transaction.amount;
      }
      return summary;
    },
    { credits: 0, debits: 0 },
  );

  const getAccountIcon = (type: Account["type"]) => {
    switch (type) {
      case "credit_card":
        return <CreditCard className="h-4 w-4" />;
      case "savings":
        return <Landmark className="h-4 w-4" />;
      case "cash":
        return <Banknote className="h-4 w-4" />;
      default:
        return <Wallet className="h-4 w-4" />;
    }
  };

  const getAccountTypeLabel = (type: Account["type"]) => {
    switch (type) {
      case "credit_card":
        return "Credit Card";
      case "savings":
        return "Savings";
      case "checking":
        return "Checking";
      case "cash":
        return "Cash";
      default:
        return type;
    }
  };

  const formatCurrency = (amount: number): string =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const formatDate = (dateString: string): string =>
    new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const getTotalNetWorth = () =>
    accountBalances.reduce((total, { account, currentBalance }) => {
      if (account.type === "credit_card") {
        return total - currentBalance;
      }
      return total + currentBalance;
    }, 0);

  const totals = accountBalances.reduce(
    (summary, { account, currentBalance, availableBalance }) => {
      if (account.type === "credit_card") {
        summary.creditDebt += currentBalance;
        summary.availableCredit += Math.max(availableBalance, 0);
      } else {
        summary.cashBalance += currentBalance;
      }
      return summary;
    },
    { cashBalance: 0, creditDebt: 0, availableCredit: 0 },
  );

  const getAccountStyle = (type: Account["type"]) => {
    switch (type) {
      case "credit_card":
        return {
          card: "bg-[linear-gradient(135deg,#111827_0%,#334155_52%,#7f1d1d_100%)] text-white",
          chip: "border-white/20 bg-white/15 text-white",
          muted: "text-white/70",
          panel: "border-white/15 bg-white/12",
        };
      case "savings":
        return {
          card: "bg-[linear-gradient(135deg,#064e3b_0%,#0f766e_48%,#d97706_100%)] text-white",
          chip: "border-white/20 bg-white/15 text-white",
          muted: "text-white/75",
          panel: "border-white/15 bg-white/12",
        };
      case "cash":
        return {
          card: "bg-[linear-gradient(135deg,#3f3f46_0%,#166534_58%,#ca8a04_100%)] text-white",
          chip: "border-white/20 bg-white/15 text-white",
          muted: "text-white/75",
          panel: "border-white/15 bg-white/12",
        };
      default:
        return {
          card: "bg-[linear-gradient(135deg,#1e3a8a_0%,#0369a1_50%,#0f766e_100%)] text-white",
          chip: "border-white/20 bg-white/15 text-white",
          muted: "text-white/75",
          panel: "border-white/15 bg-white/12",
        };
    }
  };

  return (
    <div className="p-3 pb-20 space-y-4">
      <div className="rounded-2xl glass-card p-4 shadow-elevated">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-semibold">Accounts</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              A clean view of your savings, cash and credit cards.
            </p>
          </div>
          <div className="rounded-full bg-background/70 p-2">
            <Landmark className="h-4 w-4 text-primary" />
          </div>
        </div>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground">
              Net worth
            </div>
            <div className="mt-1 text-3xl font-bold text-foreground">
              {formatCurrency(getTotalNetWorth())}
            </div>
          </div>
          <Badge variant="secondary" className="rounded-full">
            {accountBalances.length} active
          </Badge>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-background/70 px-2 py-2 text-center">
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
              Balance
            </div>
            <div className="mt-1 truncate text-xs font-semibold sm:text-sm">
              {formatCurrency(totals.cashBalance)}
            </div>
          </div>
          <div className="rounded-xl bg-background/70 px-2 py-2 text-center">
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
              Card Debt
            </div>
            <div className="mt-1 truncate text-xs font-semibold text-destructive sm:text-sm">
              {formatCurrency(totals.creditDebt)}
            </div>
          </div>
          <div className="rounded-xl bg-background/70 px-2 py-2 text-center">
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
              Credit
            </div>
            <div className="mt-1 truncate text-xs font-semibold text-primary sm:text-sm">
              {formatCurrency(totals.availableCredit)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {accountBalances.map(
          ({ account, currentBalance, availableBalance, utilization }) => {
            const style = getAccountStyle(account.type);
            const isCreditCard = account.type === "credit_card";
            const movement = currentBalance - account.balance;
            const utilizationValue = Math.max(
              0,
              Math.min(utilization || 0, 100),
            );

            return (
              <Card
                key={account.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedAccountId(account.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedAccountId(account.id);
                  }
                }}
                className={`overflow-hidden rounded-[1.25rem] border-0 p-3 shadow-elevated ring-offset-background transition sm:p-4 ${style.card} ${
                  selectedAccountId === account.id
                    ? "ring-2 ring-primary ring-offset-2"
                    : "hover:scale-[1.01]"
                }`}
              >
                <div className="flex min-h-[150px] flex-col justify-between sm:min-h-[180px]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className={`text-xs font-medium ${style.muted}`}>
                        {getAccountTypeLabel(account.type)}
                      </div>
                      <h3 className="mt-0.5 truncate text-lg font-semibold sm:text-xl">
                        {account.name}
                      </h3>
                    </div>
                    <div className={`rounded-full border p-2 ${style.chip}`}>
                      {getAccountIcon(account.type)}
                    </div>
                  </div>

                  <div className="my-3 flex items-center gap-3 sm:my-5">
                    <div className="h-7 w-9 rounded-md border border-white/30 bg-[linear-gradient(135deg,rgba(255,255,255,.7),rgba(255,255,255,.18))] sm:h-9 sm:w-11" />
                    {account.lastFourDigits ? (
                      <div
                        className={`text-xs tracking-[0.18em] sm:text-sm sm:tracking-[0.22em] ${style.muted}`}
                      >
                        **** {account.lastFourDigits}
                      </div>
                    ) : (
                      <div className={`text-xs font-medium ${style.muted}`}>
                        Last 4 optional
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div
                      className={`rounded-2xl border px-3 py-2 ${style.panel}`}
                    >
                      <div
                        className={`text-[10px] uppercase tracking-wide ${style.muted}`}
                      >
                        {isCreditCard ? "Outstanding" : "Balance"}
                      </div>
                      <div className="mt-1 truncate text-base font-bold sm:text-lg">
                        {formatCurrency(currentBalance)}
                      </div>
                    </div>
                    <div
                      className={`rounded-2xl border px-3 py-2 ${style.panel}`}
                    >
                      <div
                        className={`text-[10px] uppercase tracking-wide ${style.muted}`}
                      >
                        {isCreditCard ? "Available" : "Usable"}
                      </div>
                      <div className="mt-1 truncate text-base font-bold sm:text-lg">
                        {formatCurrency(availableBalance)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-2 rounded-2xl border border-white/15 bg-white/10 p-2.5 sm:mt-3 sm:p-3">
                  {isCreditCard ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className={style.muted}>Credit limit</span>
                        <span className="font-semibold">
                          {formatCurrency(account.creditLimit || 0)}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className={style.muted}>Utilization</span>
                          <span className="font-semibold">
                            {utilizationValue.toFixed(1)}%
                          </span>
                        </div>
                        <Progress
                          value={utilizationValue}
                          className="h-2 bg-white/25"
                        />
                      </div>
                      {utilizationValue > 70 && (
                        <div className="flex items-center gap-2 text-xs text-white">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>
                            High usage. Consider reducing this balance.
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <div className={style.muted}>Opening balance</div>
                        <div className="mt-1 font-semibold">
                          {formatCurrency(account.balance)}
                        </div>
                      </div>
                      <div>
                        <div className={style.muted}>Transactions</div>
                        <div className="mt-1 flex items-center gap-1 font-semibold">
                          {movement >= 0 ? (
                            <TrendingUp className="h-3.5 w-3.5" />
                          ) : (
                            <TrendingDown className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {movement > 0 ? "+" : ""}
                            {formatCurrency(movement)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            );
          },
        )}
      </div>

      <Dialog
        open={Boolean(selectedAccount)}
        onOpenChange={(open) => {
          if (!open) setSelectedAccountId(null);
        }}
      >
        <DialogContent className="max-w-2xl p-4 sm:p-5">
          {selectedAccount && (
            <>
              <DialogHeader className="pr-8 text-left">
                <DialogTitle className="flex items-center gap-2">
                  {getAccountIcon(selectedAccount.account.type)}
                  {selectedAccount.account.name} Statement
                </DialogTitle>
                <DialogDescription>
                  Credits and debits across all recorded transactions.
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-background/70 p-2 text-center">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                Credits
              </div>
              <div className="mt-1 truncate text-xs font-semibold text-success sm:text-sm">
                {formatCurrency(statementSummary.credits)}
              </div>
            </div>
            <div className="rounded-xl bg-background/70 p-2 text-center">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                Debits
              </div>
              <div className="mt-1 truncate text-xs font-semibold text-destructive sm:text-sm">
                {formatCurrency(statementSummary.debits)}
              </div>
            </div>
            <div className="rounded-xl bg-background/70 p-2 text-center">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                Net
              </div>
              <div
                className={`mt-1 truncate text-xs font-semibold sm:text-sm ${
                  statementSummary.credits - statementSummary.debits >= 0
                    ? "text-success"
                    : "text-destructive"
                }`}
              >
                {formatCurrency(
                  statementSummary.credits - statementSummary.debits,
                )}
              </div>
            </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="text-sm font-semibold">Transactions</div>
                <Badge variant="secondary" className="rounded-full">
                  {statementTransactions.length} txn
                </Badge>
              </div>

              {statementTransactions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border/70 bg-background/70 p-5 text-center text-sm text-muted-foreground">
              No transactions recorded for this account.
            </div>
          ) : (
            <div className="max-h-[48dvh] space-y-2 overflow-y-auto pr-1">
              {statementTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-background/70 px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">
                      {transaction.description}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {transaction.category} · {formatDate(transaction.date)}
                    </div>
                  </div>
                  <div
                    className={`shrink-0 text-sm font-semibold ${
                      transaction.type === "income"
                        ? "text-success"
                        : "text-destructive"
                    }`}
                  >
                    {transaction.type === "income" ? "+" : "-"}
                    {formatCurrency(transaction.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AccountOverview;
