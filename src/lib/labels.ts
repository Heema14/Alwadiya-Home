export const governorates: Record<string, string> = {
  north_gaza: "شمال غزة",
  gaza: "غزة",
  middle: "الوسطى",
  khan_younis: "خان يونس",
  rafah: "رفح",
};

export const propertyTypes: Record<string, string> = {
  land: "أرض",
  apartment: "شقة",
  house: "بيت",
  villa: "فيلا",
  building: "عمارة",
  shop: "محل",
  office: "مكتب",
  warehouse: "مخزن",
  other: "أخرى",
};

export const dealTypes: Record<string, string> = {
  sale: "للبيع",
  rent: "للإيجار",
};

export const conditions: Record<string, string> = {
  intact: "سليم",
  partial_damage: "متضرر جزئياً",
  needs_renovation: "بحاجة ترميم",
};

export const ownerships: Record<string, string> = {
  tabu: "طابو",
  other: "أخرى",
};

export const statuses: Record<string, string> = {
  available: "متاح",
  reserved: "محجوز",
  sold: "مباع",
  rented: "مؤجر",
};

export const inquiryStatuses: Record<string, string> = {
  new: "جديد",
  contacted: "تم التواصل",
  closed: "مغلق",
};

export const whatsappSources: Record<string, string> = {
  listing: "صفحة العقار",
  hero: "الواجهة الرئيسية",
  header: "الهيدر",
  footer: "الفوتر",
  floating: "الزر العائم",
};
