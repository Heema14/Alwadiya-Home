"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { compressImage, type CompressedImage } from "@/lib/compress-image";
import { BUCKET, thumbPath, thumbUrl } from "@/lib/images";
import { validateListing, type ListingInput } from "@/lib/listing-schema";
import {
  attachImages,
  createUploadTargets,
  saveListing,
} from "@/app/admin/listing-actions";
import {
  conditions,
  governorates,
  ownerships,
  propertyTypes,
  statuses,
} from "@/lib/labels";
import { googleMapsUrl, inBounds, parseCoordinates, type Coords } from "@/lib/geo";
import { Icon } from "./icons";

// Leaflet بيحتاج window، فبنحمّله بالمتصفح فقط وبس لما الأدمن يفتح الفورم
const LocationPicker = dynamic(() => import("./LocationPicker"), {
  ssr: false,
  loading: () => <div className="h-72 animate-pulse rounded-xl bg-cream" />,
});

const MAX_IMAGES = 12;

export type ListingFormInitial = Omit<ListingInput, "keep_image_ids">;
type ExistingImage = { id: number; path: string };
type NewImage = CompressedImage & { key: string };

export const emptyListing: ListingFormInitial = {
  title: "",
  description: "",
  deal_type: "sale",
  property_type: "",
  price: "",
  price_period: "month",
  area: "",
  area_unit: "m2",
  governorate: "",
  neighborhood: "",
  bedrooms: "",
  bathrooms: "",
  condition: "",
  ownership: "",
  ownership_note: "",
  status: "available",
  is_featured: false,
  latitude: "",
  longitude: "",
};

