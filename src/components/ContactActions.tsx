"use client";

import { useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { saveInquiry } from "@/app/inquiry-actions";
import { whatsappLink, type Contact } from "@/lib/contact";
import { trackWhatsAppClick } from "@/lib/whatsapp-tracking";

type Props = { contact: Contact; id: number; title: string; compact?: boolean };

export function ContactActions({ contact, id, title, compact = false }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [whatsAppUrl, setWhatsAppUrl] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const pad = compact ? "px-5 py-2 text-sm" : "py-3";

  async function submitInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    setError("");

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanDetails = details.trim();
    const message = [
      "السلام عليكم، أرغب بالاستفسار عن عقار.",
      `الاسم: ${cleanName}`,
      `رقم التواصل: ${cleanPhone}`,
      `رقم العرض: ${id}`,
      `العقار: ${title}`,
      cleanDetails ? `تفاصيل إضافية: ${cleanDetails}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    const url = whatsappLink(contact.whatsapp, message);

    // افتح نافذة متزامناً مع نقرة المستخدم حتى لا يمنعها المتصفح بعد انتظار الحفظ.
    const popup = window.open("about:blank", "_blank");
    if (popup) popup.opener = null;

    setIsSaving(true);
    const result = await saveInquiry({ listingId: id, name: cleanName, phone: cleanPhone, note: cleanDetails });
    setIsSaving(false);

    if ("error" in result) {
      popup?.close();
      setError(result.error);
      return;
    }

    setSaved(true);
    setWhatsAppUrl(url);
    void trackWhatsAppClick("listing", id); // بدون انتظار: ما بنأخر فتح الواتس
    if (popup) popup.location.href = url;
    else setError("تم حفظ استفسارك. اضغط زر فتح واتساب للمتابعة.");
  }

  if (compact) {
    return (
      <>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={`tel:${contact.phone.replace(/\s/g, "")}`}
            aria-label="اتصال بالشركة"
            className="grid h-11 min-w-11 place-items-center rounded-full border border-ink/15 bg-white px-3 text-sm font-bold text-ink shadow-sm transition hover:bg-ink/5"
          >
            <span aria-hidden="true">☎</span>
          </a>
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="h-11 rounded-full bg-gold px-4 text-sm font-bold text-ink shadow-sm transition hover:bg-gold-light sm:px-5 cursor-pointer"
          >
            استفسر عبر واتساب
          </button>
        </div>

        {formOpen &&
          // portal: الشريط السفلي فيه backdrop-blur وهاد بيحبس أي عنصر fixed جواه، فبنرسم النافذة برا
          createPortal(
          <div className="fixed inset-0 z-60 flex items-end justify-center bg-ink/55 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}>
            <section role="dialog" aria-modal="true" aria-labelledby="inquiry-dialog-title" className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-cream p-5 shadow-2xl sm:rounded-3xl sm:p-7">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-gold">العرض رقم {id}</p>
                  <h2 id="inquiry-dialog-title" className="mt-1 text-xl font-bold">استفسر عن العقار</h2>
                  <p className="mt-1 line-clamp-1 text-sm text-ink/60">{title}</p>
                </div>
                <button type="button" onClick={() => setFormOpen(false)} aria-label="إغلاق نافذة الاستفسار" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-white text-xl">×</button>
              </div>
              <form onSubmit={submitInquiry} className="flex flex-col gap-3">
                <label className="block text-sm font-medium text-ink">اسمك <span className="text-red-600">(إجباري)</span>
                  <input name="name" type="text" autoComplete="name" minLength={2} maxLength={80} required value={name} onChange={(event) => setName(event.target.value)} placeholder="اكتب اسمك" className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/20" />
                </label>
                <label className="block text-sm font-medium text-ink">رقم هاتفك <span className="text-red-600">(إجباري)</span>
                  <input name="phone" type="tel" autoComplete="tel" inputMode="tel" minLength={7} maxLength={20} required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="مثال: 0599 123 456" className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/20" />
                </label>
                <label className="block text-sm font-medium text-ink">تفاصيل إضافية <span className="text-ink/50">(اختياري)</span>
                  <textarea name="details" rows={2} maxLength={500} value={details} onChange={(event) => setDetails(event.target.value)} placeholder="اكتب سؤالك عن العقار" className="mt-1 w-full resize-y rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/20" />
                </label>
                <p className="text-xs leading-5 text-ink/55">سنحفظ استفسارك، ثم نفتح واتساب برسالة جاهزة لتراجعها وترسلها.</p>
                {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
                {saved && whatsAppUrl && <p role="status" className="rounded-xl bg-gold/10 p-3 text-xs leading-5 text-ink/70">تم حفظ الاستفسار. أرسل الرسالة من واتساب لإيصالها للشركة.</p>}
                <button type="submit" disabled={isSaving || saved} className="mt-1 rounded-full bg-gold px-5 py-3 font-bold text-ink transition hover:bg-gold-light disabled:opacity-60">
                  {isSaving ? "جارٍ حفظ الاستفسار…" : saved ? "تم الحفظ ✓" : "حفظ الاستفسار وفتح واتساب"}
                </button>
              </form>
            </section>
          </div>,
            document.body,
          )}
      </>
    );
  }

  return (
    <div className={compact ? "flex flex-col gap-2" : "flex flex-col gap-3"}>
      <form onSubmit={submitInquiry} className="flex flex-col gap-3">
        <label className="block text-sm font-medium text-ink">
          اسمك <span className="text-red-600">(إجباري)</span>
          <input
            name="name"
            type="text"
            autoComplete="name"
            minLength={2}
            maxLength={80}
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="اكتب اسمك"
            className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
          />
        </label>

        <label className="block text-sm font-medium text-ink">
          رقم هاتفك <span className="text-red-600">(إجباري)</span>
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            minLength={7}
            maxLength={20}
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="مثال: 0599 123 456"
            className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
          />
        </label>

        <label className="block text-sm font-medium text-ink">
          تفاصيل إضافية <span className="text-ink/50">(اختياري)</span>
          <textarea
            name="details"
            rows={compact ? 2 : 3}
            maxLength={500}
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            placeholder="مثلاً، الوقت المناسب للتواصل أو سؤالك عن العقار"
            className="mt-1 w-full resize-y rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
          />
        </label>

        <p className="text-xs leading-5 text-ink/55">
          سنحفظ بياناتك مع استفسار العقار لتتمكن الشركة من متابعته، ثم نفتح واتساب برسالة جاهزة لك.
        </p>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={isSaving || saved}
          className={`cursor-pointer rounded-full bg-gold text-center font-bold text-ink transition hover:bg-gold-light disabled:cursor-wait disabled:opacity-70 ${pad}`}
        >
          {isSaving ? "جارٍ حفظ الاستفسار…" : saved ? "تم حفظ الاستفسار ✓" : compact ? "أرسل واتساب" : "احفظ الاستفسار وافتح واتساب"}
        </button>
      </form>

      {saved && whatsAppUrl && (
        <div role="status" className="rounded-xl bg-gold/10 px-3 py-2 text-xs leading-5 text-ink/70">
          تم حفظ استفسارك في الموقع. راجع الرسالة واضغط إرسال داخل واتساب لإيصالها للشركة.
          <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-bold text-ink underline underline-offset-2">
            فتح واتساب وإرسال الرسالة
          </a>
        </div>
      )}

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
