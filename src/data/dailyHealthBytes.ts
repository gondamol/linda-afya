export interface HealthByte {
  id: string
  category: 'glucose' | 'blood_pressure' | 'nutrition' | 'activity' | 'medication' | 'lifestyle'
  categoryLabelEn: string
  categoryLabelSw: string
  icon: string
  badgeColor: {
    bg: string
    border: string
    text: string
    glow: string
  }
  titleEn: string
  titleSw: string
  tipEn: string
  tipSw: string
  mechanismEn: string
  mechanismSw: string
  actionItemEn: string
  actionItemSw: string
  evidenceBadgeEn: string
  evidenceBadgeSw: string
  doctorPrompt: string
}

export const DAILY_HEALTH_BYTES: HealthByte[] = [
  {
    id: 'post-meal-walk',
    category: 'activity',
    categoryLabelEn: 'Blood Sugar & Activity',
    categoryLabelSw: 'Sukari ya Damu & Mazoezi',
    icon: '🚶‍♂️',
    badgeColor: {
      bg: 'bg-primary-soft',
      border: 'border-primary-ink/30',
      text: 'text-primary-ink',
      glow: 'from-primary/10',
    },
    titleEn: '10-Minute Post-Meal Walk',
    titleSw: 'Matembezi ya Dakika 10 Baada ya Mlo',
    tipEn: 'Walking for just 10–15 minutes immediately after a meal can reduce post-meal blood sugar spikes by up to 30%.',
    tipSw: 'Kutembea kwa dakika 10 hadi 15 tu baada ya chakula hupunguza kupanda kwa sukari ya damu kwa hadi 30%.',
    mechanismEn: 'Contracting leg muscles directly pull glucose out of your bloodstream via GLUT-4 transporters without requiring extra insulin.',
    mechanismSw: 'Misuli ya miguu inapofanya kazi inachukua sukari moja kwa moja kutoka kwenye damu bila kuhitaji kongosho kutoa insulini ya ziada.',
    actionItemEn: 'Take a gentle stroll around your compound or neighborhood within 30 minutes of finishing dinner or lunch.',
    actionItemSw: 'Fanya matembezi madogo nyumbani au mtaani ndani ya dakika 30 baada ya kumaliza chakula cha mchana au usiku.',
    evidenceBadgeEn: 'Diabetologia Clinical Trial',
    evidenceBadgeSw: 'Uchunguzi wa Kitabibu wa Diabetologia',
    doctorPrompt: 'Why does light walking after meals lower blood glucose so quickly, and what is the best timing for people with elevated fasting glucose?',
  },
  {
    id: 'food-sequencing',
    category: 'nutrition',
    categoryLabelEn: 'Food Sequencing',
    categoryLabelSw: 'Mfuatano wa Chakula',
    icon: '🥗',
    badgeColor: {
      bg: 'bg-primary-soft',
      border: 'border-primary-ink/30',
      text: 'text-primary-ink',
      glow: 'from-primary/10',
    },
    titleEn: 'Eat Vegetables & Protein First',
    titleSw: 'Kula Mboga na Protini Kwanza',
    tipEn: 'Eating fiber-rich greens and proteins before carbohydrates lowers glucose spikes by up to 35% and keeps you full longer.',
    tipSw: 'Kuanza kula mboga za majani na maharagwe/nyama kabla ya ugali au wali hupunguza kupanda kwa sukari kwa hadi 35%.',
    mechanismEn: 'Soluble fiber forms a protective viscous mesh in the small intestine, slowing gastric emptying and carbohydrate breakdown.',
    mechanismSw: 'Ute mzuri wa nyuzi za mboga hutengeneza utando kwenye utumbo unaochelewesha mmeng’enyo wa wanga mwilini.',
    actionItemEn: 'Fill half your plate with sukuma wiki, managu, or terere, eat them first with your dengu or beans, and finish with your ugali.',
    actionItemSw: 'Jaza nusu ya sahani na managu, terere au sukuma wiki, anza nazo pamoja na dengu, kisha umalizie na ugali.',
    evidenceBadgeEn: 'Diabetes Care Guideline',
    evidenceBadgeSw: 'Mwongozo wa Diabetes Care',
    doctorPrompt: 'How does food sequencing (veggies first, carbs last) optimize insulin release in African diets?',
  },
  {
    id: 'potassium-indigenous-greens',
    category: 'blood_pressure',
    categoryLabelEn: 'Blood Pressure & Sodium Balance',
    categoryLabelSw: 'Shinikizo la Damu & Chumvi',
    icon: '🥬',
    badgeColor: {
      bg: 'bg-secondary/10',
      border: 'border-secondary-ink/30',
      text: 'text-secondary-ink',
      glow: 'from-secondary/10',
    },
    titleEn: 'Potassium Counteracts Salt',
    titleSw: 'Madini ya Potassium Hupunguza Chumvi',
    tipEn: 'Kenyan traditional greens like Managu, Terere (Amaranth), and Kundeh are packed with potassium, which helps kidneys flush out excess sodium.',
    tipSw: 'Mboga za kienyeji kama Managu, Terere na Kunde zina madini mengi ya potassium yanayosaidia figo kutoa chumvi ya ziada mwilini.',
    mechanismEn: 'Potassium activates the sodium-potassium ATPase pump in renal tubules, widening blood vessels and lowering arterial pressure.',
    mechanismSw: 'Potassium husaidia kutanua kuta za mishipa ya damu na kuhimiza figo kutoa chumvi kupitia mkojo.',
    actionItemEn: 'Include at least one cup of lightly steamed indigenous greens daily without adding stock seasoning cubes.',
    actionItemSw: 'Kula angalau kikombe kimoja cha mboga za kienyeji kila siku bila kutumia cubes za bouillon/mchuzi.',
    evidenceBadgeEn: 'WHO Hypertension Protocol',
    evidenceBadgeSw: 'Itifaki ya Shinikizo ya WHO',
    doctorPrompt: 'Which Kenyan traditional vegetables have the highest potassium-to-sodium ratio for lowering systolic blood pressure?',
  },
  {
    id: 'visceral-fat-waist',
    category: 'glucose',
    categoryLabelEn: 'Metabolic & Waist Risk',
    categoryLabelSw: 'Afya ya Kiuno & Metaboli',
    icon: '📏',
    badgeColor: {
      bg: 'bg-accent-soft',
      border: 'border-accent/50',
      text: 'text-warn-ink',
      glow: 'from-accent-soft',
    },
    titleEn: 'Waist Size vs Total Weight',
    titleSw: 'Kipimo cha Kiuno dhidi ya Uzito',
    tipEn: 'Every 5 cm reduction in waist circumference reduces your risk of developing Type 2 Diabetes by approximately 20%.',
    tipSw: 'Kila upunguzaji wa sentimita 5 kwenye mzunguko wa kiuno hupunguza hatari ya kupata kisukari kwa takriban 20%.',
    mechanismEn: 'Visceral abdominal fat releases inflammatory cytokines and free fatty acids directly into the liver, sparking insulin resistance.',
    mechanismSw: 'Mafuta ya ndani ya tumbo humwaga mafuta ghafi kwenye ini na kuzuia insulini kufanya kazi vizuri mwilini.',
    actionItemEn: 'Measure your waist at the level of the navel once a month; target <94 cm for men and <80 cm for women.',
    actionItemSw: 'Pima kiuno chako usawa wa kitovu mara moja kwa mwezi; lengo liwe chini ya cm 94 kwa wanaume na chini ya cm 80 kwa wanawake.',
    evidenceBadgeEn: 'IDF Metabolic Consensus',
    evidenceBadgeSw: 'Makubaliano ya Kimataifa ya IDF',
    doctorPrompt: 'Why is waist circumference a stronger predictor of heart and diabetes risk than overall body mass index (BMI)?',
  },
  {
    id: 'morning-bp-consistency',
    category: 'medication',
    categoryLabelEn: 'Medication Timing',
    categoryLabelSw: 'Muda wa Kumeza Dawa',
    icon: '⏰',
    badgeColor: {
      bg: 'bg-secondary/10',
      border: 'border-secondary-ink/30',
      text: 'text-secondary-ink',
      glow: 'from-secondary/10',
    },
    titleEn: 'Same Time, Every Day',
    titleSw: 'Muda Ule Ule Kila Siku',
    tipEn: 'Taking blood pressure medicine at the exact same hour daily prevents dangerous morning blood pressure spikes when strokes are most common.',
    tipSw: 'Kumeza dawa ya shinikizo kwa saa ile ile kila siku huzuia shinikizo kupanda ghafla asubuhi ambapo hatari ya kiharusi huwa kubwa.',
    mechanismEn: 'Consistent dosing maintains a steady 24-hour plasma drug concentration, blunting the early morning catecholamine surge.',
    mechanismSw: 'Kumeza kwa wakati kunadumisha kiwango thabiti cha dawa mwilini saa 24 na kuzuia mshtuko wa mishipa asubuhi.',
    actionItemEn: 'Pair taking your prescribed pills with an automatic daily habit, like brushing teeth in the morning.',
    actionItemSw: 'Weka utaratibu wa kumeza dawa sambamba na tabia ya kila siku kama vile kupiga mswaki asubuhi.',
    evidenceBadgeEn: 'Lancet Cardiovascular Study',
    evidenceBadgeSw: 'Utafiti wa Magonjwa ya Moyo wa Lancet',
    doctorPrompt: 'What should I do if my blood pressure spikes in the early morning between 6 AM and 9 AM?',
  },
  {
    id: 'sleep-insulin-resistance',
    category: 'lifestyle',
    categoryLabelEn: 'Rest & Hormones',
    categoryLabelSw: 'Usingizi & Homoni',
    icon: '🌙',
    badgeColor: {
      bg: 'bg-secondary/10',
      border: 'border-secondary-ink/30',
      text: 'text-secondary-ink',
      glow: 'from-secondary/10',
    },
    titleEn: '7 Hours of Rest Protects Insulin',
    titleSw: 'Usingizi wa Saa 7 Hulinda Sukari',
    tipEn: 'Sleeping under 6 hours raises next-morning cortisol levels by over 30%, causing immediate insulin resistance and higher fasting glucose.',
    tipSw: 'Kulala chini ya saa 6 huongeza homoni ya msongo (cortisol) kwa zaidi ya 30%, na kuongeza sukari ya asubuhi.',
    mechanismEn: 'Sleep deprivation impairs nocturnal cellular repair and disrupts growth hormone pulsatility, reducing glucose clearance.',
    mechanismSw: 'Kukosa usingizi wa kutosha huzuia mwili kujisafisha usiku na kuufanya mfumo wa sukari kufanya kazi kwa shida.',
    actionItemEn: 'Aim for 7–8 hours of dark, quiet sleep and avoid heavy meals or screens within 60 minutes of bedtime.',
    actionItemSw: 'Lala saa 7 hadi 8 chumba chenye giza na tulivu, na epuka kula chakula kizito au kutazama simu kabla ya kulala.',
    evidenceBadgeEn: 'Sleep Medicine Reviews',
    evidenceBadgeSw: 'Mapitio ya Sayansi ya Usingizi',
    doctorPrompt: 'How does poor sleep quality affect fasting morning blood glucose readings?',
  },
  {
    id: 'deep-breathing-vagus',
    category: 'lifestyle',
    categoryLabelEn: 'Stress & Nervous System',
    categoryLabelSw: 'Msongo & Mfumo wa Neva',
    icon: '🫁',
    badgeColor: {
      bg: 'bg-risk-urgent/10',
      border: 'border-risk-urgent/50',
      text: 'text-risk-urgent-ink',
      glow: 'from-risk-urgent/10',
    },
    titleEn: '2 Minutes of Slow Breathing',
    titleSw: 'Dakika 2 za Kupumua Taratibu',
    tipEn: 'Taking 6 slow, deep belly breaths per minute for just 2 minutes triggers the vagus nerve and can temporarily lower systolic BP by 4–8 mmHg.',
    tipSw: 'Kupumua pumzi 6 ndefu za tumbo kwa dakika 2 tu hutuliza neva ya vagus na kushusha shinikizo la damu kwa pointi 4 hadi 8.',
    mechanismEn: 'Prolonged exhalations stimulate the parasympathetic nervous system, decreasing systemic vascular resistance and resting heart rate.',
    mechanismSw: 'Kutoa hewa taratibu kupitia mdomo hupunguza mshikamano wa misuli ya mishipa ya damu na kutuliza mapigo ya moyo.',
    actionItemEn: 'Inhale through your nose for 4 seconds, then slowly exhale through pursed lips for 6 seconds whenever feeling tense.',
    actionItemSw: 'Vuta pumzi puani kwa sekunde 4, kisha toa taratibu kupitia mdomo kwa sekunde 6 unapohisi uchovu au msongo.',
    evidenceBadgeEn: 'Journal of Hypertension',
    evidenceBadgeSw: 'Jarida la Shinikizo la Damu',
    doctorPrompt: 'Can daily vagus nerve breathing exercises create lasting reductions in baseline blood pressure?',
  },
  {
    id: 'whole-grain-sorghum',
    category: 'nutrition',
    categoryLabelEn: 'Whole Grains',
    categoryLabelSw: 'Nafaka Asili',
    icon: '🌾',
    badgeColor: {
      bg: 'bg-accent-soft',
      border: 'border-accent/50',
      text: 'text-warn-ink',
      glow: 'from-accent-soft',
    },
    titleEn: 'Switch from Sembe to Mtama (Sorghum)',
    titleSw: 'Badilisha Sembe Kuwa Mtama',
    tipEn: 'Replacing refined white sifted maize flour with whole sorghum (Mtama) or whole-ground Dona cuts carbohydrate absorption speed in half.',
    tipSw: 'Kubadilisha unga mweupe wa sembe na unga wa mtama au dona iliyosagwa na pumba hupunguza nusu kasi ya sukari kuingia mwilini.',
    mechanismEn: 'Sorghum is rich in slowly digestible starch and condensed tannins that inhibit alpha-amylase digestive enzymes.',
    mechanismSw: 'Mtama una virutubisho na nyuzi maalum zinazozuia vimeng’enya vya tumbo kubadilisha wanga kuwa sukari ghafla.',
    actionItemEn: 'Ask your local posho mill for pure Mtama flour or unrefined Dona rather than commercial Grade 1 sifted maize flour.',
    actionItemSw: 'Saga unga wa mtama safi au mahindi ya dona kwenye kinu cha posho badala ya kununua sembe iliyokobolewa.',
    evidenceBadgeEn: 'African Food Science Journal',
    evidenceBadgeSw: 'Jarida la Sayansi ya Chakula Afrika',
    doctorPrompt: 'What are the glycemic benefits of Sorghum (Mtama) and Finger Millet (Ulezi) compared to sifted white corn flour?',
  },
  {
    id: 'liquid-sugar-danger',
    category: 'glucose',
    categoryLabelEn: 'Sugar Traps',
    categoryLabelSw: 'Mitego ya Sukari',
    icon: '🥤',
    badgeColor: {
      bg: 'bg-risk-urgent/10',
      border: 'border-risk-urgent/50',
      text: 'text-risk-urgent-ink',
      glow: 'from-risk-urgent/10',
    },
    titleEn: 'Beware of Liquid Sugars in Tea',
    titleSw: 'Jihadhari na Sukari kwenye Chai',
    tipEn: 'Drinking tea with 3 teaspoons of sugar 3 times a day adds over 35 grams of fast-acting sucrose straight to your liver every single day.',
    tipSw: 'Kunywa vikombe 3 vya chai yenye vijiko 3 vya sukari kila siku kunaongeza zaidi ya gramu 35 za sukari safi moja kwa moja kwenye ini.',
    mechanismEn: 'Liquid sugars contain no fiber; they enter the portal circulation within 5 minutes, converting rapidly into liver triglycerides.',
    mechanismSw: 'Sukari ya vimiminika haina nyuzi; inafika kwenye ini ndani ya dakika 5 na kugeuka kuwa mafuta ya ini na tumbo.',
    actionItemEn: 'Gradually reduce sugar in tea by half a spoon each week until enjoying the natural herbal flavor of spiced black or ginger tea.',
    actionItemSw: 'Punguza nusu kijiko cha sukari kwenye chai kila wiki hadi uzoee kunywa chai ya tangawizi au mdalasini bila sukari.',
    evidenceBadgeEn: 'MoH Kenya NCD Dietary Advisory',
    evidenceBadgeSw: 'Ushauri wa Mlo wa NCD Wizara ya Afya',
    doctorPrompt: 'How does cutting added sugar from my tea help my blood sugar and weight?',
  },
  {
    id: 'leg-muscle-glucose-sink',
    category: 'activity',
    categoryLabelEn: 'Muscle & Metabolism',
    categoryLabelSw: 'Misuli & Metaboli',
    icon: '🦵',
    badgeColor: {
      bg: 'bg-primary-soft',
      border: 'border-primary-ink/30',
      text: 'text-primary-ink',
      glow: 'from-primary/10',
    },
    titleEn: 'Legs are Your Biggest Sugar Sinks',
    titleSw: 'Miguu Ndiyo Ghala Kubwa la Sukari',
    tipEn: 'Your thigh and calf muscles consume over 70% of glucose after meals. Just 15 chair squats can activate non-insulin glucose clearance.',
    tipSw: 'Misuli ya mapaja na miguu hutumia zaidi ya 70% ya sukari ya mwilini. Kuchuchumaa mara 15 tu husafisha sukari bila insulini.',
    mechanismEn: 'Contracting large skeletal muscles activates AMPK pathways, translocating glucose transporters directly to cell surfaces.',
    mechanismSw: 'Kushtua misuli mikubwa ya miguu kunafungua milango ya seli kuchukua sukari hata kwa mtu mwenye usugu wa insulini.',
    actionItemEn: 'Perform 10–15 sit-to-stand repetitions from a sturdy chair while watching evening news or during a work break.',
    actionItemSw: 'Simama na kuketi kwenye kiti mara 10 hadi 15 mfululizo unapotazama habari au unapopumzika kazini.',
    evidenceBadgeEn: 'Exercise Physiology Research',
    evidenceBadgeSw: 'Utafiti wa Sayansi ya Mazoezi',
    doctorPrompt: 'How do simple bodyweight squats or stair climbing help clear glucose in people with metabolic syndrome?',
  },
  {
    id: 'hibiscus-karkadeh-bp',
    category: 'blood_pressure',
    categoryLabelEn: 'Herbal & Vascular Health',
    categoryLabelSw: 'Mimea & Mishipa ya Damu',
    icon: '🌺',
    badgeColor: {
      bg: 'bg-risk-urgent/10',
      border: 'border-risk-urgent/50',
      text: 'text-risk-urgent-ink',
      glow: 'from-risk-urgent/10',
    },
    titleEn: 'Hibiscus (Karkadeh) Lowers Blood Pressure',
    titleSw: 'Chai ya Rosella / Karkadeh Hushusha Shinikizo',
    tipEn: 'In a small trial in adults with mildly raised blood pressure, three cups a day of unsweetened hibiscus tea lowered the top blood pressure number modestly. It does not replace prescribed treatment.',
    tipSw: 'Katika utafiti mdogo kwa watu wazima wenye shinikizo lililoongezeka kidogo, vikombe vitatu kwa siku vya chai ya rosella bila sukari vilishusha kidogo namba ya juu ya shinikizo. Haichukui nafasi ya matibabu uliyopewa.',
    mechanismEn: 'Anthocyanins in hibiscus naturally inhibit angiotensin-converting enzyme (ACE) and stimulate nitric oxide release from vascular endothelium.',
    mechanismSw: 'Virutubisho vya anthocyanin vinaweza kusaidia mishipa ya damu kutanuka.',
    actionItemEn: 'Brew dried hibiscus in hot water and drink it without sugar. If you take blood pressure medicine, ask your health worker before adding herbal teas.',
    actionItemSw: 'Chemsha maua makavu ya rosella kwenye maji moto na unywe bila sukari. Ukitumia dawa ya shinikizo, muulize mhudumu wa afya kabla ya kuongeza chai za mitishamba.',
    evidenceBadgeEn: 'Journal of Nutrition Clinical Trial',
    evidenceBadgeSw: 'Utafiti wa Kitabibu wa Jarida la Lishe',
    doctorPrompt: 'What does the evidence say about hibiscus tea and blood pressure?',
  },
  {
    id: 'portion-plate-ugali',
    category: 'nutrition',
    categoryLabelEn: 'African Healthy Plate',
    categoryLabelSw: 'Muundo wa Sahani Bora',
    icon: '🍽️',
    badgeColor: {
      bg: 'bg-accent-soft',
      border: 'border-accent/50',
      text: 'text-warn-ink',
      glow: 'from-accent-soft',
    },
    titleEn: 'The Half-Plate Vegetable Rule',
    titleSw: 'Kanuni ya Nusu Sahani ya Mboga',
    tipEn: 'Restricting the starch portion (Ugali, Rice, Chapati) to one-quarter of your plate and filling half with vegetables halts post-prandial insulin spikes.',
    tipSw: 'Kupunguza kiwango cha ugali au wali hadi robo ya sahani na kujaza nusu nzima na mboga za asili huzuia sukari kupanda kwa kasi.',
    mechanismEn: 'Limiting high-glycemic carbohydrates to 1 fist-sized portion prevents pancreas overstimulation and reduces liver triglyceride synthesis.',
    mechanismSw: 'Kudhibiti ukubwa wa tonge la ugali kiasi cha ngumi moja huzuia kongosho kuchoka na kuzuia mafuta kujilimbikiza kwenye ini.',
    actionItemEn: 'Divide your plate visually: 1/2 for leafy greens, 1/4 for protein (beans/fish/chicken), and 1/4 for your whole-grain carbohydrate.',
    actionItemSw: 'Gawa sahani yako: 1/2 mboga za majani (k.m. sukuma au managu), 1/4 protini (maharagwe/samaki), na 1/4 ugali wa dona.',
    evidenceBadgeEn: 'WHO Diabetes Nutrition Standard',
    evidenceBadgeSw: 'Kiwango cha Lishe ya Kisukari cha WHO',
    doctorPrompt: 'How can the healthy plate method be adapted to traditional East African staple meals?',
  },
  {
    id: 'lemon-vinegar-glucose',
    category: 'glucose',
    categoryLabelEn: 'Glycemic Hacks',
    categoryLabelSw: 'Mbinu za Kudhibiti Sukari',
    icon: '🍋',
    badgeColor: {
      bg: 'bg-primary-soft',
      border: 'border-primary-ink/30',
      text: 'text-primary-ink',
      glow: 'from-primary/10',
    },
    titleEn: 'Lemon Juice or Vinegar Before Meals',
    titleSw: 'Juisi ya Ndimu au Siki Kabla ya Mlo',
    tipEn: 'Adding 1 tablespoon of fresh lemon juice or organic vinegar to water before a carbohydrate meal lowers glucose surge by 20–30%.',
    tipSw: 'Kunywa kijiko 1 cha maji ya ndimu safi au siki ya tufaha kwenye glasi ya maji kabla ya kula ugali hupunguza kupanda kwa sukari kwa 20–30%.',
    mechanismEn: 'Acetic and citric acids temporarily deactivate salivary and pancreatic alpha-amylase enzymes, delaying starch breakdown into simple sugars.',
    mechanismSw: 'Asidi ya asili ya ndimu huchelewesha vimeng’enya vya mate na tumbo kuvunja wanga kuwa sukari ghafla.',
    actionItemEn: 'Squeeze half a fresh lemon into a glass of water and sip 5–10 minutes before eating your main lunch or dinner.',
    actionItemSw: 'Kamua nusu ndimu safi kwenye glasi ya maji na unywe dakika 5 hadi 10 kabla ya kuanza kula chakula cha mchana au usiku.',
    evidenceBadgeEn: 'European Journal of Clinical Nutrition',
    evidenceBadgeSw: 'Jarida la Ulaya la Lishe ya Kitabibu',
    doctorPrompt: 'What is the physiological mechanism behind lemon juice or acetic acid blunting blood glucose spikes?',
  },
]

