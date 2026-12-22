import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkAdminIdleSession, logout } from "@/app/admin/actions";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "لوحة التحكم | الوادية هوم",
  robots: { index: false, follow: false },
};

// الحارس: كل صفحة جوّا اللوحة بتمر من هون.
// 1) لازم يكون في جلسة دخول  2) لازم الحساب يكون مضاف بجدول admins (دالة is_admin بقاعدة البيانات)
async function AdminGate({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();

  // getUser بتسأل Supabase مباشرة فبتكون أأمن من قراءة الكوكي لحاله
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");

  const sessionStatus = await checkAdminIdleSession();
  if (sessionStatus.expired) redirect("/admin/login?expired=1");

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream px-4">
        <div className="max-w-md rounded-2xl border border-line bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold">هذا الحساب ليس مسؤولاً</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink/70">
            تم تسجيل الدخول بـ <span dir="ltr">{data.user.email}</span> لكن
            الحساب غير مضاف كمسؤول. اطلب من مدير الموقع إضافته.
          </p>
          <form action={logout} className="mt-6">
            <button className="rounded-full bg-ink px-6 py-2.5 text-sm font-bold text-gold-light hover:bg-charcoal">
              تسجيل الخروج
            </button>
          </form>
        </div>
      </main>
    );
  }

  return <AdminShell email={data.user.email ?? ""}>{children}</AdminShell>;
}

export default function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f3f0e8]" />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
