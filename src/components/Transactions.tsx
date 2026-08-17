import { Card } from "@/components/ui/card";
import {
  getTransactionsByMonth,
  deleteTransaction,
  saveTransaction,
  updateTransaction,
  getExpenseCategories,
  getIncomeCategories,
  getAccounts,
  type Transaction,
  type Account,
} from "@/lib/storage";
import {
  parseSmsExpenses as parseSmsExpenseMessages,
  type ParsedSmsExpense,
} from "@/lib/smsParser";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Trash2,
  Eye,
  EyeOff,
  Edit,
  MessageSquareText,
  Save,
} from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface TransactionsProps {
  transactions: Transaction[];
  selectedMonth: string;
  onTransactionDeleted: () => void;
}

const Transactions = ({
  transactions,
  selectedMonth,
  onTransactionDeleted,
}: TransactionsProps) => {
  const [showAmounts, setShowAmounts] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("__all__");
  const [accountFilter, setAccountFilter] = useState("__all__");
  const [smsDialogOpen, setSmsDialogOpen] = useState(false);
  const [smsText, setSmsText] = useState("");
  const [detectedExpenses, setDetectedExpenses] = useState<ParsedSmsExpense[]>(
    [],
  );
  const [checkedExpenseIds, setCheckedExpenseIds] = useState<string[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(
    null,
  );
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);

  // Edit form state
  const [editType, setEditType] = useState<"income" | "expense">("expense");
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editAccountId, setEditAccountId] = useState("");

  useEffect(() => {
    setAccounts(getAccounts());
  }, []);

  const monthTransactions = useMemo(() => {
    return getTransactionsByMonth(selectedMonth).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }, [transactions, selectedMonth]);

  const filterCategories = useMemo(
    () =>
      Array.from(
        new Set(monthTransactions.map((transaction) => transaction.category)),
      ).sort(),
    [monthTransactions],
  );

  const filteredTransactions = useMemo(
    () =>
      monthTransactions.filter((transaction) => {
        const categoryMatches =
          categoryFilter === "__all__" ||
          transaction.category === categoryFilter;
        const accountMatches =
          accountFilter === "__all__" || transaction.accountId === accountFilter;

        return categoryMatches && accountMatches;
      }),
    [monthTransactions, categoryFilter, accountFilter],
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleDeleteClick = (id: string) => {
    setTransactionToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (transactionToDelete) {
      deleteTransaction(transactionToDelete);
      toast.success("Transaction deleted successfully");
      onTransactionDeleted();
      setDeleteDialogOpen(false);
      setTransactionToDelete(null);
    }
  };

  const parseSmsExpenses = () => {
    const detected = parseSmsExpenseMessages({
      smsText,
      selectedMonth,
      transactions,
      accounts,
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
        });
      });

      toast.success(`${selectedExpenses.length} expense(s) imported`);
      setSmsDialogOpen(false);
      setSmsText("");
      setDetectedExpenses([]);
      setCheckedExpenseIds([]);
      onTransactionDeleted();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to import expenses",
      );
    }
  };

  const handleEditClick = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setEditType(transaction.type);
    setEditAmount(transaction.amount.toString());
    setEditCategory(transaction.category);
    setEditDescription(transaction.description);
    setEditDate(transaction.date);
    setEditAccountId(transaction.accountId);
    setEditDialogOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!editAmount || !editCategory || !editDescription || !editAccountId) {
      toast.error("Please fill in all required fields");
      return;
    }

    const numAmount = parseFloat(editAmount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error("Please enter a valid amount greater than 0");
      return;
    }

    if (editingTransaction) {
      try {
        updateTransaction(editingTransaction.id, {
          type: editType,
          amount: numAmount,
          category: editCategory,
          description: editDescription,
          date: editDate,
          accountId: editAccountId,
        });

        toast.success("Transaction updated successfully");
        onTransactionDeleted(); // Refresh transactions
        setEditDialogOpen(false);
        setEditingTransaction(null);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to update transaction",
        );
      }
    }
  };

  const categories =
    editType === "income" ? getIncomeCategories() : getExpenseCategories();

  const totalIncome = filteredTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = filteredTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="p-4 pb-20 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">All Transactions</h1>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAmounts(!showAmounts)}
            className="p-2"
          >
            {showAmounts ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3 text-center gradient-subtle border-0 shadow-card">
          <div className="text-xs text-muted-foreground mb-1">Total</div>
          <div className="text-lg font-bold">{filteredTransactions.length}</div>
        </Card>
        <Card className="p-3 text-center gradient-income text-white border-0 shadow-card">
          <div className="text-xs mb-1">Income</div>
          <div className="text-sm font-bold">
            {showAmounts ? formatCurrency(totalIncome) : "••••"}
          </div>
        </Card>
        <Card className="p-3 text-center gradient-expense text-white border-0 shadow-card">
          <div className="text-xs mb-1">Expenses</div>
          <div className="text-sm font-bold">
            {showAmounts ? formatCurrency(totalExpenses) : "••••"}
          </div>
        </Card>
      </div>

      <Card className="rounded-2xl border-0 bg-card p-3 shadow-card">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">All Categories</SelectItem>
                {filterCategories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Account</Label>
            <Select value={accountFilter} onValueChange={setAccountFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All accounts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">All Accounts</SelectItem>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Transactions List */}
      {filteredTransactions.length === 0 ? (
        <Card className="p-8 text-center gradient-subtle border-0 shadow-card">
          <p className="text-muted-foreground text-lg mb-2">
            No transactions found
          </p>
          <p className="text-sm text-muted-foreground">
            Try changing the category or account filter.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredTransactions.map((transaction) => (
            <Card
              key={transaction.id}
              className="p-4 shadow-card card-hover border-0 gradient-subtle animate-slide-up"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1">
                  <div
                    className={`p-2 rounded-full ${
                      transaction.type === "income"
                        ? "bg-success/10 text-success"
                        : "bg-destructive/10 text-destructive"
                    }`}
                  >
                    {transaction.type === "income" ? (
                      <ArrowUpCircle className="h-4 w-4" />
                    ) : (
                      <ArrowDownCircle className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div
                      className="font-medium truncate max-w-[160px] sm:max-w-[200px] md:max-w-[250px]"
                      title={transaction.description}
                    >
                      {transaction.description}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {transaction.category} • {formatDate(transaction.date)}
                    </div>
                    {transaction.accountId && (
                      <div className="text-xs text-muted-foreground mt-1">
                        Account: &nbsp;{" "}
                        <b>
                          {
                            accounts.find((t) => t.id === transaction.accountId)
                              ?.name
                          }
                        </b>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div
                    className={`font-semibold ${
                      transaction.type === "income"
                        ? "text-success"
                        : "text-destructive"
                    }`}
                  >
                    {showAmounts
                      ? `${
                          transaction.type === "income" ? "+" : "-"
                        }${formatCurrency(transaction.amount)}`
                      : "••••••"}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditClick(transaction)}
                    className="p-2 h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteClick(transaction.id)}
                    className="p-2 h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Transaction</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this transaction? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={smsDialogOpen} onOpenChange={setSmsDialogOpen}>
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
                This browser app cannot read your SMS inbox directly. Paste
                messages here to keep the beta private and review-based.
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
            <Button
              type="button"
              variant="outline"
              onClick={() => setSmsDialogOpen(false)}
            >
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

      {/* Edit Transaction Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Transaction</DialogTitle>
            <DialogDescription>
              Update the transaction details below
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEditSubmit} className="space-y-4">
            {/* Type Selector */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant={editType === "expense" ? "default" : "outline"}
                onClick={() => setEditType("expense")}
                className={
                  editType === "expense"
                    ? "bg-destructive hover:bg-destructive/90"
                    : ""
                }
              >
                <ArrowDownCircle className="h-4 w-4 mr-2" />
                Expense
              </Button>
              <Button
                type="button"
                variant={editType === "income" ? "default" : "outline"}
                onClick={() => setEditType("income")}
                className={
                  editType === "income" ? "bg-success hover:bg-success/90" : ""
                }
              >
                <ArrowUpCircle className="h-4 w-4 mr-2" />
                Income
              </Button>
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label htmlFor="edit-amount">Amount *</Label>
              <div className="relative">
                <Input
                  id="edit-amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="pl-8"
                  required
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  ₹
                </span>
              </div>
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="edit-category">Category *</Label>
              <Select
                value={editCategory}
                onValueChange={setEditCategory}
                required
              >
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

            {/* Account */}
            <div className="space-y-2">
              <Label htmlFor="edit-account">Account *</Label>
              <Select
                value={editAccountId}
                onValueChange={setEditAccountId}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map((account) => (
                    <SelectItem key={account.id} value={account.id}>
                      {account.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description *</Label>
              <Textarea
                id="edit-description"
                placeholder="What was this for?"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                required
              />
            </div>

            {/* Date */}
            <div className="space-y-2">
              <Label htmlFor="edit-date">Date *</Label>
              <Input
                id="edit-date"
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className=" w-full gradient-primary text-white"
              >
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Transactions;
