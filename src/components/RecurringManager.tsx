import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getRecurringItems,
  addRecurringItem,
  updateRecurringItem,
  deleteRecurringItem,
  getAccounts,
  getExpenseCategories,
  getIncomeCategories,
  getSavingsGoals,
  runRecurringAutoPost,
  type RecurringItem,
  type Account,
  type SavingsGoal,
} from "@/lib/storage";
import { Repeat, Plus, Trash2, PlayCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface Props {
  onChanged?: () => void;
}

const RecurringManager = ({ onChanged }: Props) => {
  const [items, setItems] = useState<RecurringItem[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [accountId, setAccountId] = useState("");
  const [savingsGoalId, setSavingsGoalId] = useState("");
  const [dayOfMonth, setDayOfMonth] = useState("1");

  useEffect(() => {
    setItems(getRecurringItems());
    const accs = getAccounts();
    setAccounts(accs);
    setSavingsGoals(getSavingsGoals());
    if (accs.length > 0) setAccountId(accs[0].id);
  }, []);

  const refresh = () => {
    setItems(getRecurringItems());
    onChanged?.();
  };

  const categories =
    type === "income" ? getIncomeCategories() : getExpenseCategories();

  const handleAdd = () => {
    if (!name || !amount || !category || !accountId) {
      toast({
        title: "Missing info",
        description: "Fill all fields.",
        variant: "destructive",
      });
      return;
    }
    const day = Math.max(1, Math.min(28, parseInt(dayOfMonth) || 1));
    const currentMonth = new Date().toISOString().substring(0, 7);
    addRecurringItem({
      name,
      type,
      amount: parseFloat(amount),
      category,
      accountId,
      savingsGoalId:
        type === "expense" && savingsGoalId && savingsGoalId !== "__none__"
          ? savingsGoalId
          : undefined,
      dayOfMonth: day,
      startMonth: currentMonth,
      isActive: true,
    });
    setName("");
    setAmount("");
    setCategory("");
    setSavingsGoalId("");
    setDayOfMonth("1");
    setShowForm(false);
    refresh();
    toast({
      title: "Recurring added",
      description: `${name} will auto-post monthly.`,
    });
  };

  const handleToggle = (id: string, isActive: boolean) => {
    updateRecurringItem(id, { isActive });
    refresh();
  };

  const handleDelete = (id: string) => {
    deleteRecurringItem(id);
    refresh();
  };

  const handleRunNow = () => {
    const n = runRecurringAutoPost();
    refresh();
    toast({
      title: n > 0 ? "Recurring posted" : "Nothing to post",
      description:
        n > 0
          ? `${n} transaction(s) added.`
          : "All recurring items are up to date.",
    });
  };

  const accountName = (id: string) =>
    accounts.find((a) => a.id === id)?.name || "Unknown";
  const savingsGoalName = (id?: string) =>
    id ? savingsGoals.find((goal) => goal.id === id)?.name : "";

  return (
    <Card className="p-6 shadow-card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <Repeat className="h-5 w-5 mr-2 text-primary" />
          <h2 className="text-lg font-semibold">Recurring (Monthly)</h2>
        </div>
        <Button variant="outline" size="sm" onClick={handleRunNow}>
          <PlayCircle className="h-4 w-4 mr-1" /> Run
        </Button>
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        Set fixed monthly items like salary, EMI, rent, SIP. They auto-post each
        month on the chosen day.
      </p>

      {items.length > 0 && (
        <div className="space-y-2 mb-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg"
            >
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{item.name}</div>
                <div className="text-xs text-muted-foreground">
                  {item.type === "income" ? "+" : "-"}₹
                  {item.amount.toLocaleString("en-IN")} · Day {item.dayOfMonth}{" "}
                  · {item.category} · {accountName(item.accountId)}
                  {item.savingsGoalId
                    ? ` · Plan: ${savingsGoalName(item.savingsGoalId) || "Unknown"}`
                    : ""}
                </div>
              </div>
              <Switch
                checked={item.isActive}
                onCheckedChange={(c) => handleToggle(item.id, c)}
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(item.id)}
                className="h-8 w-8 p-0 text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {showForm ? (
        <div className="space-y-3 border rounded-lg p-3">
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant={type === "expense" ? "default" : "outline"}
              size="sm"
              onClick={() => setType("expense")}
            >
              Expense
            </Button>
            <Button
              type="button"
              variant={type === "income" ? "default" : "outline"}
              size="sm"
              onClick={() => setType("income")}
            >
              Income
            </Button>
          </div>
          <div className="space-y-1">
            <Label>Name</Label>
            <Input
              placeholder="e.g. Home Loan EMI"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label>Amount</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label>Day of month</Label>
              <Input
                type="number"
                min={1}
                max={28}
                value={dayOfMonth}
                onChange={(e) => setDayOfMonth(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Account</Label>
            <Select value={accountId} onValueChange={setAccountId}>
              <SelectTrigger>
                <SelectValue placeholder="Select account" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {type === "expense" && savingsGoals.length > 0 && (
            <div className="space-y-1">
              <Label>Savings plan (optional)</Label>
              <Select value={savingsGoalId} onValueChange={setSavingsGoalId}>
                <SelectTrigger>
                  <SelectValue placeholder="No savings plan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">No savings plan</SelectItem>
                  {savingsGoals.map((goal) => (
                    <SelectItem key={goal.id} value={goal.id}>
                      {goal.name} - {goal.category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {savingsGoalId && savingsGoalId !== "__none__" && (
                <p className="text-xs text-muted-foreground">
                  Auto-posted expenses will also increase this plan progress.
                </p>
              )}
            </div>
          )}
          <div className="flex gap-2">
            <Button
              onClick={handleAdd}
              className="flex-1 gradient-primary text-white"
            >
              Save
            </Button>
            <Button variant="outline" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="outline"
          className="w-full gradient-primary text-white"
          onClick={() => setShowForm(true)}
        >
          <Plus className="h-4 w-4 mr-2" /> Add Recurring Item
        </Button>
      )}
    </Card>
  );
};

export default RecurringManager;
