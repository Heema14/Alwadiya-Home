import { toNumber } from "./filters";
import { inBounds, round6 } from "./geo";
import {
  conditions,
  dealTypes,
  governorates,
  ownerships,
  propertyTypes,
  statuses,
} from "./labels";

// اللي بيبعته الفورم: نصوص خام، والتحقق والتحويل لأرقام بصير هون
export type ListingInput = {
  id?: number;
  title: string;
  description: string;
  deal_type: string;
  property_type: string;
  price: string;
  price_period: string;
  area: string;
  area_unit: "m2" | "dunam";
  governorate: string;
  neighborhood: string;
  bedrooms: string;
  bathrooms: string;
  condition: string;
  ownership: string;
  ownership_note: string;
  status: string;
  is_featured: boolean;
  latitude: string; // فاضي = بدون موقع
  longitude: string;
  keep_image_ids: number[]; // الصور القديمة اللي بدنا نبقيها، بالترتيب الجديد
};

export type ListingRow = {
  title: string;
  description: string | null;
  deal_type: string;
  property_type: string;
  price: number | null;
  price_period: string | null;
  area_m2: number;
  governorate: string;
  neighborhood: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  condition: string | null;
  ownership: string | null;
  ownership_note: string | null;
  status: string;
  is_featured: boolean;
  latitude: number | null;
  longitude: number | null;
};

const empty = (v: string) => v.trim() === "";
const orNull = (v: string) => (empty(v) ? null : v.trim());

// بيستخدمه الفورم (قبل الإرسال) والسيرفر (الحكم النهائي، لأن الـ action أي حدا بيقدر يناديه)
export function validateListing(
  i: ListingInput,
): { row: ListingRow } | { error: string } {
  const title = i.title.trim();
  if (title.length < 3 || title.length > 120)
    return { error: "العنوان لازم يكون بين 3 و120 حرف." };
  if (!(i.deal_type in dealTypes))
    return { error: "اختر نوع الصفقة (بيع أو إيجار)." };
  if (!(i.property_type in propertyTypes)) return { error: "اختر نوع العقار." };
  if (!(i.governorate in governorates)) return { error: "اختر المنطقة." };
  if (!(i.status in statuses)) return { error: "حالة العرض غير صحيحة." };
  if (i.description.length > 4000)
    return { error: "الوصف طويل (الحد 4000 حرف)." };

  let price: number | null = null;
  if (!empty(i.price)) {
    const n = toNumber(i.price);
    if (n === undefined || n <= 0 || n > 999_999_999)
      return { error: "السعر لازم يكون رقم أكبر من صفر، أو اتركه فاضي." };
    price = n;
  }

  const isRent = i.deal_type === "rent";
  if (isRent && !["month", "year"].includes(i.price_period))
    return { error: "للإيجار اختر السعر شهري أو سنوي." };

  const areaInput = toNumber(i.area);
  if (areaInput === undefined || areaInput <= 0)
    return { error: "اكتب المساحة (رقم أكبر من صفر)." };
  const area_m2 =
    Math.round((i.area_unit === "dunam" ? areaInput * 1000 : areaInput) * 100) /
    100;
  if (area_m2 > 50_000_000)
    return { error: "المساحة كبيرة بشكل غير منطقي، تأكد من الرقم والوحدة." };

  const isLand = i.property_type === "land";
  const count = (v: string, label: string) => {
    if (isLand || empty(v)) return null;
    const n = toNumber(v);
    if (n === undefined || !Number.isInteger(n) || n > 50)
      throw new Error(`${label}: اكتب رقم صحيح من 0 إلى 50.`);
    return n;
  };

  try {
    const bedrooms = count(i.bedrooms, "غرف النوم");
    const bathrooms = count(i.bathrooms, "الحمامات");

    if (!empty(i.condition) && !(i.condition in conditions))
      return { error: "حالة البناء غير صحيحة." };
    if (!empty(i.ownership) && !(i.ownership in ownerships))
      return { error: "نوع الملكية غير صحيح." };

    // الموقع (اختياري): الاثنين معاً أو ولا واحد، وضمن حدود فلسطين
    let latitude: number | null = null;
    let longitude: number | null = null;
    if (!empty(i.latitude) || !empty(i.longitude)) {
      const lat = toNumber(i.latitude);
      const lng = toNumber(i.longitude);
      if (lat === undefined || lng === undefined) return { error: "إحداثيات الموقع غير صحيحة." };
      if (!inBounds({ lat, lng })) {
        return { error: "الموقع خارج فلسطين. تأكد من الإحداثيات (خط العرض أولاً ثم الطول)." };
      }
      latitude = round6(lat);
      longitude = round6(lng);
    }

    return {
      row: {
        title,
        description: orNull(i.description),
        deal_type: i.deal_type,
        property_type: i.property_type,
        price,
        price_period: isRent ? i.price_period : null,
        area_m2,
        governorate: i.governorate,
        neighborhood: orNull(i.neighborhood),
        bedrooms,
        bathrooms,
        // الأرض ما إلها حالة بناء (قاعدة البيانات بترفضها)
        condition: isLand ? null : orNull(i.condition),
        ownership: orNull(i.ownership),
        ownership_note: orNull(i.ownership_note),
        status: i.status,
        is_featured: i.is_featured,
        latitude,
        longitude,
      },
    };
  } catch (e) {
    return { error: (e as Error).message };
  }
}
