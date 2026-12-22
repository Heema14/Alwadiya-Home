"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { changeAdminPassword, type PasswordState } from "@/app/admin/password-actions";

const field = "mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3 text-left outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="rounded-full bg-ink px-7 py-3 font-bold text-gold-light transition hover:bg-charcoal disabled:cursor-wait disabled:opacity-60 cursor-pointer">
      {pending ? "جارٍ التحقق والتغيير…" : "تغيير كلمة المرور"}
    </button>
  );
}

function VisibilityButton({ visible, onToggle, label }: { visible: boolean; onToggle: () => void; label: string }) {
  return (
    <button type="button" onClick={onToggle} aria-label={`${visible ? "إخفاء" : "إظهار"} ${label}`} className="absolute inset-e-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-ink/50 transition hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
      {visible ? (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.3 2.3-2.6 3.4M6.2 6.2C4.2 7.5 3 9.2 2.5 12c.9 2.5 4.5 7 9.5 7 1.1 0 2.2-.2 3.2-.6" /></svg>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" /><circle cx="12" cy="12" r="2.5" /></svg>
      )}
    </button>
  );
}

export function ChangePasswordForm() {
  const [state, action] = useActionState<PasswordState, FormData>(changeAdminPassword, null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [touched, setTouched] = useState({ current: false, next: false, confirm: false });

  const missingComplexity = newPassword && (
    !/[a-z]/.test(newPassword) || !/[A-Z]/.test(newPassword) || !/\d/.test(newPassword) || !/[^A-Za-z0-9]/.test(newPassword)
  );
  const currentError = touched.current && !currentPassword ? "أدخل كلمة المرور الحالية." : "";
  const newError = touched.next
    ? newPassword.length < 8
      ? "كلمة المرور يجب أن تحتوي على 8 خانات على الأقل."
      : missingComplexity
        ? "أضف حرفاً كبيراً وصغيراً ورقماً ورمزاً واحداً على الأقل."
        : newPassword === currentPassword
          ? "اختر كلمة مرور مختلفة عن الحالية."
          : ""
    : "";
  const confirmError = touched.confirm && confirmPassword !== newPassword ? "كلمتا المرور غير متطابقتين." : "";
  const errorClass = "mt-1.5 block text-xs font-medium text-red-700";

  return (
    <form action={action} className="space-y-5">
      <p className="text-sm leading-6 text-ink/60">لحماية الحساب، أدخل كلمة المرور الحالية أولاً. بعد نجاح التغيير تُنهى جلسات الإدارة الأخرى.</p>
      {state?.error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}
      {state?.changed && (
        <p role="status" className={`rounded-xl border px-4 py-3 text-sm ${state.sessionsWarning ? "border-amber-200 bg-amber-50 text-amber-800" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
          تم تغيير كلمة المرور بنجاح.{state.sessionsWarning ? " تعذر إنهاء الجلسات الأخرى تلقائياً؛ راجعها من Supabase Auth." : " تم إنهاء جلسات الإدارة الأخرى."}
        </p>
      )}

      <label className="block text-sm font-medium">كلمة المرور الحالية
        <span className="relative block">
          <input name="currentPassword" type={showCurrent ? "text" : "password"} autoComplete="current-password" value={currentPassword} onBlur={() => setTouched((value) => ({ ...value, current: true }))} onChange={(event) => { setCurrentPassword(event.target.value); setTouched((value) => ({ ...value, current: true })); }} required maxLength={128} aria-invalid={Boolean(currentError)} className={`${field} pe-12`} />
          <VisibilityButton visible={showCurrent} onToggle={() => setShowCurrent((value) => !value)} label="كلمة المرور الحالية" />
        </span>
        {currentError && <span className={errorClass}>{currentError}</span>}
      </label>

      <label className="block text-sm font-medium">كلمة المرور الجديدة
        <span className="relative block">
          <input name="newPassword" type={showNew ? "text" : "password"} autoComplete="new-password" value={newPassword} onBlur={() => setTouched((value) => ({ ...value, next: true }))} onChange={(event) => { setNewPassword(event.target.value); setTouched((value) => ({ ...value, next: true })); }} minLength={8} maxLength={128} required aria-invalid={Boolean(newError)} aria-describedby="new-password-guidance" className={`${field} pe-12`} />
          <VisibilityButton visible={showNew} onToggle={() => setShowNew((value) => !value)} label="كلمة المرور الجديدة" />
        </span>
        {newError ? <span className={errorClass}>{newError}</span> : <span id="new-password-guidance" className="mt-1.5 block text-xs font-normal leading-5 text-ink/50">8 خانات على الأقل، مع حرف كبير وصغير ورقم ورمز.</span>}
      </label>

      <label className="block text-sm font-medium">تأكيد كلمة المرور الجديدة
        <input name="confirmPassword" type="password" autoComplete="new-password" value={confirmPassword} onBlur={() => setTouched((value) => ({ ...value, confirm: true }))} onChange={(event) => { setConfirmPassword(event.target.value); setTouched((value) => ({ ...value, confirm: true })); }} minLength={8} maxLength={128} required aria-invalid={Boolean(confirmError)} className={field} />
        {confirmError && <span className={errorClass}>{confirmError}</span>}
      </label>
      <Submit />
    </form>
  );
}
