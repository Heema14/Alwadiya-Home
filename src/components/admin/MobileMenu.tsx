"use client";

import { useState } from "react";
import { AdminNav } from "./AdminNav";
import { Icon } from "./icons";

// قائمة الموبايل: زر بالشريط العلوي بيفتح نفس قائمة الشريط الجانبي
export function MobileMenu({ logoutButton }: { logoutButton: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
        aria-expanded={open}
        className="rounded-lg p-2 text-white hover:bg-white/10"
      >
        <Icon name={open ? "close" : "menu"} className="h-6 w-6" />
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-30 border-t border-white/10 bg-ink px-4 pb-5 pt-3 shadow-xl">
          <AdminNav onNavigate={() => setOpen(false)} />
          <div className="mt-3">{logoutButton}</div>
        </div>
      )}
    </>
  );
}
