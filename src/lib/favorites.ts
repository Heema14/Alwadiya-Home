"use client";

import { useSyncExternalStore } from "react";

// المفضلة محفوظة بمتصفح الزائر فقط (localStorage): ما في حساب ولا بيانات شخصية على السيرفر.
const KEY = "alwadiya_favorites";
const EVENT = "alwadiya:favorites";
const MAX_FAVORITES = 100;
const EMPTY: readonly number[] = [];

// نسخة بالذاكرة: إذا المتصفح منع التخزين (تصفح خاص مثلاً) بتضل المفضلة شغالة لحد ما يتسكر التبويب
let memoryRaw = "[]";
let cache: { raw: string; ids: readonly number[] } = { raw: "[]", ids: EMPTY };

function readRaw() {
  try {
    return window.localStorage.getItem(KEY) ?? memoryRaw;
  } catch {
    return memoryRaw;
  }
}

function parse(raw: string): readonly number[] {
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return EMPTY;
    const ids = value.filter((v): v is number => Number.isInteger(v) && v > 0);
    return [...new Set(ids)].slice(-MAX_FAVORITES);
  } catch {
    return EMPTY;
  }
}

// لازم يرجّع نفس المصفوفة طالما ما تغيّر المحتوى، وإلا React بيعمل إعادة رسم لا نهائية
function getSnapshot(): readonly number[] {
  const raw = readRaw();
  if (raw !== cache.raw) cache = { raw, ids: parse(raw) };
  return cache.ids;
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) onChange(); // تغيير من تبويب ثاني
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, onChange);
  };
}

function write(ids: readonly number[]) {
  const raw = JSON.stringify(ids);
  memoryRaw = raw;
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // التخزين غير متاح: بنكتفي بنسخة الذاكرة
  }
  window.dispatchEvent(new Event(EVENT));
}

export function useFavorites() {
  const ids = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);

  return {
    ids,
    count: ids.length,
    has: (id: number) => ids.includes(id),
    // الجديد بيروح لآخر المصفوفة، وصفحة المفضلة بتعرضه أول
    toggle: (id: number) => write(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id].slice(-MAX_FAVORITES)),
    remove: (ids_: number[]) => write(ids.filter((x) => !ids_.includes(x))),
    clear: () => write([]),
  };
}
