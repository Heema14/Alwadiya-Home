// المساحة محفوظة بالمتر، ومن 1000 متر وطالع بنعرضها بالدونم
export function formatArea(areaM2: number) {
  if (areaM2 >= 1000) {
    const dunams = (areaM2 / 1000).toLocaleString("en-US", {
      maximumFractionDigits: 2,
    });
    return `${dunams} دونم`;
  }
  return `${areaM2.toLocaleString("en-US")} م²`;
}

export function formatPrice(
  price: number | null,
  period: "month" | "year" | null,
) {
  if (price === null) return "السعر عند التواصل";
  const amount = `${price.toLocaleString("en-US")} دينار`;
  if (period === "month") return `${amount} / شهرياً`;
  if (period === "year") return `${amount} / سنوياً`;
  return amount;
}
