import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getUserProfile,
  saveUserProfile,
  getTransactions,
  saveTransaction,
  getAccounts,
  saveAccounts,
  getExpenseCategories,
  getIncomeCategories,
  saveExpenseCategories,
  saveIncomeCategories,
  getSavingsGoals,
  saveSavingsGoals,
  type Transaction,
} from "@/lib/storage";
import {
  Download,
  Trash2,
  Upload,
  ShieldCheck,
  Sparkles,
  Wallet,
  Tag,
  DollarSign,
  ArrowUpRight,
} from "lucide-react";
import CategoryBudgets from "@/components/CategoryBudgets";
import CategoryManager from "@/components/CategoryManager";
import AccountManager from "@/components/AccountManager";
import { toast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface SettingsProps {
  onDataCleared: () => void;
}

const Settings = ({ onDataCleared }: SettingsProps) => {
  const [profile, setProfile] = useState(getUserProfile());

  const handleExportData = () => {
    const transactions = getTransactions();
    const accounts = getAccounts();
    const expenseCategories = getExpenseCategories();
    const incomeCategories = getIncomeCategories();
    const savingsGoals = getSavingsGoals();
    const data = {
      profile,
      transactions,
      accounts,
      savingsGoals,
      expenseCategories,
      incomeCategories,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `expense-tracker-backup-${
      new Date().toISOString().split("T")[0]
    }.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Data Exported",
      description: "Your data has been downloaded as a JSON file.",
    });
  };

  const handleImportData = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";

    input.onchange = (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const data = JSON.parse(content);

          // Validate data structure
          if (!data.profile || !Array.isArray(data.transactions)) {
            throw new Error("Invalid file format");
          }

          // Clear existing data
          localStorage.clear();

          // Import profile
          saveUserProfile(data.profile);
          setProfile(data.profile);

          // Import accounts (if available)
          if (data.accounts && Array.isArray(data.accounts)) {
            saveAccounts(data.accounts);
          }

          // Import categories (if available)
          if (data.expenseCategories && Array.isArray(data.expenseCategories)) {
            saveExpenseCategories(data.expenseCategories);
          }
          if (data.incomeCategories && Array.isArray(data.incomeCategories)) {
            saveIncomeCategories(data.incomeCategories);
          }

          // Import savings goals (if available)
          if (data.savingsGoals && Array.isArray(data.savingsGoals)) {
            saveSavingsGoals(data.savingsGoals);
          }

          // Import transactions
          data.transactions.forEach((transaction: Transaction) => {
            // Remove the id to let saveTransaction generate a new one
            const { id, ...transactionData } = transaction;
            saveTransaction(transactionData);
          });

          onDataCleared(); // Refresh the app

          toast({
            title: "Data Imported",
            description: `Successfully imported ${
              data.transactions.length
            } transactions, ${data.accounts?.length || 0} accounts, ${
              data.savingsGoals?.length || 0
            } savings plans, ${data.expenseCategories?.length || 0} expense categories, ${
              data.incomeCategories?.length || 0
            } income categories, and settings.`,
          });
        } catch (error) {
          toast({
            title: "Import Failed",
            description:
              "Invalid file format. Please select a valid backup file.",
            variant: "destructive",
          });
        }
      };

      reader.readAsText(file);
    };

    input.click();
  };

  const handleClearAllData = () => {
    localStorage.clear();
    setProfile({ monthlyBudget: 0, currency: "INR", categoryBudgets: [] });
    onDataCleared();

    toast({
      title: "Data Cleared",
      description: "All your data has been deleted successfully.",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: profile.currency,
    }).format(amount);
  };

  return (
    <div className="p-3 pb-20 space-y-4">
      <div className="rounded-2xl border border-primary/10 bg-gradient-to-br from-primary/10 via-background to-amber-100/40 p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-primary">
              <ShieldCheck className="h-4 w-4" />
              <span className="text-sm font-semibold">Settings</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage your app preferences and data safely
            </p>
          </div>
          <div className="rounded-full bg-background/70 p-2">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
        </div>
      </div>

      <Tabs defaultValue="budgets" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 rounded-2xl bg-background/80 p-1">
          <TabsTrigger value="budgets" className="flex items-center space-x-2">
            <span>📝Budgets</span>
          </TabsTrigger>
          <TabsTrigger value="accounts" className="flex items-center space-x-2">
            <span>🪙Accounts</span>
          </TabsTrigger>
          <TabsTrigger
            value="categories"
            className="flex items-center space-x-2"
          >
            <span>🧮Categories</span>
          </TabsTrigger>

          <TabsTrigger value="general" className="flex items-center space-x-2">
            <span>⚙️General</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Card className="rounded-2xl border border-border/70 bg-background/80 p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-primary">
                    <Sparkles className="h-4 w-4" />
                    <span className="text-sm font-semibold">Loan Blaster</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Close the home faster with smart planning and a simple loan
                    tracker.
                  </p>
                </div>
                <a
                  href="https://loanblaster.in"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full bg-primary/10 p-2 text-primary"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </Card>

            <Card className="rounded-2xl border border-border/70 bg-background/80 p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-primary">
                    <Wallet className="h-4 w-4" />
                    <span className="text-sm font-semibold">Bill Blaster</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Stay ahead of monthly bills with reminders and bill
                    tracking.
                  </p>
                </div>
                <a
                  href="https://billblaster.netlify.app/"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full bg-primary/10 p-2 text-primary"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </Card>
          </div>

          {/* Data Management */}
          <Card className="rounded-2xl border border-border/70 bg-background/80 p-4 shadow-sm">
            <div className="flex items-center mb-4">
              <div className="rounded-full bg-primary/10 p-2 text-primary">
                <Download className="h-4 w-4" />
              </div>
              <h2 className="ml-2 text-lg font-semibold">Data Management</h2>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">Export Your Data</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Download all your transactions and settings as a backup file.
                </p>
                <Button
                  onClick={handleExportData}
                  variant="outline"
                  className="w-full"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Data
                </Button>
              </div>

              <div>
                <h3 className="font-medium mb-2">Import Your Data</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Restore your transactions and settings from a backup file.
                </p>
                <Button
                  onClick={handleImportData}
                  variant="outline"
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Import Data
                </Button>
              </div>

              <div>
                <h3 className="font-medium mb-2 text-destructive">
                  Danger Zone
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  This will permanently delete all your data including
                  transactions and settings.
                </p>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Clear All Data
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Are you absolutely sure?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently
                        delete all your transactions, settings, and other data
                        from this device.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleClearAllData}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Yes, delete everything
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </Card>

          {/* App Info */}
          <Card className="rounded-2xl border border-border/70 bg-background/80 p-4 text-center shadow-sm">
            <h3 className="font-semibold mb-2">Salary Saver</h3>
            <p className="text-sm text-muted-foreground">
              A simple and beautiful way to track your 💰.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              All data is stored locally on your device.
              <br />
              Like the Product? feedback at{" "}
              <a
                href="mailto:ramakrishna.kolapati@gmail.com"
                className="underline hover:text-primary"
              >
                📧{" "}
              </a>
            </p>
          </Card>
        </TabsContent>

        <TabsContent value="accounts" className="space-y-4">
          <AccountManager />
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <CategoryManager
            onCategoriesUpdated={() => setProfile(getUserProfile())}
          />
        </TabsContent>

        <TabsContent value="budgets" className="space-y-4">
          <CategoryBudgets
            onBudgetsUpdated={() => setProfile(getUserProfile())}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Settings;
