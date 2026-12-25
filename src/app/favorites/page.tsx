import type { Metadata } from "next";
import { Suspense } from "react";
import { getContact } from "@/lib/data";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FavoritesList } from "@/components/FavoritesList";
import { DEFAULT_CONTACT } from "@/lib/contact";

// صفحة شخصية (بتعتمد على متصفح الزائر)، فما لازم تنأرشف
export const metadata: Metadata = {
  title: "المفضلة | الوادية هوم",
  robots: { index: false, follow: true },
};

async function FavoritesContent() {
  const contact = await getContact();

  return (
    <>
      <Header contact={contact} />
      <main className="min-h-[65vh] bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <h1 className="text-3xl font-bold">العروض المحفوظة</h1>
          <p className="mt-2 mb-8 text-sm text-ink/60">
            محفوظة على هذا الجهاز والمتصفح فقط، ما بتنتقل لجهاز ثاني ولا بتنحفظ عندنا.
          </p>
          <FavoritesList whatsapp={contact.whatsapp} />
        </div>
      </main>
      <Footer contact={contact} />
    </>
  );
}

export default function FavoritesPage() {
  return (
    <Suspense
      fallback={
        <>
          <Header contact={DEFAULT_CONTACT} />
          <main className="grid min-h-[65vh] place-items-center bg-cream px-4 text-sm text-ink/60">جاري التحميل...</main>
        </>
      }
    >
      <FavoritesContent />
    </Suspense>
  );
}
