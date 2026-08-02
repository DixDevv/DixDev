// Egyptian governorates with default shipping prices (in EGP).
//
// Source of truth for the governorate list used by the seed script and as a
// fallback when the admin-editable shipping config is missing. Prices are
// editable from the admin dashboard (/admin/shipping) — these are defaults.

export type Governorate = {
  /** Stable slug key used in settings + order records. */
  code: string;
  nameAr: string;
  nameEn: string;
  /** Default shipping price to this governorate, in EGP. */
  price: number;
};

export const EGYPT_GOVERNORATES: Governorate[] = [
  { code: "cairo", nameAr: "القاهرة", nameEn: "Cairo", price: 50 },
  { code: "giza", nameAr: "الجيزة", nameEn: "Giza", price: 50 },
  { code: "qalyubia", nameAr: "القليوبية", nameEn: "Qalyubia", price: 55 },
  { code: "alexandria", nameAr: "الإسكندرية", nameEn: "Alexandria", price: 60 },
  { code: "beheira", nameAr: "البحيرة", nameEn: "Beheira", price: 65 },
  { code: "gharbia", nameAr: "الغربية", nameEn: "Gharbia", price: 60 },
  { code: "menoufia", nameAr: "المنوفية", nameEn: "Menoufia", price: 60 },
  { code: "kafr-el-sheikh", nameAr: "كفر الشيخ", nameEn: "Kafr El Sheikh", price: 65 },
  { code: "dakahlia", nameAr: "الدقهلية", nameEn: "Dakahlia", price: 65 },
  { code: "damietta", nameAr: "دمياط", nameEn: "Damietta", price: 65 },
  { code: "sharqia", nameAr: "الشرقية", nameEn: "Sharqia", price: 60 },
  { code: "port-said", nameAr: "بورسعيد", nameEn: "Port Said", price: 70 },
  { code: "ismailia", nameAr: "الإسماعيلية", nameEn: "Ismailia", price: 70 },
  { code: "suez", nameAr: "السويس", nameEn: "Suez", price: 70 },
  { code: "fayoum", nameAr: "الفيوم", nameEn: "Fayoum", price: 70 },
  { code: "beni-suef", nameAr: "بني سويف", nameEn: "Beni Suef", price: 75 },
  { code: "minya", nameAr: "المنيا", nameEn: "Minya", price: 80 },
  { code: "assiut", nameAr: "أسيوط", nameEn: "Assiut", price: 85 },
  { code: "sohag", nameAr: "سوهاج", nameEn: "Sohag", price: 90 },
  { code: "qena", nameAr: "قنا", nameEn: "Qena", price: 95 },
  { code: "luxor", nameAr: "الأقصر", nameEn: "Luxor", price: 100 },
  { code: "aswan", nameAr: "أسوان", nameEn: "Aswan", price: 105 },
  { code: "red-sea", nameAr: "البحر الأحمر", nameEn: "Red Sea", price: 110 },
  { code: "matrouh", nameAr: "مطروح", nameEn: "Matrouh", price: 110 },
  { code: "north-sinai", nameAr: "شمال سيناء", nameEn: "North Sinai", price: 110 },
  { code: "south-sinai", nameAr: "جنوب سيناء", nameEn: "South Sinai", price: 110 },
  { code: "new-valley", nameAr: "الوادي الجديد", nameEn: "New Valley", price: 110 },
];

/** Fast lookup by governorate code. */
export const GOVERNORATE_BY_CODE: Record<string, Governorate> =
  Object.fromEntries(EGYPT_GOVERNORATES.map((g) => [g.code, g]));
