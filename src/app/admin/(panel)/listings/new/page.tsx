import { ListingForm } from "@/components/admin/ListingForm";

export default function NewListingPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold lg:text-3xl">إضافة عرض جديد</h1>
      <p className="mt-1 mb-8 text-ink/60">عبّي المعلومات وارفع الصور، والعرض بيظهر بالموقع أول ما تحفظ.</p>
      <ListingForm />
    </div>
  );
}
