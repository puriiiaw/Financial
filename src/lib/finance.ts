import {
  CalendarEventItem,
  Category,
  Goal,
  MonthlyBudget,
  PartnerId,
  PurposeTypeValue,
  Transaction,
} from "@/lib/types";
import { monthKeyFromDate } from "@/lib/utils";

export function getTotalExpectedIncome(monthlyBudget: MonthlyBudget) {
  return monthlyBudget.expectedIncomePouria + monthlyBudget.expectedIncomeDarling;
}

export function getBudgetCategoryAmount(
  item: MonthlyBudget["categories"][number],
  monthlyBudget: MonthlyBudget,
) {
  if (monthlyBudget.locked && monthlyBudget.lockedSnapshot) {
    return monthlyBudget.lockedSnapshot.categoryAmounts[item.categoryId] ?? 0;
  }

  const totalIncome = getTotalExpectedIncome(monthlyBudget);
  if (item.type === "fixed") return item.fixedAmount ?? 0;
  return totalIncome * ((item.percentage ?? 0) / 100);
}

export function getAllocatedBudget(monthlyBudget: MonthlyBudget) {
  return monthlyBudget.categories.reduce(
    (sum, item) => sum + getBudgetCategoryAmount(item, monthlyBudget),
    0,
  );
}

export function getUnallocatedBudget(monthlyBudget: MonthlyBudget) {
  return getTotalExpectedIncome(monthlyBudget) - getAllocatedBudget(monthlyBudget);
}

export function lockBudgetSnapshot(monthlyBudget: MonthlyBudget) {
  return {
    ...monthlyBudget,
    locked: true,
    lockedSnapshot: {
      totalIncome: getTotalExpectedIncome(monthlyBudget),
      categoryAmounts: Object.fromEntries(
        monthlyBudget.categories.map((item) => [
          item.categoryId,
          getBudgetCategoryAmount(item, monthlyBudget),
        ]),
      ),
    },
  };
}

export function getTransactionsForMonth(
  transactions: Transaction[],
  monthKey: string,
) {
  return transactions.filter((item) => monthKeyFromDate(item.date) === monthKey);
}

export function sumTransactionsByType(
  transactions: Transaction[],
  type: "income" | "expense",
) {
  return transactions
    .filter((item) => item.type === type)
    .reduce((sum, item) => sum + item.amount, 0);
}

export function sumTransactionsByPerson(
  transactions: Transaction[],
  personId: PartnerId,
  type?: "income" | "expense",
) {
  return transactions
    .filter((item) => item.personId === personId && (!type || item.type === type))
    .reduce((sum, item) => sum + item.amount, 0);
}

export function groupExpensesByCategory(
  transactions: Transaction[],
  categories: Category[],
) {
  const expenseCategories = categories.filter((item) => item.type === "expense");
  return expenseCategories
    .map((category) => ({
      name: category.name,
      color: category.color,
      value: transactions
        .filter(
          (item) => item.type === "expense" && item.categoryId === category.id,
        )
        .reduce((sum, item) => sum + item.amount, 0),
    }))
    .filter((item) => item.value > 0);
}

export function groupExpensesByPurpose(transactions: Transaction[]) {
  const map = new Map<PurposeTypeValue, number>();
  for (const item of transactions) {
    if (item.type !== "expense") continue;
    map.set(item.purposeType, (map.get(item.purposeType) ?? 0) + item.amount);
  }

  return Array.from(map.entries()).map(([name, value]) => ({
    name,
    value,
  }));
}

export function getGoalProgress(goal: Goal) {
  return Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
}

export function buildTrendSeries(transactions: Transaction[], monthKey: string) {
  const monthTransactions = getTransactionsForMonth(transactions, monthKey).filter(
    (item) => item.type === "expense",
  );

  return Array.from({ length: 31 }, (_, index) => {
    const day = index + 1;
    const date = `${monthKey}-${String(day).padStart(2, "0")}`;
    const amount = monthTransactions
      .filter((item) => item.date === date)
      .reduce((sum, item) => sum + item.amount, 0);

    return {
      label: String(day),
      amount,
    };
  });
}

export function buildCalendarSummary(calendarEvents: CalendarEventItem[]) {
  return {
    next7Days: calendarEvents
      .filter((item) => item.status === "unpaid")
      .slice(0, 3)
      .reduce((sum, item) => sum + item.amount, 0),
    outstanding: calendarEvents.filter((item) => item.status === "unpaid").length,
  };
}
