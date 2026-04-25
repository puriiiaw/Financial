import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { ALLOWED_USERS, AUTH_COOKIE } from "@/lib/constants";
import { getSupabaseServerClient } from "@/lib/supabase";

export async function POST(request: Request) {
  const { email, password } = (await request.json()) as {
    email?: string;
    password?: string;
  };

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const allowedUser = ALLOWED_USERS[normalizedEmail];

  if (!allowedUser) {
    return NextResponse.json(
      { error: "Access is limited to the two shared workspace members." },
      { status: 403 },
    );
  }

  const supabase = getSupabaseServerClient();

  if (supabase) {
    const result = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (result.error) {
      return NextResponse.json({ error: result.error.message }, { status: 401 });
    }
  }

  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE, allowedUser, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return NextResponse.json({ ok: true, userId: allowedUser });
}
