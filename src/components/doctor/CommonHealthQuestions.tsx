import { useState } from 'react'
import {
  HelpCircle,
  Search,
  ChevronDown,
  Sparkles,
  Heart,
  Activity,
  Utensils,
  Pill,
  Flame,
  Bot,
  Copy,
  CheckCircle2,
  BookOpen,
} from 'lucide-react'
import { useI18n } from '../../i18n/I18nContext'
import type { UserBiometricProfile } from '../../types/navigator'

export interface FAQItem {
  id: string
  category: 'hypertension' | 'diabetes' | 'nutrition' | 'medication' | 'lifestyle'
  questionEn: string
  questionSw: string
  summaryEn: string
  summarySw: string
  answerEn: string
  answerSw: string
  clinicalNoteEn?: string
  clinicalNoteSw?: string
  suggestedPrompt: string
}

export const COMMON_HEALTH_QUESTIONS: FAQItem[] = [
  {
    id: 'bp-reading-meaning',
    category: 'hypertension',
    questionEn: 'What do my Blood Pressure numbers (Systolic & Diastolic) actually mean?',
    questionSw: 'Nambari za kipimo cha shinikizo la damu (Systolic na Diastolic) zina maana gani?',
    summaryEn: 'Systolic is pumping pressure (top number); Diastolic is resting pressure between beats (bottom number).',
    summarySw: 'Nambari ya juu hupima shinikizo moyo ukisukuma damu; nambari ya chini ni wakati moyo unapumzika.',
    answerEn: `• **Top number (Systolic):** Measures the arterial pressure when your heart contracts and pumps blood.
• **Bottom number (Diastolic):** Measures the arterial pressure between heartbeats while your heart is refilling with blood.

**WHO / Kenya Clinical Thresholds:**
• **Normal:** Below 120/80 mmHg.
• **Elevated / Pre-hypertension:** 120–139 / 80–89 mmHg.
• **Stage 1 Hypertension:** 140–159 / 90–99 mmHg (Lifestyle change + clinical review).
• **Stage 2 Hypertension:** 160/100 mmHg or higher (Immediate clinical medication evaluation).
• **Hypertensive Crisis:** Above 180/120 mmHg — seek urgent hospital care.`,
    answerSw: `• **Nambari ya Juu (Systolic):** Hupima msukumo wa damu mishipani wakati moyo unapiga na kusukuma damu mwilini.
• **Nambari ya Chini (Diastolic):** Hupima shinikizo mishipani wakati moyo unapumzika kati ya mapigo.

**Viwango vya WHO na Wizara ya Afya Kenya:**
• **Kawaida (Salama):** Chini ya 120/80 mmHg.
• **Wastani / Hatari ya Mapema:** 120–139 / 80–89 mmHg.
• **Hatua ya 1 ya Shinikizo la Juu:** 140–159 / 90–99 mmHg (Marekebisho ya mlo na uchunguzi wa daktari).
• **Hatua ya 2 ya Shinikizo la Juu:** 160/100 mmHg au zaidi (Matibabu ya haraka ya dawa).
• **Dharura ya Shinikizo:** Zaidi ya 180/120 mmHg — nenda hospitalini mara moja.`,
    clinicalNoteEn: 'Always measure BP after sitting calmly for 5 minutes without talking, crossing legs, or consuming tea/coffee.',
    clinicalNoteSw: 'Daima pima BP baada ya kutulia kimya kwa dakika 5 bila kuongea, kukunja miguu au kunywa chai/kahawa.',
    suggestedPrompt: 'My blood pressure is currently recorded in my profile. Can you interpret what this reading means for my long-term heart and kidney health?',
  },
  {
    id: 'bp-natural-lowering',
    category: 'hypertension',
    questionEn: 'How can I lower my blood pressure naturally without immediately increasing medication?',
    questionSw: 'Ninawezaje kupunguza shinikizo la damu kwa njia asili bila kuongeza dawa?',
    summaryEn: 'Cut sodium below 1 tsp/day, boost potassium with local greens, walk 30 min daily, and sleep 7+ hours.',
    summarySw: 'Punguza chumvi chini ya kijiko 1 kwa siku, kula mboga za kienyeji, tembea dakika 30 kila siku na lala vizuri.',
    answerEn: `1. **Slash Salt (Sodium):** Limit total table salt to less than 1 level teaspoon (5g) across all daily meals. Avoid stock cubes, MSG, and salted snacks.
2. **Increase Potassium-Rich Foods:** Potassium counteracts sodium. Eat cooked *Managu*, *Terere* (amaranth leaves), *Kundeh*, spinach, and avocados.
3. **Daily Brisk Walking:** 30–45 minutes of brisk continuous walking lowers systolic BP by 5–8 mmHg.
4. **Reduce Alcohol & Quit Smoking:** Alcohol directly constricts blood vessels and prevents medication absorption.
5. **Manage Chronic Stress & Sleep:** Aim for 7–8 hours of restful sleep to prevent midnight adrenaline surges.`,
    answerSw: `1. **Punguza Chumvi:** Tumia chini ya kijiko 1 kidogo cha chai (gramu 5) kwa siku nzima kwenye vyakula vyote. Epuka bouillon cubes (Royco/Maggi).
2. **Ongeza Madini ya Potassium:** Mboga za kienyeji kama Managu, Terere, Kunde, Mchicha na Parachichi husaidia kuondoa chumvi mwilini.
3. **Kutembea kwa Haraka Kila Siku:** Dakika 30 hadi 45 za kutembea kila siku hupunguza shinikizo kwa pointi 5–8.
4. **Acha Pombe na Sigara:** Tumbaku huharibu kuta za mishipa ya damu mara moja.
5. **Pata Usingizi wa Kutosha:** Saa 7 hadi 8 za usingizi husaidia mfumo wa neva kupumzika.`,
    clinicalNoteEn: 'Never stop prescribed blood pressure pills without clinical supervision even if readings improve.',
    clinicalNoteSw: 'Kamwe usisitishe dawa ulizoandikiwa na daktari bila ushauri wa kituo cha afya hata kama vipimo vimepungua.',
    suggestedPrompt: 'What personalized 7-day sodium reduction and exercise routine do you recommend for my exact blood pressure and weight?',
  },
  {
    id: 't2d-remission-reversal',
    category: 'diabetes',
    questionEn: 'Can Type 2 Diabetes actually be put into remission or reversed?',
    questionSw: 'Je, Kisukari cha Aina ya 2 (Type 2 Diabetes) kinaweza kuponywa au kuingia katika hali ya kutotegemea dawa?',
    summaryEn: 'Yes, early Type 2 diabetes can achieve drug-free remission through 10-15kg weight loss, whole foods, and visceral fat reduction.',
    summarySw: 'Ndiyo, kisukari cha mapema kinaweza kuthibitiwa kikamilifu bila dawa kwa kupunguza mafuta ya tumbo na kubadilisha mlo.',
    answerEn: `**Clinical Reality (DiRECT & Look AHEAD Trials):**
Yes. Remission is defined as maintaining an **HbA1c below 6.5% (48 mmol/mol)** or **Fasting Blood Sugar below 7.0 mmol/L** for at least 3 months without taking glucose-lowering medications.

**How It Works Biologically:**
• Excess liver and pancreatic fat blocks normal insulin release and causes insulin resistance.
• Losing 10–15% of body weight (especially visceral waist fat) frees the pancreas beta-cells to produce natural insulin again.
• Reversing refined carbohydrates (sifted maize ugali, white bread, mandazi, sugary tea) rapidly restores cellular insulin sensitivity.`,
    answerSw: `**Ukweli wa Kisayansi na Kitabibu:**
Ndiyo. Hali ya kutotegemea dawa (*remission*) inamaanisha kiwango cha sukari kinabaki salama (**HbA1c chini ya 6.5%** au **sukari ya asubuhi chini ya 7.0 mmol/L**) kwa zaidi ya miezi 3 bila kumeza dawa za kisukari.

**Jinsi Inavyofanya Kazi Mwilini:**
• Mafuta yaliyojilimbikiza kwenye ini na kongosho huzuia insulini kufanya kazi.
• Kupunguza uzito na mafuta ya tumbo (waist circumference) husaidia kongosho kuanza kutoa insulini asilia tena.
• Kubadilisha ugali mweupe, mandazi, mikate meupe na chai ya sukari kuwa vyakula vya asili husafisha mishipa haraka.`,
    clinicalNoteEn: 'Remission is most successful within the first 3–6 years of diabetes diagnosis.',
    clinicalNoteSw: 'Uwezekano wa kurejesha sukari katika hali ya kawaida ni mkubwa zaidi katika miaka 3 hadi 6 ya mwanzo wa ugonjwa.',
    suggestedPrompt: 'Am I a candidate for Type 2 diabetes remission based on my current glucose, BMI, and age? What would my step-by-step roadmap look like?',
  },
  {
    id: 'hypo-hyper-symptoms',
    category: 'diabetes',
    questionEn: 'What is the difference between Low Blood Sugar (Hypoglycemia) and High Blood Sugar (Hyperglycemia)?',
    questionSw: 'Kuna tofauti gani kati ya Sukari Chini (Hypoglycemia) na Sukari ya Juu (Hyperglycemia)?',
    summaryEn: 'Hypoglycemia is an acute emergency (<3.9 mmol/L) with shakiness and sweating; Hyperglycemia (>11.0 mmol/L) causes extreme thirst and frequent urination.',
    summarySw: 'Sukari ya chini ni dharura ya haraka (kutetemeka, jasho); sukari ya juu husababisha kiu kali na kukojoa mara kwa mara.',
    answerEn: `**1. Low Blood Sugar (Hypoglycemia — Emergency!):**
• **Threshold:** Blood sugar below 3.9 mmol/L (70 mg/dL).
• **Symptoms:** Cold sweats, trembling hands, sudden intense hunger, dizziness, fast heartbeat, confusion.
• **Immediate Action (Rule of 15):** Take 15g of fast-acting sugar immediately (3 sugar cubes, half cup soda/fruit juice, or 1 tbsp honey). Wait 15 mins and recheck.

**2. High Blood Sugar (Hyperglycemia):**
• **Threshold:** Fasting sugar above 7.0 mmol/L or random sugar above 11.1 mmol/L.
• **Symptoms:** Excessive thirst, frequent urination (especially at night), blurry vision, extreme fatigue, slow-healing sores.
• **Action:** Drink plenty of pure water, avoid all sweet carbs, take prescribed medication, and contact your CHP or clinic.`,
    answerSw: `**1. Sukari Chini (Hypoglycemia — Dharura ya Haraka!):**
• **Kiwango:** Chini ya 3.9 mmol/L.
• **Dalili:** Kutetemeka mikono, jasho la baridi, njaa ya ghafla, kizunguzungu, moyo kupiga kwa kasi, kupoteza fahamu.
• **Hatua ya Haraka (Sheria ya 15):** Kula gramu 15 za sukari mara moja (vijiko 3 vya sukari kwenye maji, glasi nusu ya soda, au asali kijiko 1). Pumzika dakika 15.

**2. Sukari ya Juu (Hyperglycemia):**
• **Kiwango:** Zaidi ya 7.0 mmol/L (asubuhi kabla ya kula) au zaidi ya 11.1 mmol/L.
• **Dalili:** Kiu kikali kisichoisha, kukojoa mara kwa mara usiku, macho kuona ukungu, uchovu mkali, vidonda kutopona.
• **Hatua:** Kunywa maji mengi safi, epuka vyakula vyenye sukari/wanga, tumia dawa zako, na muone daktari.`,
    clinicalNoteEn: 'Always carry 3 glucose sweets or sugar packets if taking Glibenclamide or Insulin.',
    clinicalNoteSw: 'Beba pakiti ndogo ya sukari au peremende iwapo unatumia dawa za Glibenclamide au Insulin.',
    suggestedPrompt: 'What should my target fasting and post-meal glucose ranges be, and how do I prevent morning hypoglycemia?',
  },
  {
    id: 'kenyan-ugali-swaps',
    category: 'nutrition',
    questionEn: 'What are the best Kenyan whole-grain swaps for sifted white maize ugali?',
    questionSw: 'Ni vyakula gani bora vya nafaka asili vya Kenya vinavyoweza kuchukua nafasi ya ugali wa sembe?',
    summaryEn: 'Swap sifted maize for pure sorghum (mtama), finger millet (ulezi), or whole-ground dona with indigenous greens.',
    summarySw: 'Badilisha sembe na ugali wa mtama, ulezi, au dona iliyosagwa na pumba pamoja na mboga za kienyeji.',
    answerEn: `• **Ugali wa Mtama (Whole Sorghum):** High in resistant starch and polyphenols. Causes a gradual, flat glucose curve rather than a sharp spike.
• **Ugali wa Ulezi (Finger Millet) & Wimbi:** Rich in calcium, magnesium, and slow-release dietary fiber.
• **Ugali wa Dona (Unrefined Whole Maize):** Retains the outer bran and germ. Far superior to refined white *sembe*.
• **Wimbi / Cassava Blends:** Pair with high-protein legumes (dengu/ndengu, maharagwe) to slow down carbohydrate digestion.
• **The Plate Portion Rule:** Fill **1/2 of your plate** with green vegetables (*sukuma, managu, terere*), **1/4** with plant protein (*dengu, beans, fish*), and only **1/4** with whole-grain ugali.`,
    answerSw: `• **Ugali wa Mtama (Sorghum):** Una virutubisho na nyuzi (fiber) zinazozuia sukari kupanda ghafla baada ya mlo.
• **Ugali wa Ulezi / Wimbi:** Una madini ya chuma na magnesium inayosaidia insulini kufanya kazi vizuri.
• **Ugali wa Dona (Nafaka Nzima):** Unasagwa na pumba zake, hivyo una virutubisho bora kuliko sembe nyeupe iliyokobolewa.
• **Mlinganyo wa Sahani ya Kiafya:** Jaza **nusu ya sahani (50%)** na mboga za majani (Managu, Terere, Mchicha), **robo ya sahani (25%)** na protini (Dengu, Maharagwe, Samaki), na **robo tu iliyobaki (25%)** iwe ugali wa asili.`,
    clinicalNoteEn: 'Eating greens and protein FIRST before eating the ugali reduces the glucose spike by up to 35%.',
    clinicalNoteSw: 'Kuanza kula mboga za majani na maharagwe kwanza kabla ya kula ugali hupunguza kupanda kwa sukari kwa 35%.',
    suggestedPrompt: 'Can you build me a complete 7-day Kenyan meal plan using local vegetables (Managu, Terere) and sorghum/dona ugali?',
  },
  {
    id: 'kenyan-salt-hidden',
    category: 'nutrition',
    questionEn: 'How much salt is safe per day, and where is hidden sodium in Kenyan cooking?',
    questionSw: 'Kiwango salama cha chumvi kwa siku ni kipi, na chumvi ya siri inajificha wapi kwenye vyakula vya Kenya?',
    summaryEn: 'Keep total salt under 5g (1 level teaspoon) daily. Watch out for seasoning cubes, baking powder, and packaged sauces.',
    summarySw: 'Tumia chini ya gramu 5 (kijiko 1 kidogo cha chai) kwa siku. Jihadhari na cubes za mchuzi, baking powder na vitafunwa vya dukani.',
    answerEn: `• **WHO Daily Limit:** Less than **5 grams of salt** (approx. 2,000 mg of sodium) per adult per day — about **1 level teaspoon** across ALL foods combined.

**Hidden Sodium Traps in Kenyan Households:**
1. **Commercial Seasoning Cubes & Flavors:** Contain up to 50–60% pure sodium salt by weight.
2. **Baking Powder & Sodium Bicarbonate (Magadi/Sodas):** Used to soften traditional greens or mandazi — heavily raises blood pressure.
3. **Processed Snacks:** Crisps, salted peanuts, chevda, and packaged sausages.
4. **Natural Flavor Substitutes:** Replace extra salt with crushed fresh garlic, ginger (*tangawizi*), lemon juice, coriander (*dhania*), rosemary, and black pepper.`,
    answerSw: `• **Kipimo Salama cha Shirika la Afya Duniani (WHO):** Chini ya **gramu 5 za chumvi** (kijiko 1 kidogo cha chai) kwa mtu mzima kwa siku nzima kwenye milo yote.

**Vyanzo vya Chumvi Iliyofichika:**
1. **Mchuzi Cubes na Ladha za Viwandani (Bouillon/Royco):** Nusu yake ni chumvi tupu ya sodium.
2. **Magadi / Baking Powder:** Hutumika kulainisha mboga za kienyeji au mandazi — huongeza shinikizo la damu kwa kasi.
3. **Vitafunwa vya Dukani:** Crisps, karanga za chumvi, soseji na mikate ya kiwandani.
4. **Njia Mbadala za Ladha:** Tumia kitunguu saumu, tangawizi mbichi, ndimu/limau, dhania, na pilipili manga kuongeza ladha tamu bila chumvi.`,
    clinicalNoteEn: 'Reducing sodium by 2 grams per day reduces cardiovascular events by over 20%.',
    clinicalNoteSw: 'Kupunguza chumvi kwa gramu 2 tu kila siku hupunguza hatari ya kiharusi na mshtuko wa moyo kwa zaidi ya 20%.',
    suggestedPrompt: 'How can I cook traditional Kenyan greens and stews with rich flavor without adding stock cubes or extra salt?',
  },
  {
    id: 'medication-stop-when-normal',
    category: 'medication',
    questionEn: 'Can I stop taking my blood pressure or diabetes medication once my readings become normal?',
    questionSw: 'Je, ninaweza kuacha kumeza dawa zangu za shinikizo au kisukari mara tu vipimo vyangu vinapokuwa vya kawaida?',
    summaryEn: 'No! Normal readings usually mean the medicine is working effectively. Stopping abruptly can cause dangerous rebound spikes.',
    summarySw: 'Hapana! Vipimo kuwa vya kawaida inamaanisha dawa inafanya kazi. Kuacha ghafla kunaweza kusababisha shinikizo kupanda kwa kasi ya hatari.',
    answerEn: `• **The "Silent Control" Rule:** When your blood pressure measures 120/80 or your blood sugar reads 5.5 mmol/L, it is **because the medication is doing its job** — not necessarily that the underlying condition has vanished.
• **Danger of Sudden Rebound:** Stopping drugs like Amlodipine, Losartan, or Enalapril without medical taper can trigger dangerous **rebound hypertension**, increasing stroke risk.
• **Safe Path to Dose Reduction:** If sustained lifestyle changes (diet, 10kg weight loss) permanently lower your baseline, your medical doctor or clinical officer will safely taper your dosages under observation.`,
    answerSw: `• **Ukweli wa Dawa:** Vipimo vyako vikiwa 120/80 au sukari 5.5 mmol/L, inamaanisha **dawa inafanya kazi vizuri mwilini**, si kwamba ugonjwa umekwisha kabisa.
• **Hatari ya Kuacha Ghafla:** Kuacha dawa za shinikizo (k.m. Amlodipine, Losartan) ghafla husababisha shinikizo kupanda kwa kasi sana (*rebound spike*) na kuleta hatari ya kiharusi (stroke).
• **Jinsi ya Kupunguza Dawa:** Ukiendelea na mlo bora na kupunguza uzito, daktari wako kwenye kituo cha afya ndiye atakayepunguza dozi hatua kwa hatua kwa usalama.`,
    clinicalNoteEn: 'Take your medications at the exact same time each day for steady 24-hour plasma concentration.',
    clinicalNoteSw: 'Meza dawa zako kwa wakati mmoja ule ule kila siku ili kulinda mishipa ya damu masaa 24.',
    suggestedPrompt: 'My blood pressure and medications are listed in my profile. How do my current prescriptions work together to protect my heart and kidneys?',
  },
  {
    id: 'missed-dose-protocol',
    category: 'medication',
    questionEn: 'What should I do if I forget to take my scheduled dose of blood pressure or diabetes medicine?',
    questionSw: 'Nifanye nini nikisahau kumeza dozi yangu ya dawa ya shinikizo la damu au kisukari?',
    summaryEn: 'Take it as soon as you remember, unless it is close to your next scheduled dose. Never double up doses!',
    summarySw: 'Meza mara tu unapo kumbuka, isipokuwa kama muda wa dozi inayofuata umekaribia. Kamwe usimeze dozi mbili kwa pamoja!',
    answerEn: `• **General Rule:** Take the missed dose as soon as you remember that same day.
• **If near the next dose (within 4 hours):** Skip the missed dose entirely and take your next regular dose at the usual time.
• **NEVER double up:** Do not swallow two tablets at once to "make up" for yesterday — this can trigger a dangerous sudden crash in blood pressure or severe hypoglycemia.
• **Tip for Adherence:** Link your pill time with an unmissable daily habit, such as morning brushing of teeth or post-dinner family time.`,
    answerSw: `• **Kanuni ya Jumla:** Meza dozi uliyosahau mara tu unapoikumbuka siku hiyo hiyo.
• **Kama dozi inayofuata imekaribia (chini ya masaa 4):** Acha ile uliyosahau na usubiri kumeza dozi ya kawaida kwa wakati wake.
• **KAMWE usimeze vidonge viwili kwa pamoja:** Kumeza dozi mbili kunaweza kusababisha shinikizo kushuka chini sana au sukari kuanguka ghafla.
• **Ushauri:** Weka ukumbusho wa kumeza dawa sambamba na tabia ya kila siku kama vile kupiga mswaki asubuhi au baada ya chakula cha jioni.`,
    clinicalNoteEn: 'If you frequently forget doses, ask your health worker for a 7-day pill organizer box.',
    clinicalNoteSw: 'Kama unajikuta unasahau mara kwa mara, tumia kasha dogo la kupanga vidonge vya siku 7 za wiki.',
    suggestedPrompt: 'What should I do if I experience dizziness or fatigue after taking my morning medication dose?',
  },
  {
    id: 'waist-vs-weight-risk',
    category: 'lifestyle',
    questionEn: 'Why does my waist measurement matter more than overall body weight for heart and diabetes risk?',
    questionSw: 'Kwa nini kipimo cha mzunguko wa kiuno ni muhimu zaidi kuliko uzito wa jumla kwa afya ya moyo na kisukari?',
    summaryEn: 'Abdominal (visceral) fat surrounds vital organs and directly releases inflammatory fatty acids causing insulin resistance.',
    summarySw: 'Mafuta ya tumbo na kiuno huzunguka ini na kongosho na kutoa sumu zinazozuia insulini kufanya kazi.',
    answerEn: `• **Visceral Fat Danger:** Fat stored around the belly (visceral fat) is biologically active. It pours free fatty acids directly into the portal vein leading to the liver, causing liver steatosis, elevated cholesterol, and severe insulin resistance.
• **Subcutaneous Fat (Under skin):** Fat in thighs or arms is far less metabolically harmful than abdominal waist fat.

**Kenya & WHO Healthy Waist Targets:**
• **Men:** Keep waist below **94 cm (37 inches)**. (High risk if >102 cm).
• **Women:** Keep waist below **80 cm (31.5 inches)**. (High risk if >88 cm).
• **How to Measure:** Wrap the tape midway between your lowest rib and the top of your hip bone, breathe out normally, and read without pulling tight.`,
    answerSw: `• **Hatari ya Mafuta ya Tumbo (Visceral Fat):** Mafuta yanayozunguka tumbo na kiuno hutoa asidi za mafuta zinazoharibu ini na kongosho moja kwa moja.
• **Mafuta ya Sehemu Nyingine:** Mafuta ya mikononi au mapajani hayana madhara makubwa kiafya kama mafuta ya kiunoni.

**Vipimo Salama vya Kiuno (WHO & Kenya):**
• **Wanaume:** Kiuno kiwe chini ya **sentimita 94 (inchi 37)**. (Hatari kubwa ikiwa zaidi ya 102 cm).
• **Wanawake:** Kiuno kiwe chini ya **sentimita 80 (inchi 31.5)**. (Hatari kubwa ikiwa zaidi ya 88 cm).
• **Jinsi ya Kupima:** Weka utepe katikati ya mbavu ya chini na mfupa wa nyonga, pumua kawaida, na soma nambari bila kubana utepe.`,
    clinicalNoteEn: 'Every 5 cm reduction in waist circumference reduces diabetes risk by approximately 20%.',
    clinicalNoteSw: 'Kila upunguzaji wa sentimita 5 kwenye kiuno hupunguza hatari ya kisukari kwa takriban 20%.',
    suggestedPrompt: 'My waist is currently recorded in my profile. What targeted exercises and dietary changes will reduce visceral belly fat fastest?',
  },
]

