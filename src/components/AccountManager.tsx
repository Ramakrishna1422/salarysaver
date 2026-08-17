import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Banknote,
  CreditCard,
  Pencil,
  PiggyBank,
  Plus,
  Trash2,
  Wallet,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  addAccount,
  deleteAccount,
  getAccounts,
  updateAccount,
  type Account,
} from "@/lib/storage";

type AccountForm = {
  name: string;
  type: Account["type"];
  balance: number;
  creditLimit: number;
  lastFourDigits: string;
};

const emptyAccountForm: AccountForm = {
  name: "",
  type: "checking",
  balance: 0,
  creditLimit: 0,
  lastFourDigits: "",
};

const AccountManager = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [accountForm, setAccountForm] = useState<AccountForm>(emptyAccountForm);
  const { toast } = useToast();

  useEffect(() => {
    setAccounts(getAccounts());
  }, []);

  const refreshAccounts = () => setAccounts(getAccounts());

  const resetForm = () => {
    setAccountForm(emptyAccountForm);
    setIsAddingAccount(false);
    setEditingAccountId(null);
  };

  const normalizeLastFour = (value: string) =>
    value.replace(/\D/g, "").slice(0, 4);

  const validateAccountForm = () => {
    if (!accountForm.name.trim()) {
      toast({
        title: "Account name is required",
        description: "Please enter a name for this account.",
        variant: "destructive",
      });
      return false;
    }

    if (accountForm.lastFourDigits && accountForm.lastFourDigits.length !== 4) {
      toast({
        title: "Check last 4 digits",
        description: "Enter exactly 4 digits or leave the field blank.",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleAddAccount = () => {
    if (!validateAccountForm()) return;

    try {
      addAccount({
        name: accountForm.name.trim(),
        type: accountForm.type,
        balance: accountForm.balance,
        isActive: true,
        lastFourDigits: accountForm.lastFourDigits || undefined,
        ...(accountForm.type === "credit_card" && {
          creditLimit: accountForm.creditLimit,
        }),
      });

      refreshAccounts();
      resetForm();

      toast({
        title: "Account added",
        description: "Account has been added successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add account.",
        variant: "destructive",
      });
    }
  };

  const handleEditAccount = (account: Account) => {
    setIsAddingAccount(false);
    setEditingAccountId(account.id);
    setAccountForm({
      name: account.name,
      type: account.type,
      balance: account.balance,
      creditLimit: account.creditLimit || 0,
      lastFourDigits: account.lastFourDigits || "",
    });
  };

  const handleUpdateAccount = () => {
    if (!editingAccountId || !validateAccountForm()) return;

    try {
      updateAccount(editingAccountId, {
        name: accountForm.name.trim(),
        balance: accountForm.balance,
        lastFourDigits: accountForm.lastFourDigits || undefined,
        ...(accountForm.type === "credit_card"
          ? { creditLimit: accountForm.creditLimit }
          : { creditLimit: undefined }),
      });

      refreshAccounts();
      resetForm();

      toast({
        title: "Account updated",
        description: "Account details have been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update account.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAccount = (id: string) => {
    if (accounts.length <= 1) {
      toast({
        title: "Cannot delete account",
        description: "You must have at least one account.",
        variant: "destructive",
      });
      return;
    }

    try {
      deleteAccount(id);
      refreshAccounts();
      if (editingAccountId === id) resetForm();
      toast({
        title: "Account deleted",
        description: "Account has been deleted successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete account.",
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

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const isEditing = Boolean(editingAccountId);
  const showForm = isAddingAccount || isEditing;

  return (
    <Card className="p-6 shadow-card">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Account Management</h3>
          <Button
            onClick={() => {
              setEditingAccountId(null);
              setAccountForm(emptyAccountForm);
              setIsAddingAccount(true);
            }}
            size="sm"
            disabled={showForm}
            className="flex items-center gradient-primary text-white"
          >
            <Plus className="mr-1 h-4 w-4" />
            Add Account
          </Button>
        </div>

        {showForm && (
          <Card className="rounded-2xl border border-border/70 bg-background/80 shadow-sm">
            <CardHeader>
              <CardTitle>
                {isEditing ? "Edit Account" : "Add New Account"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="account-name">Account Name</Label>
                  <Input
                    id="account-name"
                    value={accountForm.name}
                    onChange={(event) =>
                      setAccountForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                    placeholder="Example: HDFC Savings"
                  />
                </div>

                <div>
                  <Label htmlFor="account-type">Account Type</Label>
                  <Select
                    value={accountForm.type}
                    disabled={isEditing}
                    onValueChange={(value: Account["type"]) =>
                      setAccountForm((current) => ({ ...current, type: value }))
                    }
                  >
                    <SelectTrigger id="account-type">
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
                    {accountForm.type === "credit_card"
                      ? "Current Balance (Debt)"
                      : "Opening Balance"}
                  </Label>
                  <Input
                    id="initial-balance"
                    type="number"
                    step="0.01"
                    value={accountForm.balance}
                    onChange={(event) =>
                      setAccountForm((current) => ({
                        ...current,
                        balance: parseFloat(event.target.value) || 0,
                      }))
                    }
                    placeholder="0.00"
                  />
                </div>

                {(accountForm.type === "savings" ||
                  accountForm.type === "credit_card") && (
                  <div>
                    <Label htmlFor="last-four">Last 4 Digits (Optional)</Label>
                    <Input
                      id="last-four"
                      inputMode="numeric"
                      maxLength={4}
                      value={accountForm.lastFourDigits}
                      onChange={(event) =>
                        setAccountForm((current) => ({
                          ...current,
                          lastFourDigits: normalizeLastFour(event.target.value),
                        }))
                      }
                      placeholder="1234"
                    />
                  </div>
                )}

                {accountForm.type === "credit_card" && (
                  <div>
                    <Label htmlFor="credit-limit">Credit Limit</Label>
                    <Input
                      id="credit-limit"
                      type="number"
                      step="0.01"
                      value={accountForm.creditLimit}
                      onChange={(event) =>
                        setAccountForm((current) => ({
                          ...current,
                          creditLimit: parseFloat(event.target.value) || 0,
                        }))
                      }
                      placeholder="0.00"
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={isEditing ? handleUpdateAccount : handleAddAccount}
                  className="flex-1 w-full gradient-primary text-white"
                >
                  {isEditing ? "Save Changes" : "Add Account"}
                </Button>
                <Button
                  variant="outline"
                  onClick={resetForm}
                  className="flex-1 "
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-3">
          {accounts.map((account) => (
            <Card
              key={account.id}
              className="rounded-2xl border border-border/70 bg-background/80 shadow-sm"
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-full bg-primary/10 p-2 text-primary">
                      {getAccountIcon(account.type)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="truncate font-medium">{account.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {getAccountTypeLabel(account.type)}
                        {account.lastFourDigits
                          ? ` - **** ${account.lastFourDigits}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <div className="hidden text-right sm:block">
                      <p className="text-xs text-muted-foreground">
                        {account.type === "credit_card" ? "Debt" : "Opening"}
                      </p>
                      <p className="font-medium">
                        {formatCurrency(account.balance)}
                      </p>
                      {account.type === "credit_card" && (
                        <p className="text-xs text-muted-foreground">
                          Limit: {formatCurrency(account.creditLimit || 0)}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditAccount(account)}
                      className="h-8 w-8 p-0"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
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
    </Card>
  );
};

export default AccountManager;
