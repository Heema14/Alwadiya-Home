import Image from "next/image";
import Link from "next/link";
import {
  OFFICES,
  displayWhatsapp,
  whatsappLink,
  type Contact,
} from "@/lib/contact";
import { TrackedWhatsAppLink } from "./TrackedWhatsAppLink";

export function Footer({ contact }: { contact: Contact }) {
  return (
    <footer id="contact" className="border-t border-gold/20 bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <Image src="/logo.webp" alt="" width={48} height={51} />
            <span className="text-xl font-bold text-gold-light">
              الوادية هوم
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/60">
            استثمار، تسويق عقاري، مقاولات، واستشارات هندسية.
          </p>
          <Link
            href="/sell"
            className="mt-5 me-3 inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-sm font-bold text-ink transition hover:bg-gold-light"
          >
            اعرض عقارك معنا
          </Link>
          <Link
            href="/admin/login"
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/30 px-4 py-2 text-sm font-medium text-gold-light transition hover:border-gold hover:bg-gold/10"
          >
            <span aria-hidden="true">●</span>
            لوحة التحكم
          </Link>
        </div>

        <div>
          <h3 className="font-bold text-gold-light">مكاتبنا</h3>
          <ul className="mt-4 space-y-4 text-sm text-white/75">
            {OFFICES.map((o) => (
              <li key={o.name}>
                <span className="block font-bold text-white">{o.name}</span>
                {o.address}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-bold text-gold-light">تواصل معنا</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <TrackedWhatsAppLink
                source="footer"
                href={whatsappLink(contact.whatsapp, "السلام عليكم")}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/75 hover:text-gold-light"
              >
                واتساب واتصال:{" "}
                <span dir="ltr">{displayWhatsapp(contact.whatsapp)}</span>
              </TrackedWhatsAppLink>
            </li>
            <li>
              <a
                href={`tel:${contact.phone.replace(/\s/g, "")}`}
                className="text-white/75 hover:text-gold-light"
              >
                اتصال فقط: <span dir="ltr">{contact.phone}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs text-white/40">
        © الوادية هوم. جميع الحقوق محفوظة.
      </p>
    </footer>
  );
}