interface Props {
  profile: UserBiometricProfile
  onConsultAI: (prompt: string, category: FAQItem['category']) => void
}

export function CommonHealthQuestions({ profile, onConsultAI }: Props) {
  const { lang } = useI18n()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [expandedId, setExpandedId] = useState<string | null>('bp-reading-meaning')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const categories: { id: string; labelEn: string; labelSw: string; icon: string }[] = [
    { id: 'all', labelEn: 'All Topics', labelSw: 'Mada Zote', icon: '✨' },
    { id: 'hypertension', labelEn: 'Blood Pressure', labelSw: 'Shinikizo la Damu', icon: '❤️' },
    { id: 'diabetes', labelEn: 'Diabetes & Sugar', labelSw: 'Kisukari & Sukari', icon: '🩸' },
    { id: 'nutrition', labelEn: 'Kenyan Nutrition', labelSw: 'Vyakula vya Kenya', icon: '🥗' },
    { id: 'medication', labelEn: 'Medications', labelSw: 'Dawa & Matumizi', icon: '💊' },
    { id: 'lifestyle', labelEn: 'Activity & Waist', labelSw: 'Mazoezi & Kiuno', icon: '🏃' },
  ]

  const filteredQuestions = COMMON_HEALTH_QUESTIONS.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory
    const qText = lang === 'sw' ? `${item.questionSw} ${item.answerSw}` : `${item.questionEn} ${item.answerEn}`
    const matchesSearch = searchQuery.trim() === '' || qText.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="space-y-4">
      {/* Top Banner Card */}
      <div className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-50/80 via-white to-emerald-50/50 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-gray-900 text-base leading-tight">
                  {lang === 'sw' ? 'Maswali ya Kawaida ya Afya (Bila Mtandao)' : 'Common Health Questions (100% Offline)'}
                </h3>
                <span className="rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 text-[10px] font-bold">
                  {lang === 'sw' ? 'Bila Bando' : 'Zero Data Required'}
                </span>
              </div>
              <p className="text-xs text-gray-600 mt-1 max-w-xl leading-relaxed">
                {lang === 'sw'
                  ? 'Majibu ya haraka ya kitabibu yaliyoidhinishwa na WHO kuhusu shinikizo, kisukari, dawa na vyakula vya Kenya. Yanasoma hata bila intaneti.'
                  : 'Instant, evidence-based answers to everyday cardiometabolic questions grounded in WHO and Kenya clinical guidelines. Works entirely offline.'}
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[11px] font-semibold text-gray-500">
              {filteredQuestions.length} {lang === 'sw' ? 'maswali yanapatikana' : 'guides available'}
            </span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-4 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              lang === 'sw'
                ? 'Tafuta swali au mada (k.m. chumvi, sembe, sukari ya asubuhi, dozi uliyosahau)...'
                : 'Search questions or keywords (e.g. salt, ugali swap, fasting glucose, missed dose)...'
            }
            className="w-full rounded-xl border border-gray-300 bg-white pl-10 pr-4 py-2.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-teal-600 focus:outline-none shadow-2xs transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 hover:text-gray-700"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap transition active:scale-95 ${
                selectedCategory === cat.id
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{lang === 'sw' ? cat.labelSw : cat.labelEn}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Questions Accordion List */}
      <div className="space-y-3">
        {filteredQuestions.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-gray-500 space-y-2">
            <HelpCircle className="h-8 w-8 mx-auto text-gray-300" />
            <p className="text-sm font-semibold">
              {lang === 'sw' ? 'Hakuna swali linalolingana na utafutaji wako.' : 'No matching questions found.'}
            </p>
            <p className="text-xs text-gray-400">
              {lang === 'sw'
                ? 'Unaweza kumuuliza daktari wa AI swali hili maalum moja kwa moja.'
                : 'You can ask Dr. Afya AI this specific inquiry directly.'}
            </p>
            <button
              type="button"
              onClick={() => onConsultAI(searchQuery || 'Clinical inquiry', 'hypertension')}
              className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-teal-700"
            >
              <Bot className="h-3.5 w-3.5" />
              <span>{lang === 'sw' ? 'Uliza Daktari wa AI Sasa' : 'Consult AI Doctor Now'}</span>
            </button>
          </div>
        ) : (
          filteredQuestions.map((item) => {
            const isExpanded = expandedId === item.id
            const questionTitle = lang === 'sw' ? item.questionSw : item.questionEn
            const questionSummary = lang === 'sw' ? item.summarySw : item.summaryEn
            const answerBody = lang === 'sw' ? item.answerSw : item.answerEn
            const clinicalNote = lang === 'sw' ? item.clinicalNoteSw : item.clinicalNoteEn

            return (
              <div
                key={item.id}
                className={`rounded-2xl border transition-all ${
                  isExpanded
                    ? 'border-teal-300 bg-white shadow-sm ring-1 ring-teal-500/20'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                {/* Accordion Header */}
                <button
                  type="button"
                  onClick={() => toggleExpand(item.id)}
                  className="w-full p-4 text-left flex items-start justify-between gap-3 focus:outline-none"
                  aria-expanded={isExpanded}
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-700 uppercase tracking-wider">
                        {item.category === 'hypertension' && <Heart className="h-2.5 w-2.5 text-rose-500" />}
                        {item.category === 'diabetes' && <Activity className="h-2.5 w-2.5 text-amber-500" />}
                        {item.category === 'nutrition' && <Utensils className="h-2.5 w-2.5 text-emerald-500" />}
                        {item.category === 'medication' && <Pill className="h-2.5 w-2.5 text-indigo-500" />}
                        {item.category === 'lifestyle' && <Flame className="h-2.5 w-2.5 text-orange-500" />}
                        <span>{item.category}</span>
                      </span>
                      <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                        {lang === 'sw' ? 'Jibu la Haraka' : 'Quick Guide'}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-gray-900 leading-snug">
                      {questionTitle}
                    </h4>

                    {!isExpanded && (
                      <p className="text-xs text-gray-500 line-clamp-1">
                        {questionSummary}
                      </p>
                    )}
                  </div>

                  <div
                    className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-transform ${
                      isExpanded ? 'rotate-180 bg-teal-100 text-teal-800' : ''
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </div>
                </button>

                {/* Accordion Body */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-gray-100 space-y-3 text-xs leading-relaxed animate-in">
                    {/* Main Answer */}
                    <div className="whitespace-pre-line text-gray-800 bg-gray-50/70 p-3.5 rounded-xl border border-gray-200/80 font-normal">
                      {answerBody}
                    </div>

                    {/* Clinical Alert/Note */}
                    {clinicalNote && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-amber-950 flex items-start gap-2">
                        <Sparkles className="h-4 w-4 text-amber-700 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">
                            {lang === 'sw' ? 'Ushauri wa Kitabibu: ' : 'Clinical Note: '}
                          </span>
                          {clinicalNote}
                        </div>
                      </div>
                    )}

                    {/* Action Bar: Consult AI with Bio Profile + Copy Answer */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
                      <div className="text-[11px] text-gray-400 font-medium">
                        {lang === 'sw'
                          ? 'Unahitaji ushauri zaidi unaozingatia vipimo vyako?'
                          : 'Need deeper personalization for your exact profile?'}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(`${questionTitle}\n\n${answerBody}`, item.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition"
                        >
                          {copiedId === item.id ? (
                            <>
                              <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                              <span>{lang === 'sw' ? 'Imenakiliwa' : 'Copied'}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>{lang === 'sw' ? 'Nakili' : 'Copy'}</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const enrichedPrompt = `${item.suggestedPrompt}\n\n[Context: My current BP is ${profile.bpSystolic || 140}/${profile.bpDiastolic || 90} mmHg, Risk: ${profile.riskCategory || 'High'}, FINDRISC: ${profile.findriscScore || 16}/26]`
                            onConsultAI(enrichedPrompt, item.category)
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-teal-700 active:scale-95 transition"
                        >
                          <Bot className="h-3.5 w-3.5" />
                          <span>
                            {lang === 'sw' ? 'Muulize Daktari wa AI (Vipimo Vyangu)' : 'Consult AI with My Vitals'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
