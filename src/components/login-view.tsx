"use client";

import { LockKeyhole, Mail, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { APP_NAME } from "@/lib/constants";

export function LoginView() {
  const router = useRouter();
  const [email, setEmail] = useState("pouria@unityfinance.app");
  const [password, setPassword] = useState("DemoPass123!");
  const [error, setError] = useState("");

  async function submitLogin(nextEmail?: string) {
    const response = await fetch("/api/demo-login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: nextEmail ?? email,
        password,
      }),
    });

    if (!response.ok) {
      const body = (await response.json()) as { error?: string };
      setError(body.error ?? "Unable to sign in.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.18),_transparent_24%),linear-gradient(180deg,#f6f8ff_0%,#edf2ff_55%,#f8fafc_100%)] px-6 py-10">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="hidden lg:block">
            <div className="max-w-xl space-y-6">
              <div className="inline-flex items-center rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--brand)] shadow-sm ring-1 ring-white/70">
                <Sparkles className="mr-2 h-4 w-4" />
                Shared budgeting with privacy first
              </div>
              <h1 className="text-6xl font-semibold leading-[1.05] tracking-tight text-slate-950">
                Couple finance that feels calm, clear, and connected.
              </h1>
              <p className="max-w-lg text-lg leading-8 text-slate-600">
                A modern full-stack dashboard for budgeting, recurring payments, goals, reminders,
                and shared monthly planning between Pouria and My Darling 💖.
              </p>
            </div>
          </div>

          <Card className="mx-auto w-full max-w-md p-8">
            <div className="mb-8 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--brand)] text-white">
                <LockKeyhole className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">
                Stability & Partnership
              </p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">
                Welcome Back
              </h2>
              <p className="mt-2 text-sm text-slate-500">Secure access to your shared growth.</p>
            </div>

            <div className="space-y-4">
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">Email address</p>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
                  <Input className="pl-10" value={email} onChange={(event) => setEmail(event.target.value)} />
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">Password</p>
                <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
              </div>
              {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}
              <Button className="w-full" onClick={() => submitLogin()}>
                Sign In
              </Button>
            </div>

            <div className="mt-8 rounded-[24px] bg-slate-50 p-4">
              <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                Logging In As
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  className="rounded-2xl bg-white px-4 py-4 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200"
                  onClick={() => submitLogin("pouria@unityfinance.app")}
                >
                  Pouria
                </button>
                <button
                  className="rounded-2xl bg-white px-4 py-4 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200"
                  onClick={() => submitLogin("darling@unityfinance.app")}
                >
                  My Darling 💖
                </button>
              </div>
            </div>

            <p className="mt-6 text-center text-xs text-slate-400">
              {APP_NAME} does not allow public signup. Access is limited to the shared partnership.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
