import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MonthSelectorProps {
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  availableMonths: string[];
}

const MonthSelector = ({
  selectedMonth,
  onMonthChange,
  availableMonths,
}: MonthSelectorProps) => {
  const formatMonthDisplay = (monthString: string) => {
    const date = new Date(monthString + "-01");
    return date.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  };

  const getCurrentMonthIndex = () => {
    return availableMonths.indexOf(selectedMonth);
  };

  const goToPreviousMonth = () => {
    const currentIndex = getCurrentMonthIndex();
    if (currentIndex > 0) {
      onMonthChange(availableMonths[currentIndex - 1]);
    }
  };

  const goToNextMonth = () => {
    const currentIndex = getCurrentMonthIndex();
    if (currentIndex < availableMonths.length - 1) {
      onMonthChange(availableMonths[currentIndex + 1]);
    }
  };

  const canGoPrevious = getCurrentMonthIndex() > 0;
  const canGoNext = getCurrentMonthIndex() < availableMonths.length - 1;

  return (
    <div className="mb-4 rounded-2xl border border-primary/10 bg-gradient-to-br from-primary/10 via-background to-amber-100/40 p-2.5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={goToPreviousMonth}
          disabled={!canGoPrevious}
          className="h-9 w-9 rounded-full border-border/70 bg-background/70 p-0"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <div className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-full border border-border/70 bg-background/70 px-2 py-1.5">
          <Calendar className="h-4 w-4 text-primary" />
          <Select value={selectedMonth} onValueChange={onMonthChange}>
            <SelectTrigger className="h-auto w-auto min-w-0 border-0 bg-transparent p-0 text-sm font-semibold shadow-none focus:ring-0">
              <SelectValue placeholder={formatMonthDisplay(selectedMonth)} />
            </SelectTrigger>
            <SelectContent>
              {availableMonths.map((month) => (
                <SelectItem key={month} value={month}>
                  {formatMonthDisplay(month)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={goToNextMonth}
          disabled={!canGoNext}
          className="h-9 w-9 rounded-full border-border/70 bg-background/70 p-0"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default MonthSelector;
