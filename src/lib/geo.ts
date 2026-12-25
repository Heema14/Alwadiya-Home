// أدوات الموقع الجغرافي (بتشتغل بالمتصفح والسيرفر)
export type Coords = { lat: number; lng: number };

// وسط مدينة غزة: نقطة بداية الخريطة بلوحة الأدمن
export const DEFAULT_CENTER: Coords = { lat: 31.5017, lng: 34.4668 };

// حدود فلسطين التقريبية: بتمسك خطأ الإدخال الشائع (قلب خط العرض مع الطول)
const BOUNDS = { latMin: 29.3, latMax: 33.5, lngMin: 34.1, lngMax: 36.0 };

export function inBounds({ lat, lng }: Coords) {
  return lat >= BOUNDS.latMin && lat <= BOUNDS.latMax && lng >= BOUNDS.lngMin && lng <= BOUNDS.lngMax;
}

export const round6 = (n: number) => Math.round(n * 1e6) / 1e6;

const num = "(-?\\d{1,3}(?:\\.\\d+)?)";
const patterns = [
  new RegExp(`!3d${num}!4d${num}`), // رابط خرائط جوجل (نقطة المكان)
  new RegExp(`@${num},${num}`), // رابط خرائط جوجل (مركز الشاشة)
  new RegExp(`[?&](?:q|ll|query|destination)=${num}(?:,|%2C)\\s*${num}`, "i"),
  new RegExp(`^\\s*${num}\\s*[,،\\s]\\s*${num}\\s*$`), // "31.5017, 34.4668"
];

// بيقبل إحداثيات مكتوبة أو رابط خرائط جوجل كامل. الأرقام العربية بتتحول لإنجليزي.
export function parseCoordinates(input: string): Coords | null {
  const text = input.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/٫/g, ".").trim();
  for (const pattern of patterns) {
    const m = pattern.exec(text);
    if (!m) continue;
    const lat = Number(m[1]);
    const lng = Number(m[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return { lat: round6(lat), lng: round6(lng) };
    }
  }
  return null;
}

export const googleMapsUrl = ({ lat, lng }: Coords) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
export const googleDirectionsUrl = ({ lat, lng }: Coords) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export function osmEmbedUrl({ lat, lng }: Coords) {
  const dLng = 0.006;
  const dLat = 0.004;
  const bbox = [lng - dLng, lat - dLat, lng + dLng, lat + dLat].map((n) => n.toFixed(6)).join("%2C");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;
}
