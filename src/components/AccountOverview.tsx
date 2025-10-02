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
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>Net Worth</span>
          </CardTitle>
          <CardDescription>
            Your total financial position across all accounts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">
            {formatCurrency(getTotalNetWorth())}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {accountBalances.map(
          ({ account, currentBalance, availableBalance, utilization }) => (
            <Card key={account.id}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {getAccountIcon(account.type)}
                    <span>{account.name}</span>
                  </div>
                  <Badge variant="secondary">
                    {getAccountTypeLabel(account.type)}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {account.type === "credit_card" ? (
                  <>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">
                        Current Balance (Debt)
                      </span>
                      <span className="font-medium text-destructive">
                        {formatCurrency(currentBalance)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">
                        Available Credit
                      </span>
                      <span className="font-medium text-green-600">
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
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">
                        Current Balance
                      </span>
                      <span className="font-medium">
                        {formatCurrency(currentBalance)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">
                        Available Balance
                      </span>
                      <span className="font-medium text-green-600">
                        {formatCurrency(availableBalance)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">
                        Initial Balance
                      </span>
                      <span className="text-sm">
                        {formatCurrency(account.balance)}
                      </span>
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
                            currentBalance - account.balance
                          )}{" "}
                          from transactions
                        </span>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          )
        )}
      </div>
    </div>
  );
};

export default AccountOverview;
