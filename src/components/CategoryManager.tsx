import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getExpenseCategories,
  getIncomeCategories,
  addExpenseCategory,
  addIncomeCategory,
  deleteExpenseCategory,
  deleteIncomeCategory,
} from "@/lib/storage";
import { Plus, X, Tag } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface CategoryManagerProps {
  onCategoriesUpdated: () => void;
}

const CategoryManager = ({ onCategoriesUpdated }: CategoryManagerProps) => {
  const [expenseCategories, setExpenseCategories] = useState(
    getExpenseCategories()
  );
  const [incomeCategories, setIncomeCategories] = useState(
    getIncomeCategories()
  );
  const [newExpenseCategory, setNewExpenseCategory] = useState("");
  const [newIncomeCategory, setNewIncomeCategory] = useState("");

  const handleAddExpenseCategory = () => {
    if (!newExpenseCategory.trim()) return;

    if (expenseCategories.includes(newExpenseCategory.trim())) {
      toast({
        title: "Category Exists",
        description: "This expense category already exists.",
        variant: "destructive",
      });
      return;
    }

    addExpenseCategory(newExpenseCategory.trim());
    const updatedCategories = getExpenseCategories();
    setExpenseCategories(updatedCategories);
    setNewExpenseCategory("");
    onCategoriesUpdated();

    toast({
      title: "Category Added",
      description: "New expense category has been added successfully.",
    });
  };

  const handleAddIncomeCategory = () => {
    if (!newIncomeCategory.trim()) return;

    if (incomeCategories.includes(newIncomeCategory.trim())) {
      toast({
        title: "Category Exists",
        description: "This income category already exists.",
        variant: "destructive",
      });
      return;
    }

    addIncomeCategory(newIncomeCategory.trim());
    const updatedCategories = getIncomeCategories();
    setIncomeCategories(updatedCategories);
    setNewIncomeCategory("");
    onCategoriesUpdated();

    toast({
      title: "Category Added",
      description: "New income category has been added successfully.",
    });
  };

  const handleDeleteExpenseCategory = (category: string) => {
    if (category === "Other") {
      toast({
        title: "Cannot Delete",
        description: "The 'Other' category cannot be deleted.",
        variant: "destructive",
      });
      return;
    }

    deleteExpenseCategory(category);
    const updatedCategories = getExpenseCategories();
    setExpenseCategories(updatedCategories);
    onCategoriesUpdated();

    toast({
      title: "Category Deleted",
      description: "Expense category has been deleted successfully.",
    });
  };

  const handleDeleteIncomeCategory = (category: string) => {
    if (category === "Other") {
      toast({
        title: "Cannot Delete",
        description: "The 'Other' category cannot be deleted.",
        variant: "destructive",
      });
      return;
    }

    deleteIncomeCategory(category);
    const updatedCategories = getIncomeCategories();
    setIncomeCategories(updatedCategories);
    onCategoriesUpdated();

    toast({
      title: "Category Deleted",
      description: "Income category has been deleted successfully.",
    });
  };

  return (
    <Card className="p-6 shadow-card">
      <div className="flex items-center mb-4">
        <Tag className="h-5 w-5 mr-2 text-primary" />
        <h2 className="text-lg font-semibold">Manage Categories</h2>
      </div>

      <Tabs defaultValue="expenses" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="income">Income</TabsTrigger>
        </TabsList>

        <TabsContent value="expenses" className="space-y-4">
          <div className="space-y-3">
            <Label>Add New Expense Category</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Enter category name"
                value={newExpenseCategory}
                onChange={(e) => setNewExpenseCategory(e.target.value)}
                onKeyPress={(e) =>
                  e.key === "Enter" && handleAddExpenseCategory()
                }
                className="flex-1"
              />
              <Button
                onClick={handleAddExpenseCategory}
                disabled={!newExpenseCategory.trim()}
                size="sm"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Current Categories</Label>
            <div className="flex flex-wrap gap-2">
              {expenseCategories.map((category) => (
                <Badge
                  key={category}
                  variant="secondary"
                  className="flex items-center gap-1 pr-1"
                >
                  {category}
                  {category !== "Other" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
                      onClick={() => handleDeleteExpenseCategory(category)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </Badge>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="income" className="space-y-4">
          <div className="space-y-3">
            <Label>Add New Income Category</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Enter category name"
                value={newIncomeCategory}
                onChange={(e) => setNewIncomeCategory(e.target.value)}
                onKeyPress={(e) =>
                  e.key === "Enter" && handleAddIncomeCategory()
                }
                className="flex-1"
              />
              <Button
                onClick={handleAddIncomeCategory}
                disabled={!newIncomeCategory.trim()}
                size="sm"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Current Categories</Label>
            <div className="flex flex-wrap gap-2">
              {incomeCategories.map((category) => (
                <Badge
                  key={category}
                  variant="secondary"
                  className="flex items-center gap-1 pr-1"
                >
                  {category}
                  {category !== "Other" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
                      onClick={() => handleDeleteIncomeCategory(category)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </Badge>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
};

export default CategoryManager;
