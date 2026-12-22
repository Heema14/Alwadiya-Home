"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { deleteFaq, saveFaqs, type FaqDraft } from "@/app/admin/faq-actions";
import { Icon } from "./icons";

const field = "mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30";

export function FaqEditor({ initialItems }: { initialItems: FaqDraft[] }) {
  const [items, setItems] = useState<FaqDraft[]>([
    ...initialItems,
    { id: null, question: "", answer: "", sort_order: initialItems.length + 1 },
  ]);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [isSaving, startSave] = useTransition();
  const [isDeleting, startDelete] = useTransition();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirmId === null) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDeleting) setConfirmId(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    cancelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      previousFocus?.focus();
    };
  }, [confirmId, isDeleting]);

  function updateItem(index: number, changes: Partial<FaqDraft>) {
    setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...changes } : item));
    setSaved(false);
    setError("");
  }

  function save() {
    setError("");
    startSave(async () => {
      const result = await saveFaqs(items);
      if (!result.saved) setError(result.error ?? "تعذر حفظ التعديلات.");
      else {
        setSaved(true);
        setItems([...result.items, { id: null, question: "", answer: "", sort_order: result.items.length + 1 }]);
      }
    });
  }

  function confirmDelete() {
    if (confirmId === null) return;
    const id = confirmId;
    startDelete(async () => {
      const result = await deleteFaq(id);
      if (result.error) setError(result.error);
      else {
        setItems((current) => current.filter((item) => item.id !== id));
        setConfirmId(null);
        setSaved(false);
      }
    });
  }

  return (
    <>
      <div className="space-y-4">
        {items.map((item, index) => {
          const isBlankNew = item.id === null && !item.question && !item.answer;
          return (
            <section key={item.id ?? "new-faq"} className="relative rounded-2xl bg-white p-5 pe-16 shadow-sm ring-1 ring-black/5 sm:p-6 sm:pe-16">
              {item.id !== null ? (
                <button
                  type="button"
                  onClick={() => { setError(""); setConfirmId(item.id); }}
                  aria-label={`حذف السؤال: ${item.question}`}
                  title="حذف السؤال"
                  className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-xl text-ink/45 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  <Icon name="trash" className="h-5 w-5" />
                </button>
              ) : (
                <span className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-xl bg-gold/15 text-lg font-bold text-ink" aria-hidden="true">＋</span>
              )}
              <p className="mb-4 text-xs font-bold text-gold">{isBlankNew ? "إضافة سؤال جديد" : `السؤال ${index + 1}`}</p>
              <div className="space-y-4">
                <label className="block text-sm font-medium">السؤال
                  <input value={item.question} onChange={(event) => updateItem(index, { question: event.target.value })} required={!isBlankNew || Boolean(item.answer)} minLength={5} maxLength={240} className={field} placeholder="اكتب السؤال هنا" />
                </label>
                <label className="block text-sm font-medium">الإجابة
                  <textarea value={item.answer} onChange={(event) => updateItem(index, { answer: event.target.value })} required={!isBlankNew || Boolean(item.question)} minLength={5} maxLength={2000} rows={3} className={`${field} resize-y`} placeholder="اكتب إجابة واضحة ومختصرة" />
                </label>
                <label className="block max-w-40 text-sm font-medium">ترتيب العرض
                  <input type="number" min={0} step={1} value={item.sort_order} onChange={(event) => updateItem(index, { sort_order: Number(event.target.value) })} className={field} />
                </label>
              </div>
            </section>
          );
        })}
      </div>

      {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {saved && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">تم حفظ جميع التعديلات.</p>}
      <div className="sticky bottom-3 z-20 mt-6 flex justify-end rounded-2xl border border-line bg-white/95 p-3 shadow-lg backdrop-blur">
        <button type="button" disabled={isSaving || isDeleting} onClick={save} className="rounded-full bg-ink px-7 py-3 font-bold text-gold-light transition hover:bg-charcoal disabled:cursor-wait disabled:opacity-60">
          {isSaving ? "جارٍ حفظ التعديلات…" : "حفظ التعديلات"}
        </button>
      </div>

      {confirmId !== null && (
        <div className="fixed inset-0 z-80 flex items-center justify-center bg-ink/55 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !isDeleting) setConfirmId(null); }}>
          <section role="alertdialog" aria-modal="true" aria-labelledby="delete-faq-title" aria-describedby="delete-faq-description" className="w-full max-w-md overflow-hidden rounded-3xl border border-red-100 bg-white shadow-2xl">
            <div className="p-6 sm:p-7">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-red-50 text-red-600"><Icon name="trash" className="h-6 w-6" /></span>
                <div>
                  <h2 id="delete-faq-title" className="text-lg font-bold">تأكيد حذف السؤال</h2>
                  <p id="delete-faq-description" className="mt-2 text-sm leading-6 text-ink/65">سيُحذف السؤال نهائياً من الصفحة. هل تريد المتابعة؟</p>
                </div>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-2 border-t border-line bg-[#faf9f6] p-4 sm:flex-row sm:justify-end">
              <button ref={cancelRef} type="button" disabled={isDeleting} onClick={() => setConfirmId(null)} className="rounded-full border border-ink/15 bg-white px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-ink/5 disabled:opacity-50">إلغاء</button>
              <button type="button" disabled={isDeleting} onClick={confirmDelete} className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-70">{isDeleting ? "جارٍ الحذف…" : "نعم، احذف السؤال"}</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
