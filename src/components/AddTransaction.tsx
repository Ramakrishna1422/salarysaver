import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  saveTransaction,
  getExpenseCategories,
  getIncomeCategories,
  getAccounts,
  getSavingsGoals,
  type Account,
  type SavingsGoal,
} from "@/lib/storage";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Save,
  CreditCard,
  Wallet,
  PiggyBank,
  Banknote,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface AddTransactionProps {
  defaultType?: "income" | "expense"; // 👈 accept type
  onTransactionAdded: () => void;
}

const AddTransaction = ({
  defaultType = "expense",
  onTransactionAdded,
}: AddTransactionProps) => {
  const [form, setForm] = useState({
    type: defaultType, // 👈 initialize based on passed prop
    description: "",
    amount: 0,
    category: "",
    date: new Date().toISOString().slice(0, 10),
  });
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      type: defaultType,
    }));
  }, [defaultType]);
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [accountId, setAccountId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [savingsGoalId, setSavingsGoalId] = useState("");

  const categories =
    type === "income" ? getIncomeCategories() : getExpenseCategories();

  useEffect(() => {
    const loadedAccounts = getAccounts();
    setAccounts(loadedAccounts);
    setSavingsGoals(getSavingsGoals());
    if (loadedAccounts.length > 0 && !accountId) {
      setAccountId(loadedAccounts[0].id);
    }
  }, []);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || !category || !description || !accountId) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount greater than 0.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      saveTransaction({
        type,
        amount: numAmount,
        category,
        description,
        date,
        accountId,
        savingsGoalId:
          type === "expense" && savingsGoalId && savingsGoalId !== "__none__"
            ? savingsGoalId
            : undefined,
      });

      toast({
        title: "Transaction Added",
        description: `${
          type === "income" ? "Income" : "Expense"
        } of ₹${numAmount.toFixed(2)} added successfully.`,
      });

      // Reset form
      setAmount("");
      setCategory("");
      setDescription("");
      setDate(new Date().toISOString().split("T")[0]);
      setSavingsGoalId("");

      onTransactionAdded();
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to save transaction. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 pb-20 space-y-6">
      {/* Header */}
      <div className="text-center py-4">
        <h1 className="text-2xl font-bold mb-2">Add Transaction</h1>
        <p className="text-muted-foreground">Record your income or expenses</p>
      </div>

      {/* Type Selector */}
      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => setType("expense")}
          className={cn(
            "p-4 rounded-lg border-2 transition-all touch-action",
            type === "expense"
              ? "border-destructive bg-destructive/10 text-destructive"
              : "border-border bg-card hover:bg-muted/50",
          )}
        >
          <ArrowDownCircle className="h-6 w-6 mx-auto mb-2" />
          <span className="font-medium">Expense</span>
        </button>

        <button
          type="button"
          onClick={() => setType("income")}
          className={cn(
            "p-4 rounded-lg border-2 transition-all touch-action",
            type === "income"
              ? "border-success bg-success/10 text-success"
              : "border-border bg-card hover:bg-muted/50",
          )}
        >
          <ArrowUpCircle className="h-6 w-6 mx-auto mb-2" />
          <span className="font-medium">Income</span>
        </button>
      </div>

      {/* Form */}
      <Card className="p-6 shadow-card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount *</Label>
            <div className="relative">
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="text-lg pl-8"
                required
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                ₹
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category *</Label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="account">Account *</Label>
            <Select value={accountId} onValueChange={setAccountId} required>
              <SelectTrigger>
                <SelectValue placeholder="Select account" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    <div className="flex items-center space-x-2">
                      {getAccountIcon(account.type)}
                      <span>{account.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {type === "expense" && savingsGoals.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="savingsGoal">
                Add to savings plan (optional)
              </Label>
              <Select value={savingsGoalId} onValueChange={setSavingsGoalId}>
                <SelectTrigger>
                  <SelectValue placeholder="No savings plan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">No savings plan</SelectItem>
                  {savingsGoals.map((goal) => (
                    <SelectItem key={goal.id} value={goal.id}>
                      {goal.name} • {goal.category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {savingsGoalId && savingsGoalId !== "__none__" && (
                <p className="text-xs text-muted-foreground">
                  This expense will also increase the selected plan progress.
                </p>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="What was this for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full gradient-primary text-white shadow-elevated"
            disabled={isLoading}
          >
            <Save className="h-4 w-4 mr-2" />
            {isLoading ? "Saving..." : "Save Transaction"}
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default AddTransaction;
