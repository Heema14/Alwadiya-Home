import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// اتصال Supabase لصفحات الأدمن: بيقرأ جلسة الدخول من الكوكيز.
// الاتصال العادي (lib/supabase.ts) للزوار بدون جلسة، وما بنستخدمه هون.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(list) {
          // من صفحة (Server Component) الكتابة بالكوكيز ممنوعة، والـ proxy هو اللي بيجدد الجلسة
          try {
            list.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, { ...options, httpOnly: true, secure: process.env.NODE_ENV === "production" }),
            );
          } catch {}
        },
      },
    },
  );
}
