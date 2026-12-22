"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { login, type LoginState } from "@/app/admin/actions";

function SubmitButton() {
  // pending = الطلب قيد الإرسال، بنعطل الزر عشان ما ينضغط مرتين
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="cursor-pointer w-full rounded-xl bg-ink py-3 font-bold text-gold-light transition hover:bg-charcoal disabled:opacity-60"
    >
      {pending ? "جاري الدخول..." : "تسجيل الدخول"}
    </button>
  );
}

const input =
  "mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3 text-left outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30";

export function LoginForm() {
  const [state, formAction] = useActionState<LoginState, FormData>(login, null);
  const [show, setShow] = useState(false);

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </p>
      )}

      <label className="block text-sm font-medium">
        البريد الإلكتروني
        <input
          name="email"
          type="email"
          dir="ltr"
          required
          autoComplete="username"
          placeholder="name@example.com"
          className={input}
        />
      </label>

      <label className="block text-sm font-medium">
        كلمة السر
        <span className="relative block">
          <input
            name="password"
            type={show ? "text" : "password"}
            dir="ltr"
            required
            placeholder="••••••••"
            autoComplete="current-password"
            className={`${input} pe-12`}
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? "إخفاء كلمة السر" : "إظهار كلمة السر"}
            className="cursor-pointer absolute inset-s-3 top-1/2 mt-0.5 -translate-y-1/2 text-ink/40 hover:text-ink"
          >
            {show ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.3 2.3-2.6 3.4M6.2 6.2C4.2 7.5 3 9.2 2.5 12c.9 2.5 4.5 7 9.5 7 1.1 0 2.2-.2 3.2-.6" /></svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" /><circle cx="12" cy="12" r="2.5" /></svg>
            )}
          </button>
        </span>
      </label>

      <SubmitButton />
    </form>
  );
}
