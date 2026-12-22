import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "@/components/admin/LoginForm";

type LoginPageProps = { searchParams: Promise<{ expired?: string }> };

export const metadata: Metadata = {
  title: "تسجيل الدخول | الوادية هوم",
  robots: { index: false, follow: false },
};

// إذا الأدمن مسجل دخول أصلاً بنرجعه للوحة. بنفحص بمكون منفصل عشان باقي الصفحة تظهر فوراً
async function AlreadySignedIn() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (data.user) redirect("/admin");
  return null;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { expired } = await searchParams;
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative flex flex-col items-center justify-center overflow-hidden bg-ink px-6 py-12 text-center text-white lg:py-0">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(201,161,74,0.22),transparent_55%)]" />
        <div className="relative">
          <Image
            src="/logo.webp"
            alt="شعار الوادية هوم"
            width={150}
            height={160}
            priority
            className="mx-auto h-28 w-auto lg:h-40"
          />
          <h1 className="mt-6 text-2xl font-bold text-gold-light lg:text-3xl">
            الوادية هوم
          </h1>
          <p className="mt-2 text-white/60">لوحة إدارة العروض</p>
        </div>
      </section>

      <section className="flex items-center justify-center bg-cream px-6 py-12">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-bold">تسجيل الدخول</h2>
          <p className="mt-1 text-sm text-ink/60">للمسؤولين فقط</p>

          {expired === "1" && (
            <p role="status" className="mt-4 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm leading-6 text-ink/75">
              انتهت الجلسة بسبب عدم وجود نشاط لمدة 10 دقائق. سجّل الدخول للمتابعة.
            </p>
          )}

          <div className="mt-8">
            <LoginForm />
          </div>

          <Link
            href="/"
            className="mt-8 block text-center text-sm text-ink/50 hover:text-gold"
          >
            ← العودة للموقع
          </Link>
        </div>
      </section>

      <Suspense fallback={null}>
        <AlreadySignedIn />
      </Suspense>
    </main>
  );
}
