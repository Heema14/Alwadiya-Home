import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ink px-4 text-center text-white">
      <p className="text-6xl font-bold text-gold">404</p>
      <h1 className="mt-4 text-2xl font-bold">الصفحة أو العرض غير موجود</h1>
      <p className="mt-2 text-white/60">يمكن العرض انباع أو انحذف.</p>
      <Link
        href="/#listings"
        className="mt-8 rounded-full bg-gold px-7 py-3 font-bold text-ink hover:bg-gold-light"
      >
        تصفح العروض
      </Link>
    </main>
  );
}
