"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SectionHeading } from "@/components/ui/section-heading";
import { Select } from "@/components/ui/select";
import { useFinance } from "@/providers/finance-provider";

export function SettingsView() {
  const { data, addCategory, addStore, addSubcategory, archiveCategory } = useFinance();
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    type: "expense",
    budgetType: "fixed",
    icon: "CircleDollarSign",
    color: "#1e3a8a",
  });
  const [storeName, setStoreName] = useState("");
  const [subcategoryForm, setSubcategoryForm] = useState({
    categoryId: "rent",
    name: "",
  });

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Settings"
        description="Profiles, shared workspace controls, category management, and export-ready preferences."
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <Card className="p-5">
            <CardHeader>
              <div>
                <CardTitle>Shared Profiles</CardTitle>
                <CardDescription>Only the two predetermined users can access this workspace.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.profiles.map((profile) => (
                <div key={profile.id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                  <div>
                    <p className="font-medium text-slate-900">{profile.fullName}</p>
                    <p className="text-sm text-slate-500">{profile.roleLabel}</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Active
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="p-5">
            <CardHeader>
              <div>
                <CardTitle>Preferences</CardTitle>
                <CardDescription>Currency, reset day, and partner notifications.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input value="CAD - Canadian Dollar" readOnly />
              <Input value={`Budget reset day: ${data.workspace.budgetResetDay}`} readOnly />
              <Input value={data.settings.notificationsEnabled ? "Push notifications on" : "Notifications off"} readOnly />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <CardHeader>
              <div>
                <CardTitle>Category Management</CardTitle>
                <CardDescription>Add, archive, and organize budget and transaction categories.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-3 md:grid-cols-2">
                <Input
                  placeholder="Category name"
                  value={categoryForm.name}
                  onChange={(event) => setCategoryForm((current) => ({ ...current, name: event.target.value }))}
                />
                <Select
                  value={categoryForm.type}
                  onChange={(event) => setCategoryForm((current) => ({ ...current, type: event.target.value }))}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </Select>
                <Select
                  value={categoryForm.budgetType}
                  onChange={(event) =>
                    setCategoryForm((current) => ({ ...current, budgetType: event.target.value }))
                  }
                >
                  <option value="fixed">Fixed</option>
                  <option value="percentage">Percentage</option>
                </Select>
                <Input
                  type="color"
                  value={categoryForm.color}
                  onChange={(event) => setCategoryForm((current) => ({ ...current, color: event.target.value }))}
                />
              </div>
              <Button
                onClick={() =>
                  addCategory({
                    name: categoryForm.name,
                    type: categoryForm.type as never,
                    budgetType: categoryForm.budgetType as never,
                    icon: categoryForm.icon,
                    color: categoryForm.color,
                  })
                }
              >
                Add Category
              </Button>

              <div className="space-y-3">
                {data.categories.map((category) => (
                  <div key={category.id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                    <div>
                      <p className="font-medium text-slate-900">{category.name}</p>
                      <p className="text-sm text-slate-500">
                        {category.type} · {category.budgetType}
                      </p>
                    </div>
                    {!category.archived ? (
                      <Button variant="secondary" size="sm" onClick={() => archiveCategory(category.id)}>
                        Archive
                      </Button>
                    ) : (
                      <span className="text-sm font-medium text-slate-400">Archived</span>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="p-5">
            <CardHeader>
              <div>
                <CardTitle>Subcategories & Vendors</CardTitle>
                <CardDescription>Manage detail layers for cleaner analytics and entry forms.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <Select
                  value={subcategoryForm.categoryId}
                  onChange={(event) =>
                    setSubcategoryForm((current) => ({ ...current, categoryId: event.target.value }))
                  }
                >
                  {data.categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Select>
                <Input
                  placeholder="Subcategory name"
                  value={subcategoryForm.name}
                  onChange={(event) =>
                    setSubcategoryForm((current) => ({ ...current, name: event.target.value }))
                  }
                />
                <Button onClick={() => addSubcategory(subcategoryForm)}>Add Subcategory</Button>
              </div>
              <div className="space-y-3">
                <Input value={storeName} onChange={(event) => setStoreName(event.target.value)} placeholder="Vendor name" />
                <Button onClick={() => addStore({ name: storeName })}>Add Vendor</Button>
                <div className="space-y-2">
                  {data.stores.map((store) => (
                    <div key={store.id} className="rounded-2xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">
                      {store.name}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