/** Returns the deterministic daily health byte based on the day of the year (0 - 365) */
export function getDailyHealthByte(date: Date = new Date()): HealthByte {
  const startOfYear = new Date(date.getFullYear(), 0, 0)
  const diff = date.getTime() - startOfYear.getTime()
  const oneDay = 1000 * 60 * 60 * 24
  const dayOfYear = Math.floor(diff / oneDay)
  const index = Math.abs(dayOfYear) % DAILY_HEALTH_BYTES.length
  return DAILY_HEALTH_BYTES[index]
}

/** Returns a random health byte different from the current one */
export function getRandomHealthByte(currentId?: string): HealthByte {
  const pool = currentId ? DAILY_HEALTH_BYTES.filter((b) => b.id !== currentId) : DAILY_HEALTH_BYTES
  const randomIndex = Math.floor(Math.random() * pool.length)
  return pool[randomIndex] || DAILY_HEALTH_BYTES[0]
}

/** Returns a health byte by ID */
export function getHealthByteById(id: string): HealthByte | undefined {
  return DAILY_HEALTH_BYTES.find((b) => b.id === id)
}

/** Returns health bytes filtered by category */
export function getHealthBytesByCategory(category: string): HealthByte[] {
  if (category === 'all' || !category) return DAILY_HEALTH_BYTES
  return DAILY_HEALTH_BYTES.filter((b) => b.category === category)
}

