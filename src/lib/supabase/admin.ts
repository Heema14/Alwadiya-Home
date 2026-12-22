import { redirect } from "next/navigation";
import { createClient } from "./server";
import { cookies } from "next/headers";

const ADMIN_IDLE_TIMEOUT_MS = 10 * 60 * 1000;
const ADMIN_ACTIVITY_COOKIE = "alwadiya_admin_activity";

// الـ Server Actions عنوانها عام: أي حدا بيقدر يناديها بطلب HTTP حتى بدون ما يفتح اللوحة.
// فكل action لازم تبدأ بهاد الفحص، وهو بيرجّع اتصال Supabase بجلسة الأدمن.
export async function requireAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");

  const cookieStore = await cookies();
  const lastActivity = Number(cookieStore.get(ADMIN_ACTIVITY_COOKIE)?.value);
  if (!Number.isFinite(lastActivity) || Date.now() - lastActivity >= ADMIN_IDLE_TIMEOUT_MS) {
    await supabase.auth.signOut();
    cookieStore.delete(ADMIN_ACTIVITY_COOKIE);
    redirect("/admin/login?expired=1");
  }

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login");

  return supabase;
}
