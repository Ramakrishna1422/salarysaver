import { getExpenseCategories } from "@/lib/storage";
import { CATEGORY_RULES } from "./merchants/categories";

export const inferExpenseCategory = (message: string): string => {
  const text = message.toLowerCase();
  const expenseCategories = getExpenseCategories();
  const fallback = expenseCategories.includes("Other")
    ? "Other"
    : expenseCategories[0] || "Other";

  const matchedCategory = CATEGORY_RULES.find(([pattern]) =>
    pattern.test(text),
  )?.[1];

  return matchedCategory
    ? resolveExpenseCategory(matchedCategory, expenseCategories)
    : fallback;
};

const resolveExpenseCategory = (
  category: string,
  expenseCategories: string[],
): string => {
  const existingCategory = expenseCategories.find(
    (expenseCategory) =>
      expenseCategory.trim().toLowerCase() === category.toLowerCase(),
  );

  return existingCategory || category;
};
