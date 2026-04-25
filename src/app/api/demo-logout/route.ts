import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { AUTH_COOKIE } from "@/lib/constants";
import { getSupabaseServerClient } from "@/lib/supabase";

export async function POST() {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }

  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE);

  return NextResponse.json({ ok: true });
}