/** Returns prioritized health bytes customized to a patient's screening results */
export function getRecommendedHealthBytes(options?: {
  hasDiabetes?: boolean
  findriscScore?: number
  sbp?: number | null
  dbp?: number | null
  worstBand?: string
}): HealthByte[] {
  if (!options) return DAILY_HEALTH_BYTES

  const { hasDiabetes, findriscScore = 0, sbp, dbp, worstBand } = options
  const hasHighBp = (sbp != null && sbp >= 135) || (dbp != null && dbp >= 85)
  const hasHighGlucoseRisk = hasDiabetes || findriscScore >= 12 || worstBand === 'high' || worstBand === 'very_high'

  const prioritizedIds: string[] = []

  if (hasHighGlucoseRisk) {
    prioritizedIds.push('food-sequencing', 'post-meal-walk', 'portion-plate-ugali', 'whole-grain-sorghum', 'lemon-vinegar-glucose', 'liquid-sugar-danger')
  }

  if (hasHighBp) {
    prioritizedIds.push('potassium-indigenous-greens', 'hibiscus-karkadeh-bp', 'morning-bp-consistency', 'deep-breathing-vagus')
  }

  // General healthy recommendations
  prioritizedIds.push('leg-muscle-glucose-sink', 'visceral-fat-waist', 'sleep-insulin-resistance')

  // Remove duplicates while preserving order
  const orderedList: HealthByte[] = []
  const seen = new Set<string>()

  for (const id of prioritizedIds) {
    if (!seen.has(id)) {
      seen.add(id)
      const found = DAILY_HEALTH_BYTES.find((b) => b.id === id)
      if (found) orderedList.push(found)
    }
  }

  // Append any remaining bytes
  for (const byte of DAILY_HEALTH_BYTES) {
    if (!seen.has(byte.id)) {
      seen.add(byte.id)
      orderedList.push(byte)
    }
  }

  return orderedList
}