const field =
  "mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-2.5 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30";

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function Select({
  name,
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  name: string;
  label: string;
  value?: string;
  onChange?: (v: string) => void;
  options: Record<string, string>;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <select
        name={name}
        {...(onChange
          ? { value, onChange: (e) => onChange(e.target.value) }
          : { defaultValue: value ?? "" })}
        className={field}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {Object.entries(options).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ListingForm({
  id,
  initial = emptyListing,
  existingImages = [],
}: {
  id?: number;
  initial?: ListingFormInitial;
  existingImages?: ExistingImage[];
}) {
  const router = useRouter();

  // حالات بتغيّر شكل الفورم (حقول بتظهر وتختفي)
  const [dealType, setDealType] = useState(initial.deal_type);
  const [propertyType, setPropertyType] = useState(initial.property_type);
  const [ownership, setOwnership] = useState(initial.ownership);
  const [coords, setCoords] = useState<Coords | null>(() => {
    const lat = Number(initial.latitude);
    const lng = Number(initial.longitude);
    return initial.latitude !== "" && initial.longitude !== "" && Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
  });
  const [coordsText, setCoordsText] = useState("");
  const [coordsError, setCoordsError] = useState("");

  const [currentId, setCurrentId] = useState(id); // بعد أول حفظ ناجح بنعتبر العرض موجود (عشان إعادة المحاولة ما تكرر العرض)
  const [existing, setExisting] = useState(existingImages);
  const [added, setAdded] = useState<NewImage[]>([]);
  const [imageErrors, setImageErrors] = useState<string[]>([]);
  const [processing, setProcessing] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recoverId, setRecoverId] = useState<number | null>(null);

  const isLand = propertyType === "land";
  const total = existing.length + added.length;

  // تنظيف روابط المعاينة من الذاكرة لما نطلع من الصفحة
  const addedRef = useRef(added);
  useEffect(() => {
    addedRef.current = added;
  }, [added]);
  useEffect(
    () => () =>
      addedRef.current.forEach((a) => URL.revokeObjectURL(a.previewUrl)),
    [],
  );

  async function onPickFiles(files: FileList | null) {
    if (!files?.length) return;
    const room = MAX_IMAGES - total;
    const errors: string[] = [];
    if (files.length > room)
      errors.push(
        `الحد الأقصى ${MAX_IMAGES} صورة، أخذنا أول ${Math.max(room, 0)} بس.`,
      );

    setProcessing(true);
    const done: NewImage[] = [];
    // وحدة وحدة (مش بالتوازي) عشان ذاكرة الموبايل ما تنفجر بصور كبيرة
    for (const file of Array.from(files).slice(0, Math.max(room, 0))) {
      try {
        done.push({ ...(await compressImage(file)), key: crypto.randomUUID() });
      } catch (e) {
        errors.push(`${file.name}: ${(e as Error).message}`);
      }
    }
    setAdded((prev) => [...prev, ...done]);
    setImageErrors(errors);
    setProcessing(false);
  }

  function applyCoordsText() {
    const parsed = parseCoordinates(coordsText);
    if (!parsed) {
      return setCoordsError(
        "ما قدرت أقرأ الإحداثيات. الصق رقمين مثل 31.5017, 34.4668 أو رابط خرائط جوجل الكامل (الروابط المختصرة maps.app.goo.gl بتحتاج تفتحها وتنسخ الرابط من شريط العنوان).",
      );
    }
    if (!inBounds(parsed)) {
      return setCoordsError("الموقع خارج فلسطين. تأكد من الترتيب: خط العرض أولاً ثم خط الطول.");
    }
    setCoordsError("");
    setCoords(parsed);
    setCoordsText("");
  }

  function move(index: number, step: -1 | 1) {
    setExisting((list) => {
      const next = [...list];
      const target = index + step;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function removeAdded(key: string) {
    setAdded((list) => {
      const gone = list.find((a) => a.key === key);
      if (gone) URL.revokeObjectURL(gone.previewUrl);
      return list.filter((a) => a.key !== key);
    });
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setRecoverId(null);

    const fd = new FormData(e.currentTarget);
    const text = (name: string) => String(fd.get(name) ?? "");
    const input: ListingInput = {
      id: currentId,
      title: text("title"),
      description: text("description"),
      deal_type: dealType,
      property_type: propertyType,
      price: text("price"),
      price_period: dealType === "rent" ? text("price_period") : "",
      area: text("area"),
      area_unit: text("area_unit") === "dunam" ? "dunam" : "m2",
      governorate: text("governorate"),
      neighborhood: text("neighborhood"),
      bedrooms: isLand ? "" : text("bedrooms"),
      bathrooms: isLand ? "" : text("bathrooms"),
      condition: isLand ? "" : text("condition"),
      ownership,
      ownership_note: ownership ? text("ownership_note") : "",
      status: text("status"),
      is_featured: fd.get("is_featured") === "on",
      latitude: coords ? String(coords.lat) : "",
      longitude: coords ? String(coords.lng) : "",
      keep_image_ids: existing.map((i) => i.id),
    };

    // نفس تحقق السيرفر، عشان الأخطاء الواضحة تطلع فوراً بدون انتظار
    const checked = validateListing(input);
    if ("error" in checked) return setError(checked.error);

    setBusy("جاري حفظ العرض...");
    const saved = await saveListing(input);
    if (saved.error !== undefined) {
      setBusy(null);
      return setError(saved.error);
    }
    const listingId = saved.id;
    setCurrentId(listingId);

    if (added.length > 0) {
      try {
        setBusy("جاري تجهيز رفع الصور...");
        const res = await createUploadTargets(
          listingId,
          added.map((a) => a.ext),
        );
        if (res.error !== undefined) throw new Error(res.error);

        const uploaded: string[] = [];
        for (let i = 0; i < added.length; i++) {
          setBusy(`جاري رفع الصور (${i + 1}/${added.length})...`);
          const img = added[i];
          const t = res.targets[i];
          const type = img.ext === "webp" ? "image/webp" : "image/jpeg";
          // الرفع مباشرة من المتصفح للمخزن بتصريح مؤقت من السيرفر
          const [a, b] = await Promise.all([
            supabase.storage
              .from(BUCKET)
              .uploadToSignedUrl(t.path, t.token, img.full, {
                contentType: type,
              }),
            supabase.storage
              .from(BUCKET)
              .uploadToSignedUrl(thumbPath(t.path), t.thumbToken, img.thumb, {
                contentType: type,
              }),
          ]);
          if (a.error || b.error) throw new Error("فشل رفع إحدى الصور");
          uploaded.push(t.path);
        }

        const attach = await attachImages(listingId, uploaded);
        if (attach.error !== undefined) throw new Error(attach.error);
      } catch (err) {
        setBusy(null);
        setRecoverId(listingId);
        return setError(
          `تم حفظ العرض، لكن الصور ما انرفعت (${(err as Error).message}). اضغط حفظ مرة ثانية لإعادة المحاولة.`,
        );
      }
    }

    router.push("/admin/listings");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <Card title="المعلومات الأساسية">
        <label className="block text-sm font-medium">
          عنوان العرض
          <input
            name="title"
            defaultValue={initial.title}
            maxLength={120}
            placeholder="مثال: أرض سكنية في الرمال"
            className={field}
          />
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <fieldset>
            <legend className="text-sm font-medium">نوع الصفقة</legend>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {[
                ["sale", "للبيع"],
                ["rent", "للإيجار"],
              ].map(([v, label]) => (
                <label
                  key={v}
                  className="cursor-pointer rounded-xl border border-line px-4 py-2.5 text-center text-sm font-bold has-checked:border-gold has-checked:bg-gold/15"
                >
                  <input
                    type="radio"
                    name="deal_type"
                    value={v}
                    checked={dealType === v}
                    onChange={() => setDealType(v)}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <Select
            name="property_type"
            label="نوع العقار"
            value={propertyType}
            onChange={setPropertyType}
            options={propertyTypes}
            placeholder="اختر..."
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <label className="block text-sm font-medium">
            السعر (دينار)
            <input
              name="price"
              inputMode="numeric"
              defaultValue={initial.price}
              placeholder="فاضي = السعر عند التواصل"
              className={field}
            />
          </label>

          {dealType === "rent" && (
            <Select
              name="price_period"
              label="مدة السعر"
              value={initial.price_period || "month"}
              options={{ month: "شهرياً", year: "سنوياً" }}
            />
          )}

          <label className="block text-sm font-medium">
            المساحة
            <span className="mt-1.5 flex gap-2">
              <input
                name="area"
                inputMode="decimal"
                defaultValue={initial.area}
                className="w-full rounded-xl border border-line bg-white px-4 py-2.5 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30"
              />
              <select
                name="area_unit"
                defaultValue={initial.area_unit}
                aria-label="وحدة المساحة"
                className="rounded-xl border border-line bg-white px-3 outline-none focus:border-gold"
              >
                <option value="m2">م²</option>
                <option value="dunam">دونم</option>
              </select>
            </span>
            <span className="mt-1 block text-xs font-normal text-ink/50">
              الدونم = 1000 م²
            </span>
          </label>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            name="governorate"
            label="المنطقة"
            value={initial.governorate}
            options={governorates}
            placeholder="اختر..."
          />
          <label className="block text-sm font-medium">
            الحي أو الموقع (اختياري)
            <input
              name="neighborhood"
              defaultValue={initial.neighborhood}
              placeholder="مثال: الرمال"
              className={field}
            />
          </label>
        </div>
      </Card>

      <Card title="المواصفات والملكية">
        {!isLand && (
          <div className="grid gap-5 sm:grid-cols-3">
            <label className="block text-sm font-medium">
              غرف النوم
              <input
                name="bedrooms"
                inputMode="numeric"
                defaultValue={initial.bedrooms}
                className={field}
              />
            </label>
            <label className="block text-sm font-medium">
              الحمامات
              <input
                name="bathrooms"
                inputMode="numeric"
                defaultValue={initial.bathrooms}
                className={field}
              />
            </label>
            <Select
              name="condition"
              label="حالة البناء"
              value={initial.condition}
              options={conditions}
              placeholder="غير محدد"
            />
          </div>
        )}
        {isLand && (
          <p className="text-sm text-ink/50">
            الأرض ما إلها غرف ولا حالة بناء.
          </p>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            name="ownership"
            label="نوع الملكية"
            value={ownership}
            onChange={setOwnership}
            options={ownerships}
            placeholder="غير محدد"
          />
          {ownership && (
            <label className="block text-sm font-medium">
              ملاحظة على الملكية
              <input
                name="ownership_note"
                defaultValue={initial.ownership_note}
                placeholder="مثال: طابو مسجل باسم المالك"
                className={field}
              />
            </label>
          )}
        </div>
      </Card>

      <Card title="الموقع على الخريطة (اختياري)">
        <p className="text-sm text-ink/60">
          اضغط على الخريطة لتحديد مكان العقار، أو الصق الإحداثيات أو رابط خرائط جوجل. بيظهر للزوار بصفحة العرض، فاترك الموقع فاضي لو ما بدك تظهره.
        </p>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            dir="ltr"
            value={coordsText}
            onChange={(e) => setCoordsText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault(); // Enter بهالحقل ما لازم يحفظ العرض كله
                applyCoordsText();
              }
            }}
            placeholder="31.5017, 34.4668  أو  https://www.google.com/maps/..."
            aria-label="إحداثيات أو رابط خرائط جوجل"
            className={`${field} mt-0 text-left`}
          />
          <button
            type="button"
            onClick={applyCoordsText}
            className="shrink-0 cursor-pointer rounded-xl border border-ink/20 px-5 py-2.5 text-sm font-bold hover:bg-ink/5"
          >
            تطبيق
          </button>
        </div>
        {coordsError && (
          <p role="alert" className="text-sm text-red-700">
            {coordsError}
          </p>
        )}

        <LocationPicker value={coords} onChange={setCoords} />

        {coords ? (
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span dir="ltr" className="font-medium">
              {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
            </span>
            <span className="flex items-center gap-4">
              <a href={googleMapsUrl(coords)} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
                فتح بخرائط جوجل
              </a>
              <button type="button" onClick={() => setCoords(null)} className="cursor-pointer font-bold text-red-600 hover:underline">
                إزالة الموقع
              </button>
            </span>
          </div>
        ) : (
          <p className="text-sm text-ink/50">لسا ما تم تحديد موقع.</p>
        )}
      </Card>

      <Card title="الصور">
        <p className="-mt-2 text-sm text-ink/60">
          أول صورة هي صورة الغلاف. الصور بتنصغّر تلقائياً قبل الرفع (حوالي 100
          كيلوبايت للصورة)، فارفع الصور الأصلية مباشرة.
        </p>

        {total > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {existing.map((img, i) => (
              <li
                key={img.id}
                className="overflow-hidden rounded-xl border border-line"
              >
                <div className="relative aspect-4/3 bg-charcoal">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbUrl(img.path)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                  {i === 0 && (
                    <span className="absolute inset-s-2 top-2 rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold">
                      الغلاف
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between p-1.5">
                  <div className="flex">
                    <button
                      type="button"
                      onClick={() => move(i, -1)}
                      disabled={i === 0}
                      aria-label="قدّم الصورة"
                      className="rounded-lg p-1.5 hover:bg-ink/5 disabled:opacity-25"
                    >
                      <Icon name="chevronRight" className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(i, 1)}
                      disabled={i === existing.length - 1}
                      aria-label="أخّر الصورة"
                      className="rounded-lg p-1.5 hover:bg-ink/5 disabled:opacity-25"
                    >
                      <Icon name="chevronLeft" className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setExisting((l) => l.filter((x) => x.id !== img.id))
                    }
                    aria-label="حذف الصورة"
                    className="rounded-lg p-1.5 text-ink/40 hover:bg-red-50 hover:text-red-600"
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}

            {added.map((img, i) => (
              <li
                key={img.key}
                className="overflow-hidden rounded-xl border border-dashed border-gold"
              >
                <div className="relative aspect-4/3 bg-charcoal">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.previewUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute inset-s-2 top-2 rounded-full bg-ink/70 px-2 py-0.5 text-[11px] text-white">
                    {existing.length === 0 && i === 0
                      ? "الغلاف · جديدة"
                      : "جديدة"}
                  </span>
                </div>
                <div className="flex items-center justify-between p-1.5">
                  <span className="px-1.5 text-xs text-ink/50" dir="ltr">
                    {Math.round(img.full.size / 1024)} KB
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAdded(img.key)}
                    aria-label="إزالة الصورة"
                    className="rounded-lg p-1.5 text-ink/40 hover:bg-red-50 hover:text-red-600"
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {imageErrors.length > 0 && (
          <ul className="space-y-1 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {imageErrors.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}

        <label
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line px-4 py-8 text-center transition hover:border-gold hover:bg-gold/5 ${total >= MAX_IMAGES ? "pointer-events-none opacity-40" : ""
            }`}
        >
          <Icon name="upload" className="h-7 w-7 text-gold" />
          <span className="font-bold">
            {processing ? "جاري تجهيز الصور..." : "اضغط لاختيار الصور"}
          </span>
          <span className="text-xs text-ink/50">
            {total} من {MAX_IMAGES} صورة
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={processing || total >= MAX_IMAGES}
            onChange={(e) => {
              onPickFiles(e.target.files);
              e.target.value = ""; // عشان نقدر نختار نفس الملف مرة ثانية
            }}
          />
        </label>
      </Card>

      <Card title="الوصف والحالة">
        <label className="block text-sm font-medium">
          وصف العرض (اختياري)
          <textarea
            name="description"
            defaultValue={initial.description}
            rows={5}
            maxLength={4000}
            className={field}
            placeholder="تفاصيل إضافية عن العقار أو الأرض..."
          />
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            name="status"
            label="حالة العرض"
            value={initial.status}
            options={statuses}
          />
          <label className="flex items-center gap-3 self-end rounded-xl border border-line px-4 py-2.5 text-sm font-medium">
            <input
              type="checkbox"
              name="is_featured"
              defaultChecked={initial.is_featured}
              className="h-4 w-4 accent-gold"
            />
            عرض مميز (بيظهر أول بالموقع)
          </label>
        </div>
      </Card>

      {/* شريط الحفظ ثابت بأسفل الشاشة عشان ما تدور عليه بعد ما تنزل */}
      <div className="sticky bottom-0 -mx-4 border-t border-line bg-[#f3f0e8]/95 px-4 py-4 backdrop-blur lg:-mx-10 lg:px-10">
        {error && (
          <p
            role="alert"
            className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={busy !== null || processing}
            className="rounded-full bg-ink px-8 py-3 font-bold text-gold-light transition hover:bg-charcoal disabled:opacity-60 cursor-pointer"
          >
            {busy ?? (currentId ? "حفظ التعديلات" : "حفظ العرض")}
          </button>
          <Link
            href="/admin/listings"
            className="rounded-full border border-ink/20 px-6 py-3 text-sm font-bold hover:bg-ink/5"
          >
            إلغاء
          </Link>
          {recoverId && (
            <Link
              href={`/admin/listings/${recoverId}/edit`}
              className="text-sm text-gold underline"
            >
              فتح العرض المحفوظ
            </Link>
          )}
        </div>
      </div>
    </form>
  );
}
