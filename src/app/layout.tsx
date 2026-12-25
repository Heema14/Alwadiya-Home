import type { Metadata } from "next";
import { Tajawal } from "next/font/google";
import { Suspense } from "react";
import { BackToTop } from "@/components/BackToTop";
import { NavigationProgress } from "@/components/NavigationProgress";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  // metadataBase: بدونها روابط صور المعاينة بتكون نسبية وما بتشتغل بالواتس والفيس
  metadataBase: new URL(SITE_URL),
  title: "الوادية هوم | عقارات وأراضي للبيع والإيجار في قطاع غزة",
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "ar_PS",
    images: [{ url: "/logo.webp", alt: SITE_NAME }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className={tajawal.className}>
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        {children}
        <BackToTop />
      </body>
    </html>
  );
}
