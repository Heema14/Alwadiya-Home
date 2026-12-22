"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { login, type LoginState } from "@/app/admin/actions";
import { Icon } from "./icons";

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
            <Icon name="eye" />
          </button>
        </span>
      </label>

      <SubmitButton />
    </form>
  );
}
