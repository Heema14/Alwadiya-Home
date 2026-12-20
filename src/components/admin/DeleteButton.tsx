"use client";

import { deleteListing } from "@/app/admin/listing-actions";
import { Icon } from "./icons";

export function DeleteButton({ id, title }: { id: number; title: string }) {
  return (
    <form
      action={deleteListing}
      // تأكيد قبل الحذف: الحذف نهائي وبيمسح الصور كمان
      onSubmit={(e) => {
        if (!confirm(`حذف العرض "${title}" نهائياً مع كل صوره؟`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        aria-label="حذف العرض"
        title="حذف"
        className="rounded-lg p-2 text-ink/40 transition hover:bg-red-50 hover:text-red-600"
      >
        <Icon name="trash" className="h-5 w-5" />
      </button>
    </form>
  );
}
