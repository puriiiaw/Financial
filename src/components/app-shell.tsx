"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CalendarDays,
  ChartColumn,
  CircleDollarSign,
  Goal,
  House,
  Menu,
  Settings,
  WalletCards,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useFinance } from "@/providers/finance-provider";

const navigation = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/record", label: "Record", icon: CircleDollarSign },
  { href: "/budget", label: "Budget", icon: WalletCards },
  { href: "/goals", label: "Goals", icon: Goal },
  { href: "/insights", label: "Insights", icon: ChartColumn },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data, currentUserId } = useFinance();
  const currentUser = data.profiles.find((item) => item.id === currentUserId) ?? data.profiles[0];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.14),_transparent_26%),linear-gradient(180deg,#f7f9ff_0%,#eef3ff_52%,#f8fafc_100%)]">
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 p-4 sm:p-6">
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="sticky top-6 rounded-[32px] border border-white/70 bg-white/90 p-5 shadow-[0_18px_40px_rgba(15,23,42,0.08)] backdrop-blur">
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand)] text-lg font-bold text-white">
                UF
              </div>
              <div>
                <p className="text-lg font-semibold text-slate-900">UnityFinance</p>
                <p className="text-sm text-slate-500">Shared couple dashboard</p>
              </div>
            </div>
            <nav className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                      active
                        ? "bg-[var(--brand)] text-white shadow-lg shadow-blue-950/20"
                        : "text-slate-600 hover:bg-slate-100",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-8 rounded-[24px] bg-slate-950 p-5 text-white">
              <Badge tone="brand" className="mb-3 bg-white/10 text-white ring-white/10">
                Shared Workspace
              </Badge>
              <p className="text-lg font-semibold">{data.workspace.name}</p>
              <p className="mt-1 text-sm text-slate-300">
                Two-person private budget with realtime-ready Supabase architecture.
              </p>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="mb-6 flex flex-col gap-4 rounded-[32px] border border-white/70 bg-white/85 px-5 py-4 shadow-[0_18px_40px_rgba(15,23,42,0.06)] backdrop-blur sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Button variant="secondary" size="icon" className="lg:hidden">
                <Menu className="h-4 w-4" />
              </Button>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Stability & Partnership
                </p>
                <p className="text-lg font-semibold text-slate-900">DuoFinance Shared Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="secondary" size="icon">
                <Bell className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-2 rounded-full bg-slate-50 px-2 py-1 ring-1 ring-slate-200">
                {data.profiles.map((profile) => (
                  <div
                    key={profile.id}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-white"
                    style={{ backgroundColor: profile.accent }}
                    title={profile.fullName}
                  >
                    {profile.avatar}
                  </div>
                ))}
              </div>
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-900">{currentUser.fullName}</p>
                <p className="text-xs text-slate-500">{currentUser.roleLabel}</p>
              </div>
            </div>
          </header>

          <main className="pb-24 lg:pb-8">{children}</main>

          <div className="fixed inset-x-0 bottom-4 z-30 px-4 lg:hidden">
            <div className="mx-auto flex max-w-3xl items-center justify-between rounded-[28px] border border-white/70 bg-white/95 px-3 py-3 shadow-2xl">
              {navigation.slice(0, 5).map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-medium",
                      active ? "text-[var(--brand)]" : "text-slate-500",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
