"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { demoFinanceData } from "@/lib/demo-data";
import { lockBudgetSnapshot } from "@/lib/finance";
import type {
  BudgetCategoryPlan,
  Category,
  FinanceSeedData,
  Goal,
  MonthlyBudget,
  PartnerId,
  StoreVendor,
  Subcategory,
  Transaction,
} from "@/lib/types";

const STORAGE_KEY = "duo-finance-demo-data";

interface FinanceContextValue {
  data: FinanceSeedData;
  currentUserId?: PartnerId;
  setCurrentUserId: (userId?: PartnerId) => void;
  addTransaction: (transaction: Omit<Transaction, "id">) => void;
  addBudgetCategory: (plan: Omit<BudgetCategoryPlan, "id">) => void;
  updateMonthlyBudget: (values: Partial<MonthlyBudget>) => void;
  lockBudget: () => void;
  updateGoalProgress: (goalId: string, amount: number) => void;
  addGoal: (goal: Omit<Goal, "id">) => void;
  toggleRecurringItem: (id: string) => void;
  toggleCalendarEventStatus: (id: string) => void;
  addCategory: (category: Omit<Category, "id" | "archived">) => void;
  archiveCategory: (id: string) => void;
  addStore: (store: Omit<StoreVendor, "id">) => void;
  addSubcategory: (subcategory: Omit<Subcategory, "id">) => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({
  children,
  initialUserId,
}: {
  children: ReactNode;
  initialUserId?: PartnerId;
}) {
  const [data, setData] = useState<FinanceSeedData>(() => {
    if (typeof window === "undefined") {
      return demoFinanceData;
    }

    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as FinanceSeedData) : demoFinanceData;
  });
  const [currentUserId, setCurrentUserId] = useState<PartnerId | undefined>(
    initialUserId,
  );

  const value = useMemo<FinanceContextValue>(
    () => ({
      data,
      currentUserId: initialUserId ?? currentUserId,
      setCurrentUserId(nextUserId) {
        setCurrentUserId(nextUserId);
      },
      addTransaction(transaction) {
        setData((current) => {
          const nextTransaction = {
            ...transaction,
            id: crypto.randomUUID(),
          };

          const nextGoals = current.goals.map((goal) =>
            goal.id === transaction.goalId
              ? { ...goal, currentAmount: goal.currentAmount + transaction.amount }
              : goal,
          );

          return {
            ...current,
            transactions: [nextTransaction, ...current.transactions],
            goals: nextGoals,
          };
        });
      },
      addBudgetCategory(plan) {
        setData((current) => ({
          ...current,
          monthlyBudget: {
            ...current.monthlyBudget,
            categories: [
              ...current.monthlyBudget.categories,
              { ...plan, id: crypto.randomUUID() },
            ],
          },
        }));
      },
      updateMonthlyBudget(values) {
        setData((current) => ({
          ...current,
          monthlyBudget: {
            ...current.monthlyBudget,
            ...values,
          },
        }));
      },
      lockBudget() {
        setData((current) => ({
          ...current,
          monthlyBudget: lockBudgetSnapshot(current.monthlyBudget),
        }));
      },
      updateGoalProgress(goalId, amount) {
        setData((current) => ({
          ...current,
          goals: current.goals.map((goal) =>
            goal.id === goalId
              ? { ...goal, currentAmount: Math.max(0, goal.currentAmount + amount) }
              : goal,
          ),
        }));
      },
      addGoal(goal) {
        setData((current) => ({
          ...current,
          goals: [...current.goals, { ...goal, id: crypto.randomUUID() }],
        }));
      },
      toggleRecurringItem(id) {
        setData((current) => ({
          ...current,
          recurringItems: current.recurringItems.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: item.status === "active" ? "inactive" : "active",
                }
              : item,
          ),
        }));
      },
      toggleCalendarEventStatus(id) {
        setData((current) => ({
          ...current,
          calendarEvents: current.calendarEvents.map((event) =>
            event.id === id
              ? {
                  ...event,
                  status: event.status === "paid" ? "unpaid" : "paid",
                }
              : event,
          ),
        }));
      },
      addCategory(category) {
        setData((current) => ({
          ...current,
          categories: [
            ...current.categories,
            { ...category, id: crypto.randomUUID(), archived: false },
          ],
        }));
      },
      archiveCategory(id) {
        setData((current) => ({
          ...current,
          categories: current.categories.map((item) =>
            item.id === id ? { ...item, archived: true } : item,
          ),
        }));
      },
      addStore(store) {
        setData((current) => ({
          ...current,
          stores: [...current.stores, { ...store, id: crypto.randomUUID() }],
        }));
      },
      addSubcategory(subcategory) {
        setData((current) => ({
          ...current,
          subcategories: [
            ...current.subcategories,
            { ...subcategory, id: crypto.randomUUID() },
          ],
        }));
      },
    }),
    [currentUserId, data, initialUserId],
  );

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error("useFinance must be used within FinanceProvider");
  }
  return context;
}
