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

// Detailed guidance shown on every result.
export const DETAILS = {
  "Fresh": {
    "impact": "No visible fungal growth, bacterial slime, or oxidative tissue breakdown detected. Nutritional density (vitamins, antioxidants, and natural moisture) remains intact.",
    "steps": [
      "Wash raw fruits and vegetables thoroughly under cold running water right before eating or slicing.",
      "Keep raw meats sealed on the lowest refrigerator shelf at or below 4°C (40°F) to prevent cross-contamination.",
      "Separate ethylene-producing fruits (bananas, apples, tomatoes) from sensitive produce (leafy greens, berries, broccoli) to prevent premature ripening."
    ]
  },
  "Borderline": {
    "impact": "Early enzymatic browning, dehydration, or cellular softening is present. While not yet visibly rotten, opportunistic bacteria and yeasts multiply rapidly once protective skins or tissues weaken. Eating raw borderline produce or undercooked borderline meat can trigger mild to moderate gastrointestinal upset.",
    "steps": [
      "Perform a 3-point sensory check: check for sour/fermented odors, slimy surface film, or mushy leaks.",
      "Do NOT eat raw if any bruising or wrinkling is present—cook thoroughly to an internal temperature of at least 74°C (165°F).",
      "If you spot even a tiny patch of fuzzy mold on soft fruits, bread, or meat, discard the entire item immediately (mold roots penetrate far deeper than the visible surface)."
    ]
  },
  "Spoiled": {
    "impact": "Consuming spoiled or rotten food exposes you to dangerous foodborne pathogens (such as Salmonella, E. coli, Listeria, and Clostridium) as well as heat-resistant mycotoxins produced by molds. Potential symptoms include severe nausea, vomiting, abdominal cramps, watery or bloody diarrhea, fever, dehydration, and—in severe cases—liver/kidney toxicity or hospitalization.",
    "steps": [
      "DO NOT taste, sniff deeply, or attempt to 'cut around' rotten or moldy areas—cooking does NOT destroy bacterial toxins or mycotoxins.",
      "Seal the spoiled food inside a closed bag before placing it in a covered trash bin so fungal spores do not spread in your kitchen.",
      "Wash your hands with warm soap for 20 seconds and sanitize refrigerator drawers, cutting boards, and countertops with a food-safe disinfectant."
    ]
  },
  "Uncertain": {
    "impact": "The picture is not clear enough to judge. Do not assume the food is safe until you have inspected it under bright light.",
    "steps": [
      "Retake the photo closer to the food in natural daylight.",
      "Check for bad smell, stickiness, bruising or colour change.",
      "When in doubt, throw it out."
    ]
  }
};
