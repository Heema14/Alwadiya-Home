import Image from "next/image";
import { logout } from "@/app/admin/actions";
import { AdminNav } from "./AdminNav";
import { MobileMenu } from "./MobileMenu";
import { Icon } from "./icons";
import { IdleTimeout } from "./IdleTimeout";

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
      <IdleTimeout />
      {/* ديسكتوب: شريط جانبي ثابت */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col justify-between bg-ink p-5 lg:flex">
        <div>
          <Brand />
          <div className="mt-8">
            <AdminNav />
          </div>
        </div>
        <div>
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold/15 text-gold-light">
              <Icon name="user" className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1 truncate text-xs text-white/65" dir="ltr">
              {email}
            </span>
          </div>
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
