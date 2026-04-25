"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  buildTrendSeries,
  getTransactionsForMonth,
  groupExpensesByCategory,
  groupExpensesByPurpose,
  sumTransactionsByType,
} from "@/lib/finance";
import { formatCurrency } from "@/lib/utils";
import { useFinance } from "@/providers/finance-provider";

export function InsightsView() {
  const { data } = useFinance();
  const monthTransactions = getTransactionsForMonth(
    data.transactions,
    data.monthlyBudget.monthKey,
  );
  const categoryMix = groupExpensesByCategory(monthTransactions, data.categories);
  const purposeMix = groupExpensesByPurpose(monthTransactions);
  const trendSeries = buildTrendSeries(data.transactions, data.monthlyBudget.monthKey);
  const expenseTotal = sumTransactionsByType(monthTransactions, "expense");
  const incomeTotal = sumTransactionsByType(monthTransactions, "income");
  const vendors = Array.from(
    monthTransactions
      .filter((item) => item.type === "expense")
      .reduce((map, transaction) => {
        map.set(
          transaction.vendorOrSource,
          (map.get(transaction.vendorOrSource) ?? 0) + transaction.amount,
        );
        return map;
      }, new Map<string, number>()),
  )
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Financial Insights"
        description="Analytics for category mix, purpose balance, savings rate, and top spending signals."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <CardDescription>Total Shared Spend</CardDescription>
          <CardTitle className="mt-2 text-3xl">{formatCurrency(expenseTotal)}</CardTitle>
        </Card>
        <Card className="p-5">
          <CardDescription>Income vs Expenses</CardDescription>
          <CardTitle className="mt-2 text-3xl">{Math.round((expenseTotal / Math.max(1, incomeTotal)) * 100)}%</CardTitle>
        </Card>
        <Card className="p-5">
          <CardDescription>Savings Rate</CardDescription>
          <CardTitle className="mt-2 text-3xl">
            {Math.round(((incomeTotal - expenseTotal) / Math.max(1, incomeTotal)) * 100)}%
          </CardTitle>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-5">
          <CardHeader>
            <div>
              <CardTitle>Monthly Spending Trend</CardTitle>
              <CardDescription>Daily spend progression across the active month.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendSeries}>
                <CartesianGrid stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="amount" stroke="#1e3a8a" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="p-5">
          <CardHeader>
            <div>
              <CardTitle>Category Mix</CardTitle>
              <CardDescription>Top expense categories this month.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryMix} dataKey="value" nameKey="name" innerRadius={65} outerRadius={95}>
                  {categoryMix.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="p-5">
          <CardHeader>
            <div>
              <CardTitle>Purpose Type Breakdown</CardTitle>
              <CardDescription>Needs vs wants style analysis across purpose classifications.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={purposeMix}>
                <CartesianGrid stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#10b981" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="p-5">
          <CardHeader>
            <div>
              <CardTitle>Top Vendors</CardTitle>
              <CardDescription>Highest spend merchants and recurring payees.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {vendors.map((vendor, index) => (
              <div key={vendor.name} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="font-medium text-slate-900">
                    {index + 1}. {vendor.name}
                  </p>
                  <p className="text-sm text-slate-500">Top 5 store analysis</p>
                </div>
                <p className="font-semibold text-slate-900">{formatCurrency(vendor.value)}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
