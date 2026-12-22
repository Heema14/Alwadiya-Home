import type { Metadata } from "next";
import { Tajawal } from "next/font/google";
import { Suspense } from "react";
import { BackToTop } from "@/components/BackToTop";
import { NavigationProgress } from "@/components/NavigationProgress";
import "./globals.css";

const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "الوادية هوم",
  description: "عقارات وأراضي للبيع والإيجار في قطاع غزة",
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
