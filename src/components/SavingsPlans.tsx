import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  getSavingsGoalTypes,
  type SavingsGoal,
} from "@/lib/storage";
import {
  CalendarDays,
  Pencil,
  PiggyBank,
  Plus,
  Sparkles,
  Target,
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

const SavingsPlans = () => {
  const { toast } = useToast();
  const [plans, setPlans] = useState<SavingsGoal[]>([]);
  const [goalTypes, setGoalTypes] = useState(getSavingsGoalTypes());
  const [form, setForm] = useState({
    name: "",
    category: goalTypes[0] ?? "Other",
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
    setGoalTypes(getSavingsGoalTypes());
  }, []);

  const refreshPlans = () => setPlans(getSavingsGoals());

  const resetForm = () => {
    const latestGoalTypes = getSavingsGoalTypes();
    setGoalTypes(latestGoalTypes);
    setForm({
      name: "",
      category: latestGoalTypes[0] ?? "Other",
      targetAmount: "",
      currentAmount: "0",
      startDate: new Date().toISOString().split("T")[0],
      targetDate: "",
      expectedAnnualReturn: "8",
      notes: "",
    });
  };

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

    resetForm();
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
      <div className="rounded-2xl glass-card p-4 shadow-elevated">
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
              className="w-full gradient-primary text-white"
              variant={dialogMode === "edit" ? "secondary" : "primary"}
              onClick={() => {
                setDialogMode("create");
                setEditingPlanId(null);
                resetForm();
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
                      {goalTypes.map((category) => (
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

              <Button
                type="submit"
                className="w-full gradient-primary text-white"
              >
                <Plus className="mr-2 h-4 w-4" />
                {dialogMode === "edit" ? "Save changes" : "Add savings plan"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold sm:text-lg">Your plans</h2>
          <div className="text-xs text-muted-foreground sm:text-sm">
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
            const progress = Math.min(metrics.progressPercentage, 100);

            return (
              <Card
                key={plan.id}
                className="group overflow-hidden rounded-2xl border-0 bg-card p-0 shadow-elevated card-hover sm:rounded-[1.35rem]"
              >
                <div className="relative overflow-hidden bg-[linear-gradient(135deg,hsl(var(--primary))_0%,hsl(var(--primary-light))_58%,hsl(var(--accent))_140%)] p-3 text-primary-foreground sm:p-4">
                  <div className="absolute -right-8 -top-10 h-24 w-24 rounded-full bg-white/10 sm:h-28 sm:w-28" />
                  <div className="absolute bottom-0 right-8 h-12 w-12 rounded-full bg-accent/25 blur-xl sm:h-14 sm:w-14" />
                  <div className="relative flex items-start justify-between gap-2 sm:gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/20 sm:h-9 sm:w-9 sm:rounded-xl">
                          <Target className="h-3.5 w-3.5 text-gold-light sm:h-4 sm:w-4" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-semibold leading-tight sm:text-lg">
                            {plan.name}
                          </h3>
                          <span className="mt-0.5 inline-flex rounded-full bg-white/14 px-2 py-0.5 text-[10px] font-medium text-primary-foreground/90 ring-1 ring-white/20 sm:mt-1 sm:px-2.5 sm:py-1 sm:text-[11px]">
                            {plan.category}
                          </span>
                        </div>
                      </div>
                      <p className="mt-2 line-clamp-1 text-[11px] text-primary-foreground/78 sm:mt-3 sm:line-clamp-2 sm:text-xs">
                        {plan.notes || "Keep building momentum every month."}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditPlan(plan)}
                        className="h-7 w-7 rounded-full bg-white/12 p-0 text-primary-foreground hover:bg-white/20 hover:text-primary-foreground sm:h-8 sm:w-8"
                      >
                        <Pencil className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(plan.id)}
                        className="h-7 w-7 rounded-full bg-white/12 p-0 text-primary-foreground hover:bg-destructive/80 hover:text-destructive-foreground sm:h-8 sm:w-8"
                      >
                        <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 p-2.5 sm:space-y-3 sm:p-3">
                  <div className="grid grid-cols-3 gap-1.5 text-[10px] sm:gap-2 sm:text-sm">
                    <div className="min-w-0 rounded-lg border border-border/50 bg-gradient-to-b from-background to-secondary/70 px-1.5 py-2 text-center shadow-card sm:rounded-xl sm:px-2 sm:py-2.5">
                      <div className="text-[9px] font-semibold uppercase text-muted-foreground/80 sm:text-[10px]">
                        Target
                      </div>
                      <div className="mt-0.5 truncate font-semibold sm:mt-1">
                        {formatCurrency(plan.targetAmount)}
                      </div>
                    </div>
                    <div className="min-w-0 rounded-lg border border-success/15 bg-success/8 px-1.5 py-2 text-center shadow-card sm:rounded-xl sm:px-2 sm:py-2.5">
                      <div className="text-[9px] font-semibold uppercase text-muted-foreground/80 sm:text-[10px]">
                        Saved
                      </div>
                      <div className="mt-0.5 truncate font-semibold text-primary sm:mt-1">
                        {formatCurrency(plan.currentAmount)}
                      </div>
                    </div>
                    <div className="min-w-0 rounded-lg border border-accent/25 bg-accent/10 px-1.5 py-2 text-center shadow-card sm:rounded-xl sm:px-2 sm:py-2.5">
                      <div className="text-[9px] font-semibold uppercase text-muted-foreground/80 sm:text-[10px]">
                        Monthly
                      </div>
                      <div className="mt-0.5 truncate font-semibold text-primary sm:mt-1">
                        {formatCurrency(metrics.requiredMonthlyContribution)}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 rounded-xl border border-border/45 bg-background/80 p-2.5 shadow-card sm:space-y-2 sm:rounded-2xl sm:p-3">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-medium text-muted-foreground">
                        Progress
                      </span>
                      <span className="font-semibold text-primary">
                        {progress.toFixed(0)}%
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-secondary sm:h-3">
                      <div
                        className="h-full rounded-full bg-[linear-gradient(90deg,hsl(var(--accent))_0%,hsl(var(--primary-light))_100%)] shadow-[0_0_16px_hsl(var(--accent)/0.35)] transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid gap-1.5 rounded-xl border border-border/45 bg-background/75 p-2.5 text-[11px] text-muted-foreground sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-2 sm:rounded-2xl sm:p-3 sm:text-xs">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="h-3.5 w-3.5 text-primary sm:h-4 sm:w-4" />
                      <span className="truncate">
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
                    <div className="flex items-center gap-2 font-medium text-primary">
                      <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      <span>{metrics.monthsRemaining} months left</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-primary/10 bg-primary/5 p-2 sm:rounded-2xl sm:p-2.5">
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
                      className="h-8 min-w-0 bg-background/95 text-sm sm:h-9 sm:max-w-[140px]"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 border-primary/25 bg-background/90 px-3 text-xs text-primary hover:bg-primary hover:text-primary-foreground sm:h-9"
                      onClick={() => handleCurrentAmountUpdate(plan.id)}
                    >
                      Update
                    </Button>
                  </div>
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
