import { dealTypes, governorates, propertyTypes } from "./labels";

export type Filters = {
  deal?: "sale" | "rent";
  type?: string;
  gov?: string;
  min?: number;
  max?: number;
  beds?: number;
};

type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// بيقبل أرقام عربية (٣٠٠٠٠) وفواصل، ويرجّع undefined إذا مش رقم صحيح
export function toNumber(v: string | undefined) {
  if (!v) return undefined;
  const latin = v
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[,٬\s]/g, "");
  const n = Number(latin);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

// أي قيمة غريبة بالرابط بنتجاهلها بدل ما نوقع الصفحة
export function parseFilters(params: Params): Filters {
  const deal = one(params.deal);
  const type = one(params.type);
  const gov = one(params.gov);
  return {
    deal: deal && deal in dealTypes ? (deal as "sale" | "rent") : undefined,
    type: type && type in propertyTypes ? type : undefined,
    gov: gov && gov in governorates ? gov : undefined,
    min: toNumber(one(params.min)),
    max: toNumber(one(params.max)),
    beds: toNumber(one(params.beds)),
  };
}
