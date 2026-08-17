import type { SavingsGoal } from "@/lib/storage";
import { normalizeMatchText } from "./normalize";

export const findMatchingSavingsGoal = (
  message: string,
  description: string,
  goals: SavingsGoal[],
): SavingsGoal | undefined => {
  const haystack = normalizeMatchText(`${message} ${description}`);

  return goals.find((goal) => {
    const name = normalizeMatchText(goal.name);
    const category = normalizeMatchText(goal.category);

    return (
      (name.length > 1 && new RegExp(`\\b${name}\\b`, "i").test(haystack)) ||
      (category.length > 1 &&
        new RegExp(`\\b${category}\\b`, "i").test(haystack))
    );
  });
};
