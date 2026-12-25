import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// بيشتغل قبل أي صفحة تحت /admin: بيجدد جلسة الدخول لما تقرب تخلص،
// وإلا الأدمن كان رح يطلع من اللوحة كل ساعة. الحماية الحقيقية بالحارس داخل layout اللوحة.
const ACTIVITY_COOKIE = "alwadiya_admin_activity";
const IDLE_LIMIT_MS = 10 * 60 * 1000;

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, {
              ...options,
              httpOnly: true,
              secure: process.env.NODE_ENV === "production",
            }),
          );
        },
      },
    },
  );

  const { data } = await supabase.auth.getUser();

  // انتهاء الجلسة بسبب الخمول: لازم يتفحص هون لأن الـ proxy هو المكان الوحيد (مع الـ Actions)
  // اللي بيسمح بتعديل الكوكيز. بالصفحات (Server Components) تعديل الكوكيز بيرمي خطأ.
  if (data.user && request.nextUrl.pathname !== "/admin/login") {
    const last = Number(request.cookies.get(ACTIVITY_COOKIE)?.value);
    if (!Number.isFinite(last) || Date.now() - last >= IDLE_LIMIT_MS) {
      await supabase.auth.signOut({ scope: "local" }); // خروج من هالجهاز فقط
      // 303 عشان حتى لو الطلب كان POST (Server Action) يرجع GET لصفحة الدخول
      const redirect = NextResponse.redirect(new URL("/admin/login?expired=1", request.url), 303);
      response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie)); // كوكيز الخروج
      redirect.cookies.delete(ACTIVITY_COOKIE);
      redirect.headers.set("Cache-Control", "private, no-store");
      return redirect;
    }
  }

  // صفحات الأدمن ما لازم تنخزن بأي كاش
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
