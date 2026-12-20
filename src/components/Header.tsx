import Image from "next/image";
import Link from "next/link";
import { whatsappLink, type Contact } from "@/lib/contact";

export function Header({ contact }: { contact: Contact }) {
  return (
    <header className="sticky top-0 z-40 border-b border-gold/20 bg-ink/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/logo.webp" alt="شعار الوادية هوم" width={44} height={47} priority />
          <span className="text-lg font-bold text-gold-light">الوادية هوم</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-white/80 md:flex">
          <Link href="/listings" className="hover:text-gold-light">العروض</Link>
          <Link href="/#services" className="hover:text-gold-light">خدماتنا</Link>
          <Link href="/#contact" className="hover:text-gold-light">تواصل معنا</Link>
        </nav>

        <a
          href={whatsappLink(contact.whatsapp, "السلام عليكم، أرغب بالاستفسار عن العقارات المتاحة.")}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-gold px-5 py-2 text-sm font-bold text-ink transition hover:bg-gold-light"
        >
          واتساب
        </a>
      </div>
    </header>
  );
}
