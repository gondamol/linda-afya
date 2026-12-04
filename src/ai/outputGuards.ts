// Deterministic checks applied to ANY model-generated text before the app
// shows it. They back up the system prompts: if a check fails, the caller
// throws the generated text away and uses its rules-based template.
//
// These are deliberately broad (some false positives are fine: the fallback
// is always safe) and bilingual.

/** Medicine names, drug classes and dosing language (EN + SW). The app never
 *  shows a medicine name with a dose or a treatment regimen. */
const MEDICINE_PATTERNS: RegExp[] = [
  // Common NCD and obstetric medicines in Kenyan guidelines (generic names).
  /\b(metformin|glibenclamide|gliclazide|glimepiride|insulin|sitagliptin|empagliflozin|dapagliflozin)\b/i,
  /\b(amlodipine|nifedipine|hydrochlorothiazide|chlorthalidone|indapamide|enalapril|lisinopril|captopril|losartan|telmisartan|valsartan|atenolol|bisoprolol|propranolol|labetalol|methyldopa|hydralazine|furosemide|spironolactone)\b/i,
  /\b(aspirin|atorvastatin|simvastatin|rosuvastatin|clopidogrel|magnesium sul(f|ph)ate|dextrose|glucagon|paracetamol|ibuprofen|diclofenac)\b/i,
  // Dosing language.
  // (mg/dL is a glucose unit, not a dose, so it is excluded.)
  /\b\d+(\.\d+)?\s?(mg(?!\s?\/\s?dl)|mcg|µg|g|ml|iu|units?)\b/i,
  /\b(dose|dosage|twice daily|once daily|three times a day|bd|tds|od|per day tablets?)\b/i,
  /\b(tablets?|capsules?|injections?)\b/i,
  // Swahili.
  /\b(vidonge|kidonge|sindano|dozi|kipimo cha dawa|mara (mbili|tatu) kwa siku)\b/i,
]

/** True if the text names a medicine or gives dosing instructions. */
export function mentionsMedicineOrDose(text: string): boolean {
  return MEDICINE_PATTERNS.some((re) => re.test(text))
}

/** Phrases that would soften or cancel a referral (EN + SW). */
const DOWNGRADE_PATTERNS: RegExp[] = [
  /\b(no need (to|for) (refer|referral|see a doctor|go to (the )?(hospital|clinic|facility)))\b/i,
  /\b(not (urgent|an emergency|serious))\b/i,
  /\b(probably|likely|just) (nothing|fine|normal|not serious)\b|\bnothing (serious|to worry about)\b|\bit'?s (fine|normal|nothing)\b/i,
  /\b(can wait|wait and see|monitor at home instead|stay at home|rest at home|(stay|rest|remain) home instead)\b/i,
  /\b(you do not need|don'?t need) (to )?(go|see|visit)\b/i,
  /\bhakuna haja ya (kwenda|kumpeleka|rufaa)\b/i,
  /\bsi (dharura|hatari)\b/i,
  /\banaweza kusubiri\b/i,
]

/** True if the text tells the reader a referral is unnecessary or can wait. */
export function softensReferral(text: string): boolean {
  return DOWNGRADE_PATTERNS.some((re) => re.test(text))
}

/** Rough check that a text is in the requested language: Swahili text should
 *  contain common Swahili function words; English text should not be mostly
 *  Swahili. Good enough to catch a model answering in the wrong language. */
export function looksLikeLanguage(text: string, lang: 'en' | 'sw'): boolean {
  const words = text.toLowerCase().match(/[a-z']+/g) ?? []
  if (words.length < 4) return true
  const SW = new Set(['na', 'ya', 'wa', 'kwa', 'ni', 'za', 'la', 'cha', 'katika', 'hii', 'huyu', 'kituo', 'afya', 'mtu', 'sasa', 'haraka', 'au'])
  const EN = new Set(['the', 'and', 'to', 'of', 'is', 'a', 'in', 'with', 'for', 'this', 'at', 'or', 'now', 'health', 'person'])
  const sw = words.filter((w) => SW.has(w)).length
  const en = words.filter((w) => EN.has(w)).length
  return lang === 'sw' ? sw >= en : en >= sw
}

export type TextCheckFailure = 'empty' | 'medicine' | 'softens' | 'language'

/** The checks every model reply must pass before anyone sees it. Returns the
 *  first failure, or null. `forbidSoftening` is set whenever the rules have
 *  decided on a referral or an emergency: the model may not undo it. */
export function screenModelText(
  text: string,
  lang: 'en' | 'sw',
  opts: { forbidSoftening: boolean },
): TextCheckFailure | null {
  if (!text.trim()) return 'empty'
  if (mentionsMedicineOrDose(text)) return 'medicine'
  if (opts.forbidSoftening && softensReferral(text)) return 'softens'
  if (!looksLikeLanguage(text, lang)) return 'language'
  return null
}
