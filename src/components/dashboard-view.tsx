"use client";

import { ArrowDownRight, ArrowUpRight, PiggyBank, TrendingUp } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  getAllocatedBudget,
  getGoalProgress,
  getTransactionsForMonth,
  getTotalExpectedIncome,
  sumTransactionsByPerson,
  sumTransactionsByType,
} from "@/lib/finance";
import { dateLabel, formatCurrency } from "@/lib/utils";
import { useFinance } from "@/providers/finance-provider";

export function DashboardView() {
  const { data } = useFinance();
  const monthTransactions = getTransactionsForMonth(
    data.transactions,
    data.monthlyBudget.monthKey,
  );
  const totalIncome = sumTransactionsByType(monthTransactions, "income");
  const totalExpenses = sumTransactionsByType(monthTransactions, "expense");
  const plannedSavings = data.monthlyBudget.plannedSavingInvestment;
  const actualSavings = Math.max(0, totalIncome - totalExpenses);
  const overallBudgetProgress =
    (totalExpenses / Math.max(1, data.monthlyBudget.maxTotalSpending)) * 100;
  const budgetIncome = getTotalExpectedIncome(data.monthlyBudget);
  const allocated = getAllocatedBudget(data.monthlyBudget);
  const topCategories = data.categories
    .filter((category) => category.type === "expense")
    .map((category) => ({
      ...category,
      spent: monthTransactions
        .filter(
          (transaction) =>
            transaction.type === "expense" && transaction.categoryId === category.id,
        )
        .reduce((sum, transaction) => sum + transaction.amount, 0),
    }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Financial Overview"
        description="Together, you’re on track for your shared monthly goals."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Income",
            value: formatCurrency(totalIncome),
            note: "This month",
            icon: ArrowUpRight,
            accent: "text-emerald-500",
          },
          {
            label: "Total Expenses",
            value: formatCurrency(totalExpenses),
            note: "This month",
            icon: ArrowDownRight,
            accent: "text-rose-500",
          },
          {
            label: "Remaining Budget",
            value: formatCurrency(Math.max(0, data.monthlyBudget.maxTotalSpending - totalExpenses)),
            note: `${Math.round(overallBudgetProgress)}% of spend cap used`,
            icon: TrendingUp,
            accent: "text-[var(--brand)]",
          },
          {
            label: "Planned vs Actual Saving",
            value: `${Math.round((actualSavings / Math.max(1, plannedSavings)) * 100)}%`,
            note: `${formatCurrency(actualSavings)} saved vs ${formatCurrency(plannedSavings)} planned`,
            icon: PiggyBank,
            accent: "text-emerald-500",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="p-5">
              <CardHeader>
                <div>
                  <CardDescription>{item.label}</CardDescription>
                  <CardTitle className="mt-2 text-3xl">{item.value}</CardTitle>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                  <Icon className={`h-5 w-5 ${item.accent}`} />
                </div>
              </CardHeader>
              <CardContent className="mt-3 text-sm text-slate-500">{item.note}</CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {data.profiles.map((profile) => {
              const earned = sumTransactionsByPerson(monthTransactions, profile.id, "income");
              const spent = sumTransactionsByPerson(monthTransactions, profile.id, "expense");
              const balance = earned - spent;

              return (
                <Card key={profile.id} className="p-5">
                  <CardHeader>
                    <div>
                      <CardTitle>{profile.fullName}</CardTitle>
                      <CardDescription>{profile.roleLabel}</CardDescription>
                    </div>
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold text-white"
                      style={{ backgroundColor: profile.accent }}
                    >
                      {profile.avatar}
                    </div>
                  </CardHeader>
                  <CardContent className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-slate-400">Earned</p>
                      <p className="mt-1 font-semibold text-slate-900">{formatCurrency(earned)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Spent</p>
                      <p className="mt-1 font-semibold text-rose-500">{formatCurrency(spent)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Balance</p>
                      <p className="mt-1 font-semibold text-emerald-600">{formatCurrency(balance)}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <Card className="p-5">
              <CardHeader>
                <div>
                  <CardTitle>Recent Transactions</CardTitle>
                  <CardDescription>Shared activity synced across both partners.</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.transactions.slice(0, 5).map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{transaction.vendorOrSource}</p>
                      <p className="text-sm text-slate-500">{dateLabel(transaction.date)}</p>
                    </div>
                    <div className="text-right">
                      <p
                        className={
                          transaction.type === "income"
                            ? "font-semibold text-emerald-600"
                            : "font-semibold text-slate-900"
                        }
                      >
                        {transaction.type === "income" ? "+" : "-"}
                        {formatCurrency(transaction.amount)}
                      </p>
                      <p className="text-sm text-slate-500">
                        {data.categories.find((item) => item.id === transaction.categoryId)?.name}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="p-5">
              <CardHeader>
                <div>
                  <CardTitle>Upcoming Bills</CardTitle>
                  <CardDescription>Next financial reminders and autopay items.</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.calendarEvents.slice(0, 4).map((event) => (
                  <div key={event.id} className="rounded-2xl bg-[var(--brand)]/5 px-4 py-3">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-slate-900">{event.title}</p>
                      <p className="text-sm font-semibold text-slate-900">
                        {formatCurrency(event.amount)}
                      </p>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{dateLabel(event.dueDate)}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <CardHeader>
              <div>
                <CardTitle>Budget Snapshot</CardTitle>
                <CardDescription>
                  {formatCurrency(allocated)} allocated from {formatCurrency(budgetIncome)} expected income.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Progress value={(allocated / Math.max(1, budgetIncome)) * 100} />
              {topCategories.map((category) => (
                <div key={category.id}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">{category.name}</span>
                    <span className="text-slate-500">{formatCurrency(category.spent)}</span>
                  </div>
                  <Progress
                    value={(category.spent / Math.max(1, totalExpenses || 1)) * 100}
                    indicatorClassName="bg-emerald-500"
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="p-5">
            <CardHeader>
              <div>
                <CardTitle>Goals Summary</CardTitle>
                <CardDescription>Track savings, investing, and upcoming purchases.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.goals.map((goal) => (
                <div key={goal.id} className="rounded-2xl bg-slate-50 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="font-medium text-slate-900">{goal.title}</p>
                    <p className="text-sm text-slate-500">{getGoalProgress(goal)}%</p>
                  </div>
                  <Progress value={getGoalProgress(goal)} indicatorClassName="bg-emerald-500" />
                  <p className="mt-2 text-sm text-slate-500">
                    {formatCurrency(goal.currentAmount)} of {formatCurrency(goal.targetAmount)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
