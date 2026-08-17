import { Home, PieChart, Settings, Wallet, PiggyBank } from "lucide-react";
import { cn } from "@/lib/utils";

interface BottomNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const BottomNavigation = ({
  activeTab,
  onTabChange,
}: BottomNavigationProps) => {
  const tabs = [
    { id: "dashboard", icon: Home, label: "Home" },
    { id: "accounts", icon: Wallet, label: "Accounts" },
    { id: "savings", icon: PiggyBank, label: "Savings" },
    { id: "stats", icon: PieChart, label: "Stats" },
    { id: "settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-glass backdrop-blur-sm border-t border-border mobile-safe shadow-elevated">
      <div className="flex items-center gap-1 h-14 px-2 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex flex-col items-center justify-center rounded-lg transition-all",
                "flex-1 min-w-[56px] h-12 px-1",
                "active:scale-95",
                isActive
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground active:bg-muted/50",
              )}
            >
              <Icon
                size={20}
                className={cn("mb-0.5", isActive && "stroke-[2.5]")}
              />
              <span className="text-[10px] font-medium leading-tight">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNavigation;
