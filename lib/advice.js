export const ADVICE = {
  Fresh: {
    en: ["Looks fresh.", "Wash before eating. Keep it stored properly. A photo cannot detect germs or smell."],
    ur: ["تازہ لگتا ہے۔", "کھانے سے پہلے دھو لیں اور درست طریقے سے محفوظ رکھیں۔ تصویر سے جراثیم یا بو کا پتا نہیں چلتا۔"],
  },
  Borderline: {
    en: ["Getting stale.", "Check smell and texture. Do not eat raw. Cook well and use today. Throw it away if you see mould."],
    ur: ["باسی ہو رہا ہے۔", "بو اور سطح چیک کریں۔ کچا نہ کھائیں، اچھی طرح پکا کر آج ہی استعمال کریں۔ پھپھوندی ہو تو پھینک دیں۔"],
  },
  Spoiled: {
    en: ["Spoiled. Do not eat.", "Seal it in a bag, throw it away, then wash your hands and the surface it touched."],
    ur: ["خراب ہے۔ نہ کھائیں۔", "تھیلی میں بند کر کے پھینک دیں، پھر ہاتھ اور جگہ دھو لیں۔"],
  },
  Uncertain: {
    en: ["Not sure.", "Take a clearer photo in daylight. When in doubt, throw it out."],
    ur: ["یقین نہیں۔", "دن کی روشنی میں صاف تصویر دوبارہ لیں۔ شک ہو تو نہ کھائیں۔"],
  },
};

// Uses the user's own history to add a personal tip.
export function historyTip(item, previous) {
  if (!previous.length) return `This is your first saved scan of ${item}.`;
  const bad = previous.filter((s) => s.status === "Spoiled" || s.status === "Borderline").length;
  const base = `${bad} of your last ${previous.length} ${item} scans were stale or spoiled.`;
  return bad * 2 >= previous.length ? `${base} Try buying smaller amounts or using it sooner.` : base;
}
