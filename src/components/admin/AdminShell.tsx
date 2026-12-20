import Image from "next/image";
import { logout } from "@/app/admin/actions";
import { AdminNav } from "./AdminNav";
import { MobileMenu } from "./MobileMenu";
import { Icon } from "./icons";

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <Image src="/logo.webp" alt="" width={38} height={40} />
      <div className="leading-tight">
        <p className="font-bold text-gold-light">الوادية هوم</p>
        <p className="text-xs text-white/50">لوحة التحكم</p>
      </div>
    </div>
  );
}

function LogoutButton() {
  return (
    <form action={logout}>
      <button
        type="submit"
        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/75 transition hover:bg-red-500/10 hover:text-red-300"
      >
        <Icon name="logout" />
        تسجيل الخروج
      </button>
    </form>
  );
}

export function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f3f0e8] lg:flex">
      {/* ديسكتوب: شريط جانبي ثابت */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col justify-between bg-ink p-5 lg:flex">
        <div>
          <Brand />
          <div className="mt-8">
            <AdminNav />
          </div>
        </div>
        <div>
          <p className="mb-2 truncate px-4 text-xs text-white/40" dir="ltr">
            {email}
          </p>
          <LogoutButton />
        </div>
      </aside>

      {/* موبايل: شريط علوي */}
      <header className="relative z-20 flex items-center justify-between bg-ink px-4 py-3 lg:hidden">
        <Brand />
        <MobileMenu logoutButton={<LogoutButton />} />
      </header>

      <div className="min-w-0 flex-1 px-4 py-8 lg:px-10 lg:py-10">{children}</div>
    </div>
  );
}
