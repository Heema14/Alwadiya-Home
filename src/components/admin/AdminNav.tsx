"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icons";

// match = متى بنعتبر هالرابط "الصفحة الحالية" (مثلاً صفحة تعديل عرض بتضيء "العروض")
const items: { href: string; label: string; icon: IconName; match: (p: string) => boolean }[] = [
  { href: "/admin", label: "لوحة التحكم", icon: "dashboard", match: (p) => p === "/admin" },
  {
    href: "/admin/listings",
    label: "العروض",
    icon: "list",
    match: (p) =>
      p.startsWith("/admin/listings") && p !== "/admin/listings/new" && !p.startsWith("/admin/listings/archive"),
  },
  { href: "/admin/listings/archive", label: "الأرشيف", icon: "archive", match: (p) => p.startsWith("/admin/listings/archive") },
  { href: "/admin/inquiries", label: "الاستفسارات", icon: "message", match: (p) => p.startsWith("/admin/inquiries") },
  { href: "/admin/submissions", label: "طلبات العرض", icon: "tag", match: (p) => p.startsWith("/admin/submissions") },
  { href: "/admin/stats", label: "الإحصائيات", icon: "chart", match: (p) => p.startsWith("/admin/stats") },
  { href: "/admin/faqs", label: "الأسئلة الشائعة", icon: "message", match: (p) => p.startsWith("/admin/faqs") },
  { href: "/admin/listings/new", label: "إضافة عرض", icon: "plus", match: (p) => p === "/admin/listings/new" },
  { href: "/admin/settings", label: "الإعدادات", icon: "settings", match: (p) => p === "/admin/settings" },
];

export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active = item.match(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${active ? "bg-gold/15 text-gold-light" : "text-white/75 hover:bg-white/5 hover:text-white"
              }`}
          >
            <Icon name={item.icon} />
            {item.label}
          </Link>
        );
      })}

      <Link
        href="/"
        target="_blank"
        className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-sm text-white/75 transition hover:bg-white/5 hover:text-white"
      >
        <Icon name="globe" />
        عرض الموقع
      </Link>
    </nav>
  );
}
