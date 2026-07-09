import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

import {
  CreditCard,
  Wallet,
  PiggyBank,
  Banknote,
  TrendingUp,
  TrendingDown,
  Sparkles,
  Landmark,
} from "lucide-react";
import { getAccountBalances, type Account } from "@/lib/storage";

const AccountOverview = () => {
  const [accountBalances, setAccountBalances] = useState<
    Array<{
      account: Account;
      currentBalance: number;
      availableBalance: number;
      utilization?: number;
    }>
  >([]);

  useEffect(() => {
    setAccountBalances(getAccountBalances());
  }, []);

  const getAccountIcon = (type: Account["type"]) => {
    switch (type) {
      case "credit_card":
        return <CreditCard className="h-5 w-5" />;
      case "savings":
        return <PiggyBank className="h-5 w-5" />;
      case "cash":
        return <Banknote className="h-5 w-5" />;
      default:
        return <Wallet className="h-5 w-5" />;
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

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const getTotalNetWorth = () => {
    return accountBalances.reduce((total, { account, currentBalance }) => {
      if (account.type === "credit_card") {
        return total - currentBalance; // Credit card balance is debt
      }
      return total + currentBalance;
    }, 0);
  };

  return (
    <div className="p-3 pb-20 space-y-4">
      <div className="rounded-2xl border border-primary/10 bg-gradient-to-br from-primary/10 via-background to-amber-100/40 p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-semibold">Net worth</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Your total financial position across all accounts
            </p>
          </div>
          <div className="rounded-full bg-background/70 p-2">
            <Landmark className="h-4 w-4 text-primary" />
          </div>
        </div>
        <div className="mt-4 text-3xl font-bold text-foreground">
          {formatCurrency(getTotalNetWorth())}
        </div>
      </div>

      <div className="grid gap-3">
        {accountBalances.map(
          ({ account, currentBalance, availableBalance, utilization }) => (
            <Card
              key={account.id}
              className="rounded-2xl border border-border/70 bg-background/80 shadow-sm"
            >
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="rounded-full bg-primary/10 p-2 text-primary">
                      {getAccountIcon(account.type)}
                    </div>
                    <span>{account.name}</span>
                  </div>
                  <Badge variant="secondary" className="rounded-full">
                    {getAccountTypeLabel(account.type)}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {account.type === "credit_card" ? (
                  <>
                    <div className="flex justify-between items-center rounded-xl bg-destructive/5 px-3 py-2">
                      <span className="text-sm text-muted-foreground">
                        Current Balance (Debt)
                      </span>
                      <span className="font-semibold text-destructive">
                        {formatCurrency(currentBalance)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center rounded-xl bg-success/5 px-3 py-2">
                      <span className="text-sm text-muted-foreground">
                        Available Credit
                      </span>
                      <span className="font-semibold text-success">
                        {formatCurrency(availableBalance)}
                      </span>
                    </div>

                    {account.creditLimit && (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">
                            Credit Limit
                          </span>
                          <span className="font-medium">
                            {formatCurrency(account.creditLimit)}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">
                              Utilization
                            </span>
                            <span className="font-medium">
                              {utilization?.toFixed(1)}%
                            </span>
                          </div>
                          <Progress value={utilization || 0} className="h-2" />
                          {(utilization || 0) > 70 && (
                            <p className="text-xs text-destructive">
                              High utilization may affect credit score
                            </p>
                          )}
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex justify-between items-center rounded-xl bg-background/70 px-3 py-2">
                      <span className="text-sm text-muted-foreground">
                        Current Balance
                      </span>
                      <span className="font-semibold">
                        {formatCurrency(currentBalance)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center rounded-xl bg-success/5 px-3 py-2">
                      <span className="text-sm text-muted-foreground">
                        Available Balance
                      </span>
                      <span className="font-semibold text-success">
                        {formatCurrency(availableBalance)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">
                        Initial Balance
                      </span>
                      <span>{formatCurrency(account.balance)}</span>
                    </div>

                    {currentBalance !== account.balance && (
                      <div className="flex items-center space-x-2 text-sm">
                        {currentBalance > account.balance ? (
                          <TrendingUp className="h-4 w-4 text-green-600" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-600" />
                        )}
                        <span
                          className={
                            currentBalance > account.balance
                              ? "text-green-600"
                              : "text-red-600"
                          }
                        >
                          {currentBalance > account.balance ? "+" : ""}
                          {formatCurrency(
                            currentBalance - account.balance,
                          )}{" "}
                          from transactions
                        </span>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          ),
        )}
      </div>
    </div>
  );
};

export default AccountOverview;
