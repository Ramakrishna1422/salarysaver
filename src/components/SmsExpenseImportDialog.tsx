import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  getSavingsGoals,
  saveTransaction,
  type Account,
  type Transaction,
} from "@/lib/storage";
import {
  parseSmsExpenses as parseSmsExpenseMessages,
  type ParsedSmsExpense,
} from "@/lib/smsParser";
import { toast } from "sonner";

interface SmsExpenseImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedMonth: string;
  transactions: Transaction[];
  accounts: Account[];
  onImported: () => void;
}

const SmsExpenseImportDialog = ({
  open,
  onOpenChange,
  selectedMonth,
  transactions,
  accounts,
  onImported,
}: SmsExpenseImportDialogProps) => {
  const [smsText, setSmsText] = useState("");
  const [detectedExpenses, setDetectedExpenses] = useState<ParsedSmsExpense[]>(
    [],
  );
  const [checkedExpenseIds, setCheckedExpenseIds] = useState<string[]>([]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const parseSmsExpenses = () => {
    const detected = parseSmsExpenseMessages({
      smsText,
      selectedMonth,
      transactions,
      accounts,
      savingsGoals: getSavingsGoals(),
    });

    setDetectedExpenses(detected);
    setCheckedExpenseIds(detected.map((item) => item.id));

    if (detected.length === 0) {
      toast.info(
        "No matching expenses found. Check the selected month and account last 4 digits.",
      );
    }
  };

  const clearSmsText = () => {
    setSmsText("");
    setDetectedExpenses([]);
    setCheckedExpenseIds([]);
  };

  const handleImportDetectedExpenses = () => {
    const selectedExpenses = detectedExpenses.filter((expense) =>
      checkedExpenseIds.includes(expense.id),
    );

    try {
      selectedExpenses.forEach((expense) => {
        saveTransaction({
          type: "expense",
          amount: expense.amount,
          category: expense.category,
          description: expense.description,
          date: expense.date,
          accountId: expense.accountId,
          savingsGoalId: expense.savingsGoalId,
        });
      });

      toast.success(`${selectedExpenses.length} expense(s) imported`);
      onOpenChange(false);
      setSmsText("");
      setDetectedExpenses([]);
      setCheckedExpenseIds([]);
      onImported();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to import expenses",
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>SMS Expense Import Beta</DialogTitle>
          <DialogDescription>
            Paste bank messages for {selectedMonth}. Matching debit messages
            with account last 4 digits will appear for review.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label>Bank messages</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearSmsText}
                disabled={!smsText && detectedExpenses.length === 0}
                className="h-8 px-2 text-xs"
              >
                Clear
              </Button>
            </div>
            <Textarea
              value={smsText}
              onChange={(event) => setSmsText(event.target.value)}
              placeholder="Paste debit SMS messages here..."
              className="min-h-[150px]"
            />
            <p className="text-xs text-muted-foreground">
              Browser apps cannot read your SMS inbox directly. Paste messages
              here and review before importing.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={parseSmsExpenses}
            disabled={!smsText.trim()}
            className="w-full"
          >
            Detect Expenses
          </Button>

          {detectedExpenses.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label>Detected expenses</Label>
                <span className="text-xs text-muted-foreground">
                  {checkedExpenseIds.length} selected
                </span>
              </div>
              <div className="max-h-[280px] space-y-2 overflow-y-auto pr-1">
                {detectedExpenses.map((expense) => (
                  <div
                    key={expense.id}
                    className="rounded-xl border border-border/70 bg-background/70 p-3"
                  >
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={checkedExpenseIds.includes(expense.id)}
                        onCheckedChange={(checked) => {
                          setCheckedExpenseIds((current) =>
                            checked
                              ? [...current, expense.id]
                              : current.filter((id) => id !== expense.id),
                          );
                        }}
                        className="mt-1"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold">
                              {expense.description}
                            </div>
                            <div className="mt-1 text-xs text-muted-foreground">
                              {expense.category} - {expense.accountName} -{" "}
                              {formatDate(expense.date)}
                            </div>
                            {expense.savingsGoalName && (
                              <div className="mt-1 text-xs font-medium text-primary">
                                Saving plan: {expense.savingsGoalName}
                              </div>
                            )}
                          </div>
                          <div className="shrink-0 text-sm font-semibold text-destructive">
                            -{formatCurrency(expense.amount)}
                          </div>
                        </div>
                        <div className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                          {expense.rawMessage}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleImportDetectedExpenses}
            disabled={checkedExpenseIds.length === 0}
            className="gradient-primary text-white"
          >
            Import Checked
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SmsExpenseImportDialog;
