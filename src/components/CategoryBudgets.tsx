import { useState } from "react";
import { Card } from "@/components/ui/card";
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

import {
  getUserProfile,
  saveUserProfile,
  getExpenseCategories,
  type CategoryBudget,
} from "@/lib/storage";
import {
  Plus,
  Trash2,
  Settings2,
  Target,
  User,
  AlertTriangle,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface CategoryBudgetsProps {
  onBudgetsUpdated: () => void;
}

const CategoryBudgets = ({ onBudgetsUpdated }: CategoryBudgetsProps) => {
  const [profile, setProfile] = useState(getUserProfile());
  const [newCategory, setNewCategory] = useState("");
  const [newBudget, setNewBudget] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const expenseCategories = getExpenseCategories();
  const availableCategories = expenseCategories.filter(
    (cat) => !profile.categoryBudgets.find((cb) => cb.category === cat)
  );

  const handleAddCategoryBudget = () => {
    if (!newCategory || !newBudget || parseFloat(newBudget) <= 0) {
      toast({
        title: "Invalid Input",
        description:
          "Please select a category and enter a valid budget amount.",
        variant: "destructive",
      });
      return;
    }

    const updatedProfile = {
      ...profile,
      categoryBudgets: [
        ...profile.categoryBudgets,
        { category: newCategory, budget: parseFloat(newBudget) },
      ],
    };

    setProfile(updatedProfile);
    setNewCategory("");
    setNewBudget("");
  };

  const handleRemoveCategoryBudget = (categoryToRemove: string) => {
    const updatedProfile = {
      ...profile,
      categoryBudgets: profile.categoryBudgets.filter(
        (cb) => cb.category !== categoryToRemove
      ),
    };
    setProfile(updatedProfile);
  };

  const handleUpdateBudget = (category: string, newBudgetAmount: string) => {
    const amount = parseFloat(newBudgetAmount);
    if (isNaN(amount) || amount < 0) return;

    const updatedProfile = {
      ...profile,
      categoryBudgets: profile.categoryBudgets.map((cb) =>
        cb.category === category ? { ...cb, budget: amount } : cb
      ),
    };
    setProfile(updatedProfile);
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      saveUserProfile(profile);
      onBudgetsUpdated();
      toast({
        title: "Budgets Saved",
        description: "Your category budgets have been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save budgets. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      saveUserProfile(profile);
      toast({
        title: "Settings Saved",
        description: "Your profile has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Profile Settings */}
      <Card className="p-6 shadow-card">
        <div className="flex items-center mb-4">
          <User className="h-5 w-5 mr-2 text-primary" />
          <h2 className="text-lg font-semibold">Profile Settings</h2>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="budget">Monthly Budget</Label>
            <div className="relative">
              <Input
                id="budget"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={profile.monthlyBudget || ""}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    monthlyBudget: parseFloat(e.target.value) || 0,
                  }))
                }
                className="pl-8"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                ₹
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Set your monthly spending limit for better tracking
            </p>
          </div>

          <Button
            type="submit"
            className="w-full gradient-primary text-white"
            disabled={isLoading}
          >
            <Settings2 className="h-4 w-4 mr-2" />
            {isLoading ? "Saving..." : "Save Settings"}
          </Button>
        </form>
      </Card>

      <Card className="p-6 shadow-card">
        <div className="flex items-center mb-4">
          <Target className="h-5 w-5 mr-2 text-primary" />
          <h2 className="text-lg font-semibold">Category Budgets</h2>
        </div>

        {/* Current Category Budgets */}
        {profile.categoryBudgets.length > 0 && (
          <div className="space-y-3 mb-6">
            <h3 className="font-medium text-sm text-muted-foreground">
              Current Budgets
            </h3>
            {profile.categoryBudgets.map((categoryBudget) => (
              <div
                key={categoryBudget.category}
                className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg"
              >
                <div className="flex-1">
                  <div className="font-medium text-sm">
                    {categoryBudget.category}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    step="0.01"
                    value={categoryBudget.budget}
                    onChange={(e) =>
                      handleUpdateBudget(
                        categoryBudget.category,
                        e.target.value
                      )
                    }
                    className="w-24 h-8 text-sm"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      handleRemoveCategoryBudget(categoryBudget.category)
                    }
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add New Category Budget */}
        {availableCategories.length > 0 && (
          <div className="space-y-3 mb-6">
            <h3 className="font-medium text-sm text-muted-foreground">
              Add Category Budget
            </h3>
            <div className="flex gap-2">
              <Select value={newCategory} onValueChange={setNewCategory}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {availableCategories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="number"
                step="0.01"
                placeholder="Budget"
                value={newBudget}
                onChange={(e) => setNewBudget(e.target.value)}
                className="w-24"
              />
              <Button
                onClick={handleAddCategoryBudget}
                size="sm"
                variant="outline"
                className="px-3"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {availableCategories.length === 0 &&
          profile.categoryBudgets.length === expenseCategories.length && (
            <div className="flex items-center gap-2 p-3 bg-success/10 text-success rounded-lg mb-6">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-sm">
                All expense categories have budgets set!
              </span>
            </div>
          )}

        <Button
          onClick={handleSave}
          className="w-full gradient-primary text-white"
          disabled={isLoading}
        >
          <Target className="h-4 w-4 mr-2" />
          {isLoading ? "Saving..." : "Save Category Budgets"}
        </Button>
      </Card>
    </>
  );
};

export default CategoryBudgets;
