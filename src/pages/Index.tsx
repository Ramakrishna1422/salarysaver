import { useState, useEffect } from "react";
import BottomNavigation from "@/components/BottomNavigation";
import Dashboard from "@/components/Dashboard";
import AddTransaction from "@/components/AddTransaction";
import TransactionStats from "@/components/TransactionStats";
import Settings from "@/components/Settings";
import MonthSelector from "@/components/MonthSelector";
import AccountOverview from "@/components/AccountOverview";
import Transactions from "@/components/Transactions";
import {
  getTransactions,
  getAvailableMonths,
  type Transaction,
} from "@/lib/storage";

const Index = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(() =>
    new Date().toISOString().substring(0, 7)
  );
  const [availableMonths, setAvailableMonths] = useState<string[]>([]);

  // Load transactions on mount and when data changes
  useEffect(() => {
    setTransactions(getTransactions());
    setAvailableMonths(getAvailableMonths());
  }, []);

  const refreshTransactions = () => {
    setTransactions(getTransactions());
    setAvailableMonths(getAvailableMonths());
  };

  const handleDataCleared = () => {
    setTransactions([]);
    setActiveTab("dashboard");
  };

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <Dashboard
            transactions={transactions}
            selectedMonth={selectedMonth}
            onNavigate={setActiveTab}
          />
        );
      case "add":
        return <AddTransaction onTransactionAdded={refreshTransactions} />;
      case "transactions":
        return (
          <Transactions
            transactions={transactions}
            selectedMonth={selectedMonth}
            onTransactionDeleted={refreshTransactions}
          />
        );
      case "add_income":
        return (
          <AddTransaction
            defaultType="income"
            onTransactionAdded={refreshTransactions}
          />
        );
      case "add_expense":
        return (
          <AddTransaction
            defaultType="expense"
            onTransactionAdded={refreshTransactions}
          />
        );
      case "accounts":
        return <AccountOverview />;
      case "stats":
        return (
          <TransactionStats
            transactions={transactions}
            selectedMonth={selectedMonth}
          />
        );
      case "settings":
        return <Settings onDataCleared={handleDataCleared} />;
      default:
        return (
          <Dashboard
            transactions={transactions}
            selectedMonth={selectedMonth}
            onNavigate={setActiveTab}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="relative">
        {(activeTab === "dashboard" ||
          activeTab === "stats" ||
          activeTab === "transactions") && (
          <div className="p-4 pt-6">
            <MonthSelector
              selectedMonth={selectedMonth}
              onMonthChange={setSelectedMonth}
              availableMonths={availableMonths}
            />
          </div>
        )}
        {renderContent()}
      </main>
      <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
};

export default Index;
