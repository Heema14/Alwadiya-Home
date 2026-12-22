import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// بيشتغل قبل أي صفحة تحت /admin: بيجدد جلسة الدخول لما تقرب تخلص،
// وإلا الأدمن كان رح يطلع من اللوحة كل ساعة. الحماية الحقيقية بالحارس داخل layout اللوحة.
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

  await supabase.auth.getUser();

  // صفحات الأدمن ما لازم تنخزن بأي كاش
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
