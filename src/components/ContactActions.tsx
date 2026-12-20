import { whatsappLink, type Contact } from "@/lib/contact";

type Props = { contact: Contact; id: number; title: string; compact?: boolean };

// compact = صف أزرار صغير للشريط السفلي بالموبايل
export function ContactActions({ contact, id, title, compact = false }: Props) {
  const message = `السلام عليكم، بخصوص العرض رقم ${id}: ${title}. أرغب بمعرفة المزيد.`;
  const pad = compact ? "px-5 py-2 text-sm" : "py-3";

  return (
    <div className={compact ? "flex gap-2" : "flex flex-col gap-3"}>
      <a
        href={whatsappLink(contact.whatsapp, message)}
        target="_blank"
        rel="noopener noreferrer"
        className={`rounded-full bg-gold text-center font-bold text-ink transition hover:bg-gold-light ${pad}`}
      >
        {compact ? "واتساب" : "تواصل عبر واتساب"}
      </a>
      <a
        href={`tel:${contact.phone.replace(/\s/g, "")}`}
        aria-label="اتصال"
        className={`rounded-full border border-ink/20 text-center font-bold transition hover:bg-ink/5 ${pad}`}
      >
        {compact ? "اتصال" : <>اتصال: <span dir="ltr">{contact.phone}</span></>}
      </a>
    </div>
  );
}
