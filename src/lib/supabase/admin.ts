import { redirect } from "next/navigation";
import { createClient } from "./server";

// الـ Server Actions عنوانها عام: أي حدا بيقدر يناديها بطلب HTTP حتى بدون ما يفتح اللوحة.
// فكل action لازم تبدأ بهاد الفحص، وهو بيرجّع اتصال Supabase بجلسة الأدمن.
export async function requireAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login");

  return supabase;
}
