import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getSavingsGoals,
  saveSavingsGoal,
  updateSavingsGoal,
  deleteSavingsGoal,
  calculateSavingsGoalMetrics,
  type SavingsGoal,
} from "@/lib/storage";
import {
  CalendarDays,
  Pencil,
  PiggyBank,
  Plus,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const CATEGORY_OPTIONS = [
  "PPF",
  "EPF",
  "SIP",
  "Mutual Funds",
  "Kids Education",
  "Kids Marriage",
  "Retirement",
  "Emergency Fund",
  "Other",
];

const SavingsPlans = () => {
  const { toast } = useToast();
  const [plans, setPlans] = useState<SavingsGoal[]>([]);
  const [form, setForm] = useState({
    name: "",
    category: "PPF",
    targetAmount: "",
    currentAmount: "0",
    startDate: new Date().toISOString().split("T")[0],
    targetDate: "",
    expectedAnnualReturn: "8",
    notes: "",
  });
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);

  useEffect(() => {
    setPlans(getSavingsGoals());
  }, []);

  const refreshPlans = () => setPlans(getSavingsGoals());

  const preview = useMemo(() => {
    const targetAmount = parseFloat(form.targetAmount) || 0;
    const currentAmount = parseFloat(form.currentAmount) || 0;
    const expectedAnnualReturn = parseFloat(form.expectedAnnualReturn) || 0;

    if (
      !form.name.trim() ||
      !form.startDate ||
      !form.targetDate ||
      targetAmount <= 0
    ) {
      return null;
    }

    const previewGoal: SavingsGoal = {
      id: "preview",
      name: form.name.trim() || "My Goal",
      category: form.category,
      targetAmount,
      currentAmount,
      startDate: form.startDate,
      targetDate: form.targetDate,
      expectedAnnualReturn,
      notes: form.notes,
      createdAt: new Date().toISOString(),
    };

    return calculateSavingsGoalMetrics(previewGoal);
  }, [form]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const targetAmount = parseFloat(form.targetAmount);
    const currentAmount = parseFloat(form.currentAmount) || 0;
    const expectedAnnualReturn = parseFloat(form.expectedAnnualReturn) || 0;

    if (!form.name.trim()) {
      toast({
        title: "Plan name is required",
        description: "Please enter a name for your savings plan.",
        variant: "destructive",
      });
      return;
    }

    if (!form.targetDate || !form.startDate) {
      toast({
        title: "Dates are required",
        description: "Please choose both start and target dates.",
        variant: "destructive",
      });
      return;
    }

    if (isNaN(targetAmount) || targetAmount <= 0) {
      toast({
        title: "Target amount is invalid",
        description: "Please enter a valid target amount.",
        variant: "destructive",
      });
      return;
    }

    const start = new Date(form.startDate);
    const target = new Date(form.targetDate);
    if (target <= start) {
      toast({
        title: "Check your dates",
        description: "The target date should be after the start date.",
        variant: "destructive",
      });
      return;
    }

    if (dialogMode === "edit" && editingPlanId) {
      updateSavingsGoal(editingPlanId, {
        name: form.name.trim(),
        category: form.category,
        targetAmount,
        currentAmount,
        startDate: form.startDate,
        targetDate: form.targetDate,
        expectedAnnualReturn,
        notes: form.notes.trim(),
      });

      toast({
        title: "Savings plan updated",
        description: "Your goal has been updated successfully.",
      });
    } else {
      saveSavingsGoal({
        name: form.name.trim(),
        category: form.category,
        targetAmount,
        currentAmount,
        startDate: form.startDate,
        targetDate: form.targetDate,
        expectedAnnualReturn,
        notes: form.notes.trim(),
      });

      toast({
        title: "Savings plan added",
        description: "Your goal is now ready to track.",
      });
    }

    setForm({
      name: "",
      category: "PPF",
      targetAmount: "",
      currentAmount: "0",
      startDate: new Date().toISOString().split("T")[0],
      targetDate: "",
      expectedAnnualReturn: "8",
      notes: "",
    });
    setEditingPlanId(null);
    setDialogMode("create");
    setIsDialogOpen(false);
    refreshPlans();
  };

  const handleCurrentAmountUpdate = (id: string) => {
    const parsed = parseFloat(editValues[id] ?? "0");
    if (isNaN(parsed) || parsed < 0) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid saved amount.",
        variant: "destructive",
      });
      return;
    }

    updateSavingsGoal(id, { currentAmount: parsed });
    refreshPlans();
    toast({
      title: "Progress updated",
      description: "Your current saved amount has been updated.",
    });
  };

  const handleDelete = (id: string) => {
    deleteSavingsGoal(id);
    refreshPlans();
  };

  const handleEditPlan = (plan: SavingsGoal) => {
    setEditingPlanId(plan.id);
    setDialogMode("edit");
    setForm({
      name: plan.name,
      category: plan.category,
      targetAmount: plan.targetAmount.toString(),
      currentAmount: plan.currentAmount.toString(),
      startDate: plan.startDate,
      targetDate: plan.targetDate,
      expectedAnnualReturn: plan.expectedAnnualReturn.toString(),
      notes: plan.notes,
    });
    setIsDialogOpen(true);
  };

  return (
    <div className="p-3 pb-24 space-y-4 animate-fade-in">
      <div className="rounded-2xl border border-primary/10 bg-gradient-to-br from-primary/10 via-background to-amber-100/40 p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-primary">
              <PiggyBank className="h-4 w-4" />
              <span className="text-sm font-semibold">Savings goals</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Plan for PPF, EPF, SIPs, education, marriage, retirement and more.
            </p>
          </div>
          <div className="rounded-full bg-background/70 p-2">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/80 p-3 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold">Your saved plans</h2>
          <p className="text-sm text-muted-foreground">
            Track long-term goals and keep your monthly contribution on
            schedule.
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant={dialogMode === "edit" ? "secondary" : "primary"}
              onClick={() => {
                setDialogMode("create");
                setEditingPlanId(null);
                setForm({
                  name: "",
                  category: "PPF",
                  targetAmount: "",
                  currentAmount: "0",
                  startDate: new Date().toISOString().split("T")[0],
                  targetDate: "",
                  expectedAnnualReturn: "8",
                  notes: "",
                });
              }}
            >
              <Plus className="mr-2 h-4 w-4" /> Create plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl w-[calc(100%-1rem)] sm:w-full">
            <DialogHeader>
              <DialogTitle>
                {dialogMode === "edit"
                  ? "Edit savings plan"
                  : "Create a new plan"}
              </DialogTitle>
              <DialogDescription>
                {dialogMode === "edit"
                  ? "Update your goal details and keep your savings on track."
                  : "Add a future goal and calculate a realistic monthly target."}
              </DialogDescription>
            </DialogHeader>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium">Goal name</label>
                  <Input
                    value={form.name}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                    placeholder="Example: Child's Education"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Goal type</label>
                  <Select
                    value={form.category}
                    onValueChange={(value) =>
                      setForm((current) => ({ ...current, category: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select goal type" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORY_OPTIONS.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Target amount</label>
                  <Input
                    type="number"
                    min="0"
                    step="100"
                    value={form.targetAmount}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        targetAmount: event.target.value,
                      }))
                    }
                    placeholder="500000"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">
                    Amount saved today
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="100"
                    value={form.currentAmount}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        currentAmount: event.target.value,
                      }))
                    }
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Start date</label>
                  <Input
                    type="date"
                    value={form.startDate}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        startDate: event.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">
                    Target closing date
                  </label>
                  <Input
                    type="date"
                    value={form.targetDate}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        targetDate: event.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">
                    Expected annual return (%)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="0.1"
                    value={form.expectedAnnualReturn}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        expectedAnnualReturn: event.target.value,
                      }))
                    }
                    placeholder="8"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-sm font-medium">Notes</label>
                  <Input
                    value={form.notes}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        notes: event.target.value,
                      }))
                    }
                    placeholder="Optional reminder or milestone"
                  />
                </div>
              </div>

              {preview && (
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">
                      Suggested monthly contribution
                    </span>
                    <span className="text-lg font-bold text-primary">
                      {formatCurrency(preview.requiredMonthlyContribution)}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Over {preview.monthsRemaining} months at{" "}
                    {form.expectedAnnualReturn || 0}% annual return.
                  </div>
                </div>
              )}

              <Button type="submit" className="w-full">
                <Plus className="mr-2 h-4 w-4" />
                {dialogMode === "edit" ? "Save changes" : "Add savings plan"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Your plans</h2>
          <div className="text-sm text-muted-foreground">
            {plans.length} active
          </div>
        </div>

        {plans.length === 0 ? (
          <Card className="rounded-2xl border border-dashed border-border/70 bg-background/70 p-6 text-center shadow-sm">
            <p className="font-medium">No savings plans yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Add your first plan to start tracking long-term goals.
            </p>
          </Card>
        ) : (
          plans.map((plan) => {
            const metrics = calculateSavingsGoalMetrics(plan);
            const currentValue =
              editValues[plan.id] ?? plan.currentAmount.toString();

            return (
              <Card
                key={plan.id}
                className="rounded-[1.5rem] border border-white/15 bg-background/65 backdrop-blur-xl p-3 space-y-2 shadow-lg shadow-slate-900/5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{plan.name}</h3>
                      <span className="rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">
                        {plan.category}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {plan.notes || "Keep building momentum every month."}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditPlan(plan)}
                      className="h-8 w-8 p-0 text-primary hover:text-primary/80"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(plan.id)}
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-[11px] sm:text-sm">
                  <div className="flex min-w-0 flex-col rounded-lg bg-background/70 px-2 py-1.5 text-center">
                    <div className="text-[10px] uppercase tracking-wide text-muted-foreground/80">
                      Target
                    </div>
                    <div className="mt-0.5 truncate font-semibold">
                      {formatCurrency(plan.targetAmount)}
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-col rounded-lg bg-background/70 px-2 py-1.5 text-center">
                    <div className="text-[10px] uppercase tracking-wide text-muted-foreground/80">
                      Saved
                    </div>
                    <div className="mt-0.5 truncate font-semibold">
                      {formatCurrency(plan.currentAmount)}
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-col rounded-lg bg-background/70 px-2 py-1.5 text-center">
                    <div className="text-[10px] uppercase tracking-wide text-muted-foreground/80">
                      Monthly
                    </div>
                    <div className="mt-0.5 truncate font-semibold text-primary">
                      {formatCurrency(metrics.requiredMonthlyContribution)}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 rounded-xl bg-background/70 p-2.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">
                      {metrics.progressPercentage.toFixed(0)}%
                    </span>
                  </div>
                  <Progress value={metrics.progressPercentage} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-background/70 p-2.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4" />
                    <span>
                      {new Date(plan.startDate).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      to{" "}
                      {new Date(plan.targetDate).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    <span>{metrics.monthsRemaining} months left</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 rounded-xl bg-background/70 p-2.5">
                  <Input
                    type="number"
                    min="0"
                    step="100"
                    value={currentValue}
                    onChange={(event) =>
                      setEditValues((existing) => ({
                        ...existing,
                        [plan.id]: event.target.value,
                      }))
                    }
                    className="h-9 max-w-[140px]"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9"
                    onClick={() => handleCurrentAmountUpdate(plan.id)}
                  >
                    Update saved amount
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

export default SavingsPlans;
