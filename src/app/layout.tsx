import type { Metadata } from "next";
import { Tajawal } from "next/font/google";
import { BackToTop } from "@/components/BackToTop";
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
        {children}
        <BackToTop />
      </body>
    </html>
  );
}
