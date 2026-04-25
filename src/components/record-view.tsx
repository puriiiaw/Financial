"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SectionHeading } from "@/components/ui/section-heading";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useFinance } from "@/providers/finance-provider";

const initialExpense = {
  amount: "",
  date: new Date().toISOString().slice(0, 10),
  categoryId: "dining",
  subcategoryId: "",
  purposeType: "Lifestyle",
  vendorOrSource: "",
  personId: "pouria",
  paymentMethod: "Shared Credit",
  goalId: "",
  note: "",
  recurring: "no",
};

const initialIncome = {
  amount: "",
  date: new Date().toISOString().slice(0, 10),
  categoryId: "salary",
  subcategoryId: "",
  purposeType: "Other",
  vendorOrSource: "",
  personId: "pouria",
  paymentMethod: "Direct Deposit",
  goalId: "",
  note: "",
  recurring: "no",
};

export function RecordView() {
  const { data, addTransaction } = useFinance();
  const [tab, setTab] = useState<"expense" | "income">("expense");
  const [expenseForm, setExpenseForm] = useState(initialExpense);
  const [incomeForm, setIncomeForm] = useState(initialIncome);

  const categories = useMemo(
    () => data.categories.filter((item) => item.type === tab && !item.archived),
    [data.categories, tab],
  );

  const activeForm = tab === "expense" ? expenseForm : incomeForm;

  const matchingSubcategories = data.subcategories.filter(
    (item) => item.categoryId === activeForm.categoryId,
  );

  function submitForm() {
    const form = tab === "expense" ? expenseForm : incomeForm;
    addTransaction({
      type: tab,
      amount: Number(form.amount || 0),
      date: form.date,
      categoryId: form.categoryId,
      subcategoryId: form.subcategoryId || undefined,
      purposeType: form.purposeType as never,
      vendorOrSource: form.vendorOrSource,
      personId: form.personId as never,
      paymentMethod: form.paymentMethod,
      goalId: form.goalId || undefined,
      note: form.note,
      recurring: form.recurring === "yes",
    });

    if (tab === "expense") setExpenseForm(initialExpense);
    if (tab === "income") setIncomeForm(initialIncome);
  }

  const setForm = (field: string, value: string) => {
    if (tab === "expense") {
      setExpenseForm((current) => ({ ...current, [field]: value }));
      return;
    }
    setIncomeForm((current) => ({ ...current, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Record Transaction"
        description="Capture expenses and income with the same shared structure both partners see."
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <Card className="p-6">
          <div className="mx-auto mb-6 grid max-w-md grid-cols-2 rounded-2xl bg-slate-100 p-1">
            <button
              className={`rounded-2xl px-4 py-3 text-sm font-semibold ${tab === "expense" ? "bg-white text-[var(--brand)] shadow-sm" : "text-slate-500"}`}
              onClick={() => setTab("expense")}
            >
              Add Expense
            </button>
            <button
              className={`rounded-2xl px-4 py-3 text-sm font-semibold ${tab === "income" ? "bg-white text-[var(--brand)] shadow-sm" : "text-slate-500"}`}
              onClick={() => setTab("income")}
            >
              Add Income
            </button>
          </div>

          <div className="mx-auto grid max-w-2xl gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Amount
              </p>
              <Input
                placeholder="0.00"
                value={activeForm.amount}
                onChange={(event) => setForm("amount", event.target.value)}
              />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Category
              </p>
              <Select
                value={activeForm.categoryId}
                onChange={(event) => setForm("categoryId", event.target.value)}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Subcategory
              </p>
              <Select
                value={activeForm.subcategoryId}
                onChange={(event) => setForm("subcategoryId", event.target.value)}
              >
                <option value="">None</option>
                {matchingSubcategories.map((subcategory) => (
                  <option key={subcategory.id} value={subcategory.id}>
                    {subcategory.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Purpose Type
              </p>
              <Select
                value={activeForm.purposeType}
                onChange={(event) => setForm("purposeType", event.target.value)}
              >
                {data.purposeTypes.map((purpose) => (
                  <option key={purpose.id} value={purpose.value}>
                    {purpose.value}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                {tab === "expense" ? "Store / Vendor" : "Source"}
              </p>
              <Input
                placeholder={tab === "expense" ? "Whole Foods" : "Employer payroll"}
                value={activeForm.vendorOrSource}
                onChange={(event) => setForm("vendorOrSource", event.target.value)}
              />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                {tab === "expense" ? "Paid By" : "Received By"}
              </p>
              <Select
                value={activeForm.personId}
                onChange={(event) => setForm("personId", event.target.value)}
              >
                {data.profiles.map((profile) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.fullName}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Date
              </p>
              <Input
                type="date"
                value={activeForm.date}
                onChange={(event) => setForm("date", event.target.value)}
              />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Payment Method
              </p>
              <Input
                value={activeForm.paymentMethod}
                onChange={(event) => setForm("paymentMethod", event.target.value)}
              />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Linked Goal
              </p>
              <Select
                value={activeForm.goalId}
                onChange={(event) => setForm("goalId", event.target.value)}
              >
                <option value="">No linked goal</option>
                {data.goals.map((goal) => (
                  <option key={goal.id} value={goal.id}>
                    {goal.title}
                  </option>
                ))}
              </Select>
            </div>
            <div className="md:col-span-2">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Note
              </p>
              <Textarea
                value={activeForm.note}
                onChange={(event) => setForm("note", event.target.value)}
              />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Is Recurring
              </p>
              <Select
                value={activeForm.recurring}
                onChange={(event) => setForm("recurring", event.target.value)}
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Button className="w-full" onClick={submitForm}>
                Save {tab === "expense" ? "Expense" : "Income"}
              </Button>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <CardHeader>
              <div>
                <CardTitle>Recurring Items</CardTitle>
                <CardDescription>Pause, resume, or monitor scheduled transactions.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.recurringItems.map((item) => (
                <div key={item.id} className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">{item.title}</p>
                      <p className="text-sm text-slate-500">
                        {item.frequency} · {item.dueLabel}
                      </p>
                    </div>
                    <p className="font-semibold text-slate-900">${item.amount}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="p-5">
            <CardHeader>
              <div>
                <CardTitle>Recent Entries</CardTitle>
                <CardDescription>Latest transactions recorded in the workspace.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.transactions.slice(0, 4).map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                  <div>
                    <p className="font-medium text-slate-900">{item.vendorOrSource}</p>
                    <p className="text-sm text-slate-500">{item.date}</p>
                  </div>
                  <p className="font-semibold text-slate-900">
                    {item.type === "income" ? "+" : "-"}${item.amount}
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
