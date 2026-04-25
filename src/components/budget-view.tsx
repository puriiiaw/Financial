"use client";

import { AlertTriangle } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { SectionHeading } from "@/components/ui/section-heading";
import { Select } from "@/components/ui/select";
import {
  getAllocatedBudget,
  getBudgetCategoryAmount,
  getTotalExpectedIncome,
  getUnallocatedBudget,
} from "@/lib/finance";
import { formatCurrency } from "@/lib/utils";
import { useFinance } from "@/providers/finance-provider";

export function BudgetView() {
  const { data, addBudgetCategory, lockBudget, updateMonthlyBudget } = useFinance();
  const [newCategoryId, setNewCategoryId] = useState("shopping");
  const [newBudgetType, setNewBudgetType] = useState<"fixed" | "percentage">("fixed");
  const [newBudgetValue, setNewBudgetValue] = useState("100");

  const totalIncome = getTotalExpectedIncome(data.monthlyBudget);
  const allocated = getAllocatedBudget(data.monthlyBudget);
  const unallocated = getUnallocatedBudget(data.monthlyBudget);
  const overAllocated = allocated > totalIncome;

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Budget Planning"
        description="Define a shared monthly budget with fixed and percentage-based categories."
      />

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-6">
          <Card className="p-5">
            <CardHeader>
              <div>
                <CardTitle>Estimated Combined Income</CardTitle>
                <CardDescription>{data.monthlyBudget.monthLabel}</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                type="number"
                value={data.monthlyBudget.expectedIncomePouria}
                onChange={(event) =>
                  updateMonthlyBudget({
                    expectedIncomePouria: Number(event.target.value),
                  })
                }
              />
              <Input
                type="number"
                value={data.monthlyBudget.expectedIncomeDarling}
                onChange={(event) =>
                  updateMonthlyBudget({
                    expectedIncomeDarling: Number(event.target.value),
                  })
                }
              />
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Combined</p>
                <p className="mt-1 text-3xl font-semibold text-slate-900">
                  {formatCurrency(totalIncome)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="p-5">
            <CardHeader>
              <div>
                <CardTitle>Allocation Status</CardTitle>
                <CardDescription>Warnings appear before the month is locked.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="mx-auto flex h-44 w-44 items-center justify-center rounded-full border-[14px] border-rose-100 bg-white">
                <div className="text-center">
                  <p className="text-4xl font-semibold text-slate-900">
                    {Math.round((allocated / Math.max(1, totalIncome)) * 100)}%
                  </p>
                  <p className="text-sm text-slate-500">Allocated</p>
                </div>
              </div>
              {overAllocated ? (
                <div className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">
                  <div className="mb-1 flex items-center gap-2 font-semibold">
                    <AlertTriangle className="h-4 w-4" />
                    Over budget
                  </div>
                  Allocated spending exceeds monthly income by {formatCurrency(Math.abs(unallocated))}.
                </div>
              ) : (
                <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-700">
                  You still have {formatCurrency(unallocated)} available for planning or saving.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="p-5">
          <CardHeader>
            <div>
              <CardTitle>Budget Categories</CardTitle>
              <CardDescription>Mix fixed monthly commitments with percentage rules.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {data.monthlyBudget.categories.map((item) => {
              const category = data.categories.find((entry) => entry.id === item.categoryId);
              const amount = getBudgetCategoryAmount(item, data.monthlyBudget);
              return (
                <div key={item.id} className="rounded-3xl bg-slate-50 p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{category?.name}</p>
                      <p className="text-sm text-slate-500">
                        {item.type === "fixed"
                          ? "Fixed monthly allocation"
                          : `${item.percentage}% of total income`}
                      </p>
                    </div>
                    <p className="font-semibold text-slate-900">{formatCurrency(amount)}</p>
                  </div>
                  <Progress
                    value={(amount / Math.max(1, totalIncome)) * 100}
                    indicatorClassName={amount / totalIncome > 0.3 ? "bg-rose-500" : "bg-emerald-500"}
                  />
                </div>
              );
            })}

            <div className="rounded-3xl border border-dashed border-slate-300 p-4">
              <p className="mb-4 font-semibold text-slate-900">Add budget category</p>
              <div className="grid gap-3 md:grid-cols-3">
                <Select value={newCategoryId} onChange={(event) => setNewCategoryId(event.target.value)}>
                  {data.categories
                    .filter((item) => item.type === "expense" && !item.archived)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                </Select>
                <Select
                  value={newBudgetType}
                  onChange={(event) => setNewBudgetType(event.target.value as "fixed" | "percentage")}
                >
                  <option value="fixed">Fixed amount</option>
                  <option value="percentage">Percentage</option>
                </Select>
                <Input
                  value={newBudgetValue}
                  onChange={(event) => setNewBudgetValue(event.target.value)}
                  placeholder={newBudgetType === "fixed" ? "900" : "10"}
                />
              </div>
              <Button
                className="mt-4"
                onClick={() =>
                  addBudgetCategory({
                    categoryId: newCategoryId,
                    type: newBudgetType,
                    fixedAmount: newBudgetType === "fixed" ? Number(newBudgetValue) : undefined,
                    percentage: newBudgetType === "percentage" ? Number(newBudgetValue) : undefined,
                  })
                }
              >
                Add Category
              </Button>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-slate-950 px-5 py-4 text-white">
              <div>
                <p className="text-sm text-slate-300">Unallocated balance</p>
                <p className="text-lg font-semibold">{formatCurrency(unallocated)}</p>
              </div>
              <Button variant="secondary" onClick={lockBudget} className="bg-white text-slate-900">
                Lock Monthly Budget
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
