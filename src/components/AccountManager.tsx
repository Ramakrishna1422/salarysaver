import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Trash2,
  Plus,
  CreditCard,
  Wallet,
  PiggyBank,
  Banknote,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  getAccounts,
  addAccount,
  updateAccount,
  deleteAccount,
  type Account,
} from "@/lib/storage";

const AccountManager = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [newAccount, setNewAccount] = useState({
    name: "",
    type: "checking" as Account["type"],
    balance: 0,
    creditLimit: 0,
  });
  const { toast } = useToast();

  useEffect(() => {
    setAccounts(getAccounts());
  }, []);

  const handleAddAccount = () => {
    if (!newAccount.name.trim()) {
      toast({
        title: "Error",
        description: "Account name is required",
        variant: "destructive",
      });
      return;
    }

    try {
      const accountData = {
        name: newAccount.name.trim(),
        type: newAccount.type,
        balance: newAccount.balance,
        isActive: true,
        ...(newAccount.type === "credit_card" && {
          creditLimit: newAccount.creditLimit,
        }),
      };

      const account = addAccount(accountData);
      setAccounts(getAccounts());
      setNewAccount({ name: "", type: "checking", balance: 0, creditLimit: 0 });
      setIsAddingAccount(false);

      toast({
        title: "Success",
        description: "Account added successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add account",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAccount = (id: string) => {
    if (accounts.length <= 1) {
      toast({
        title: "Error",
        description: "You must have at least one account",
        variant: "destructive",
      });
      return;
    }

    try {
      deleteAccount(id);
      setAccounts(getAccounts());
      toast({
        title: "Success",
        description: "Account deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete account",
        variant: "destructive",
      });
    }
  };

  const getAccountIcon = (type: Account["type"]) => {
    switch (type) {
      case "credit_card":
        return <CreditCard className="h-4 w-4" />;
      case "savings":
        return <PiggyBank className="h-4 w-4" />;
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

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Account Management</h3>
        <Button
          onClick={() => setIsAddingAccount(true)}
          size="sm"
          disabled={isAddingAccount}
          className="bg-primary text-primary-foreground hover:bg-primary/90 flex items-center"
        >
          <Plus className="h-4 w-4 mr-1 " />
          Add Account
        </Button>
      </div>

      {isAddingAccount && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Account</CardTitle>
            <CardDescription>
              Create a new account to track your finances
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="account-name">Account Name</Label>
              <Input
                id="account-name"
                value={newAccount.name}
                onChange={(e) =>
                  setNewAccount((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="e.g., Main Checking, Savings, Credit Card"
              />
            </div>

            <div>
              <Label htmlFor="account-type">Account Type</Label>
              <Select
                value={newAccount.type}
                onValueChange={(value: Account["type"]) =>
                  setNewAccount((prev) => ({ ...prev, type: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="checking">Checking Account</SelectItem>
                  <SelectItem value="savings">Savings Account</SelectItem>
                  <SelectItem value="credit_card">Credit Card</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="initial-balance">
                {newAccount.type === "credit_card"
                  ? "Current Balance (Debt)"
                  : "Initial Balance"}
              </Label>
              <Input
                id="initial-balance"
                type="number"
                step="0.01"
                value={newAccount.balance}
                onChange={(e) =>
                  setNewAccount((prev) => ({
                    ...prev,
                    balance: parseFloat(e.target.value) || 0,
                  }))
                }
                placeholder="0.00"
              />
            </div>

            {newAccount.type === "credit_card" && (
              <div>
                <Label htmlFor="credit-limit">Credit Limit</Label>
                <Input
                  id="credit-limit"
                  type="number"
                  step="0.01"
                  value={newAccount.creditLimit}
                  onChange={(e) =>
                    setNewAccount((prev) => ({
                      ...prev,
                      creditLimit: parseFloat(e.target.value) || 0,
                    }))
                  }
                  placeholder="0.00"
                />
              </div>
            )}

            <div className="flex space-x-2">
              <Button onClick={handleAddAccount} className="flex-1">
                Add Account
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddingAccount(false);
                  setNewAccount({
                    name: "",
                    type: "checking",
                    balance: 0,
                    creditLimit: 0,
                  });
                }}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {accounts.map((account) => (
          <Card key={account.id}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {getAccountIcon(account.type)}
                  <div>
                    <h4 className="font-medium">{account.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {getAccountTypeLabel(account.type)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">
                      {account.type === "credit_card"
                        ? "Initial Balance"
                        : "Initial Balance"}
                    </p>
                    <p className="font-medium">₹{account.balance.toFixed(2)}</p>
                    {account.type === "credit_card" && account.creditLimit && (
                      <p className="text-xs text-muted-foreground">
                        Limit: ₹{account.creditLimit.toFixed(2)}
                      </p>
                    )}
                  </div>

                  {accounts.length > 1 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteAccount(account.id)}
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AccountManager;
