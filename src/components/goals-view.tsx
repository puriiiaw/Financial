"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { SectionHeading } from "@/components/ui/section-heading";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getGoalProgress } from "@/lib/finance";
import { formatCurrency } from "@/lib/utils";
import { useFinance } from "@/providers/finance-provider";

export function GoalsView() {
  const { data, addGoal, updateGoalProgress } = useFinance();
  const [goalForm, setGoalForm] = useState({
    title: "",
    goalType: "Saving",
    targetAmount: "1000",
    currentAmount: "0",
    startDate: new Date().toISOString().slice(0, 10),
    targetDate: "",
    priority: "Medium",
    status: "active",
    contributors: "both",
    linkedCategoryId: "",
    notes: "",
  });

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Goals"
        description="Track shared savings, investing, purchases, and debt payoff targets."
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <div className="grid gap-4 md:grid-cols-2">
          {data.goals.map((goal) => (
            <Card key={goal.id} className="p-5">
              <CardHeader>
                <div>
                  <CardTitle>{goal.title}</CardTitle>
                  <CardDescription>{goal.goalType}</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Progress value={getGoalProgress(goal)} indicatorClassName="bg-emerald-500" />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">
                    {formatCurrency(goal.currentAmount)} of {formatCurrency(goal.targetAmount)}
                  </span>
                  <span className="font-semibold text-slate-900">{getGoalProgress(goal)}%</span>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => updateGoalProgress(goal.id, 100)}>
                    +100
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => updateGoalProgress(goal.id, -100)}>
                    -100
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="p-5">
          <CardHeader>
            <div>
              <CardTitle>Create Goal</CardTitle>
              <CardDescription>Add a new shared target with contributors and linked category.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Emergency fund"
              value={goalForm.title}
              onChange={(event) => setGoalForm((current) => ({ ...current, title: event.target.value }))}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <Select
                value={goalForm.goalType}
                onChange={(event) => setGoalForm((current) => ({ ...current, goalType: event.target.value }))}
              >
                <option>Saving</option>
                <option>Investment</option>
                <option>Purchase</option>
                <option>Debt Payoff</option>
                <option>Emergency Fund</option>
                <option>Other</option>
              </Select>
              <Select
                value={goalForm.priority}
                onChange={(event) => setGoalForm((current) => ({ ...current, priority: event.target.value }))}
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </Select>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Input
                type="number"
                placeholder="Target amount"
                value={goalForm.targetAmount}
                onChange={(event) =>
                  setGoalForm((current) => ({ ...current, targetAmount: event.target.value }))
                }
              />
              <Input
                type="number"
                placeholder="Current amount"
                value={goalForm.currentAmount}
                onChange={(event) =>
                  setGoalForm((current) => ({ ...current, currentAmount: event.target.value }))
                }
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Input
                type="date"
                value={goalForm.startDate}
                onChange={(event) => setGoalForm((current) => ({ ...current, startDate: event.target.value }))}
              />
              <Input
                type="date"
                value={goalForm.targetDate}
                onChange={(event) => setGoalForm((current) => ({ ...current, targetDate: event.target.value }))}
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Select
                value={goalForm.contributors}
                onChange={(event) =>
                  setGoalForm((current) => ({ ...current, contributors: event.target.value }))
                }
              >
                <option value="both">Both</option>
                <option value="pouria">Pouria</option>
                <option value="my-darling">My Darling 💖</option>
              </Select>
              <Select
                value={goalForm.linkedCategoryId}
                onChange={(event) =>
                  setGoalForm((current) => ({ ...current, linkedCategoryId: event.target.value }))
                }
              >
                <option value="">No linked category</option>
                {data.categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
            </div>
            <Textarea
              placeholder="Optional notes"
              value={goalForm.notes}
              onChange={(event) => setGoalForm((current) => ({ ...current, notes: event.target.value }))}
            />
            <Button
              className="w-full"
              onClick={() =>
                addGoal({
                  title: goalForm.title,
                  goalType: goalForm.goalType as never,
                  targetAmount: Number(goalForm.targetAmount),
                  currentAmount: Number(goalForm.currentAmount),
                  startDate: goalForm.startDate,
                  targetDate: goalForm.targetDate || undefined,
                  priority: goalForm.priority as never,
                  status: "active",
                  contributors:
                    goalForm.contributors === "both"
                      ? ["pouria", "my-darling"]
                      : [goalForm.contributors as never],
                  linkedCategoryId: goalForm.linkedCategoryId || undefined,
                  notes: goalForm.notes,
                })
              }
            >
              Add Goal
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
