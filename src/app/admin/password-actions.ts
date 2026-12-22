"use server";

import { requireAdmin } from "@/lib/supabase/admin";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type PasswordState = {
  error?: string;
  changed?: boolean;
  sessionsWarning?: boolean;
} | null;

export async function changeAdminPassword(
  _previous: PasswordState,
  formData: FormData,
): Promise<PasswordState> {
  const supabase = await requireAdmin();
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!currentPassword)
    return { error: "أدخل كلمة المرور الحالية لإثبات هويتك." };
  if (newPassword.length < 8 || newPassword.length > 128)
    return { error: "كلمة المرور الجديدة يجب أن تكون 8 حرفاً على الأقل." };
  if (
    !/[a-z]/.test(newPassword) ||
    !/[A-Z]/.test(newPassword) ||
    !/\d/.test(newPassword) ||
    !/[^A-Za-z0-9]/.test(newPassword)
  ) {
    return {
      error:
        "استخدم حرفاً كبيراً وحرفاً صغيراً ورقماً ورمزاً واحداً على الأقل.",
    };
  }
  if (newPassword !== confirmPassword)
    return { error: "تأكيد كلمة المرور الجديدة غير مطابق." };
  const { data: userResult } = await supabase.auth.getUser();
  const email = userResult.user?.email;
  const userId = userResult.user?.id;
  if (!email || !userId) return { error: "انتهت جلسة الدخول. سجّل الدخول مجدداً." };

  // Verify credentials in a separate, non-persistent client so a bad current password
  // is rejected even if the Auth project has not enabled current-password enforcement.
  const verifier = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } },
  );
  const { data: verified, error: verifyError } = await verifier.auth.signInWithPassword({
    email,
    password: currentPassword,
  });
  await verifier.auth.signOut({ scope: "local" });
  if (verifyError || verified.user?.id !== userId) {
    return { error: "كلمة المرور الحالية غير صحيحة. لم يتم تغيير كلمة المرور." };
  }
  if (newPassword === currentPassword)
    return { error: "كلمة المرور الجديدة مطابقة للحالية. اختر كلمة مرور مختلفة." };

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
    current_password: currentPassword,
  });

  if (error) {
    console.error("change admin password:", error.message);
    return {
      error:
        "تعذر تغيير كلمة المرور. تحقق من كلمة المرور الحالية وقوة الجديدة ثم حاول مرة أخرى.",
    };
  }

  const { error: sessionsError } = await supabase.auth.signOut({ scope: "global" });
  if (sessionsError) {
    console.error("revoke admin sessions:", sessionsError.message);
    await supabase.auth.signOut({ scope: "local" });
  }
  const cookieStore = await cookies();
  cookieStore.delete("alwadiya_admin_activity");
  redirect(sessionsError ? "/admin/login?password_changed=1&sessions_warning=1" : "/admin/login?password_changed=1");
}
