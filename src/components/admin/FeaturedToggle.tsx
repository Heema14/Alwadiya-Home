import { toggleFeatured } from "@/app/admin/listing-actions";
import { Icon } from "./icons";

// نجمة: العرض المميز بيظهر أول بالموقع
export function FeaturedToggle({ id, featured, back }: { id: number; featured: boolean; back: string }) {
  return (
    <form action={toggleFeatured}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="back" value={back} />
      <input type="hidden" name="value" value={String(!featured)} />
      <button
        type="submit"
        aria-label={featured ? "إلغاء التمييز" : "تمييز العرض"}
        title={featured ? "عرض مميز (بيظهر أول)" : "تمييز العرض"}
        className={`rounded-lg p-2 transition hover:bg-gold/10 ${featured ? "text-gold" : "text-ink/30"}`}
      >
        <Icon name="star" className={`h-5 w-5 ${featured ? "fill-gold" : ""}`} />
      </button>
    </form>
  );
}
