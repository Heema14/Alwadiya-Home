"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error: string } | null;

const ADMIN_IDLE_TIMEOUT_MS = 10 * 60 * 1000;
const ADMIN_ACTIVITY_COOKIE = "alwadiya_admin_activity";

export async function checkAdminIdleSession() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { expired: true };

  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const lastActivity = Number(cookieStore.get(ADMIN_ACTIVITY_COOKIE)?.value);
  if (!Number.isFinite(lastActivity) || Date.now() - lastActivity >= ADMIN_IDLE_TIMEOUT_MS) {
    await supabase.auth.signOut();
    cookieStore.delete(ADMIN_ACTIVITY_COOKIE);
    return { expired: true };
  }

  return { expired: false };
}

export async function touchAdminActivity() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;

  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_ACTIVITY_COOKIE, String(Date.now()), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: 60 * 60 * 24,
  });
}

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "اكتب البريد وكلمة السر." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  // رسالة وحدة لكل الأخطاء: ما بنقول إذا الإيميل موجود ولا لأ
  if (error) {
    console.error("login failed:", error.message);
    return { error: "البريد أو كلمة السر غير صحيحة." };
  }

  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_ACTIVITY_COOKIE, String(Date.now()), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: 60 * 60 * 24,
  });

  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_ACTIVITY_COOKIE);
  redirect("/admin/login");
}
