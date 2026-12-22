// أرقام وعناوين الشركة. الأرقام هون قيم احتياطية بس،
// القيم الحقيقية بتنقرأ من جدول settings وبيغيرها الأدمن.
export type Contact = { whatsapp: string; phone: string };

export const DEFAULT_CONTACT: Contact = {
  whatsapp: "970566455515",
  phone: "0599455515",
};

export const OFFICES = [
  {
    name: "مكتب غزة",
    address:
      "حي الرمال – مفترق اتحاد الكنائس – عمارة أبو العوف – الطابق الثاني",
  },
  {
    name: "مكتب النصيرات",
    address: "شارع صلاح الدين – عمارة صالح (المعروفة بعمارة الوادية هوم)",
  },
];

// يقبل أي شكل: +970 566 455 515 أو 0566455515 ويرجّعه أرقام فقط بالصيغة الدولية
export function toWhatsappDigits(input: string) {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = "970" + digits.slice(1);
  return digits;
}

export function whatsappLink(number: string, message: string) {
  return `https://wa.me/${toWhatsappDigits(number)}?text=${encodeURIComponent(message)}`;
}

export function displayWhatsapp(number: string) {
  const d = toWhatsappDigits(number);
  return d.length === 12
    ? `+${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 9)} ${d.slice(9)}`
    : `+${d}`;
}
