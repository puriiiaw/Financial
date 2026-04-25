import type { Metadata } from "next";
import { cookies } from "next/headers";

import "./globals.css";

import { AUTH_COOKIE } from "@/lib/constants";
import { FinanceProvider } from "@/providers/finance-provider";

export const metadata: Metadata = {
  title: "UnityFinance",
  description: "Shared finance, budgets, recurring bills, and couple goal tracking.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const initialUserId = cookieStore.get(AUTH_COOKIE)?.value as
    | "pouria"
    | "my-darling"
    | undefined;

  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <FinanceProvider initialUserId={initialUserId}>{children}</FinanceProvider>
      </body>
    </html>
  );
}
