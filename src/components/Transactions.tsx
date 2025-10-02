import { Card } from "@/components/ui/card";
import {
  getTransactionsByMonth,
  deleteTransaction,
  updateTransaction,
  getExpenseCategories,
  getIncomeCategories,
  getAccounts,
  type Transaction,
  type Account,
} from "@/lib/storage";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Trash2,
  Eye,
  EyeOff,
  Edit,
  Save,
} from "lucide-react";
import { useMemo, useState, useEffect } from "react";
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
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(
    null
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

  const monthTransactions = useMemo(
    () =>
      getTransactionsByMonth(selectedMonth).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [transactions, selectedMonth]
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
        toast.error("Failed to update transaction");
      }
    }
  };

  const categories =
    editType === "income" ? getIncomeCategories() : getExpenseCategories();

  const totalIncome = monthTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = monthTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="p-4 pb-20 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">All Transactions</h1>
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

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3 text-center gradient-subtle border-0 shadow-card">
          <div className="text-xs text-muted-foreground mb-1">Total</div>
          <div className="text-lg font-bold">{monthTransactions.length}</div>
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

      {/* Transactions List */}
      {monthTransactions.length === 0 ? (
        <Card className="p-8 text-center gradient-subtle border-0 shadow-card">
          <p className="text-muted-foreground text-lg mb-2">
            No transactions for this month
          </p>
          <p className="text-sm text-muted-foreground">
            Tap the + button to add a transaction
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {monthTransactions.map((transaction, index) => (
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
              <Button type="submit" className="bg-primary">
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
