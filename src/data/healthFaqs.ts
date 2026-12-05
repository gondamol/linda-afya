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
    id: 't2d-weight-and-blood-sugar',
    category: 'diabetes',
    questionEn: 'Can losing weight change type 2 diabetes?',
    questionSw: 'Je, kupunguza uzito kunaweza kubadilisha kisukari cha aina ya 2?',
    summaryEn: 'Weight loss and healthier food often improve blood sugar. A few people, under a clinician, need less medicine, but this is not guaranteed.',
    summarySw: 'Kupunguza uzito na mlo bora mara nyingi huboresha sukari ya damu. Watu wachache, chini ya tabibu, huhitaji dawa kidogo, lakini si hakika.',
    answerEn: `**What the evidence says:**
In clinical trials, some people with recently diagnosed type 2 diabetes who lost a lot of weight under close medical supervision had normal blood sugar without diabetes medicine for a time. Doctors call this remission. It does not happen for everyone and it needs habits that last.

**What helps most people:**
• Losing some weight, especially around the waist.
• Fewer sugary drinks, sweets and refined staples (white bread, mandazi); more vegetables, beans and whole grains.
• Being active most days.

**Important:** never stop or change diabetes medicine on your own. Work with a health worker, who can check your sugar and adjust treatment safely.`,
    answerSw: `**Ushahidi unasema nini:**
Katika majaribio ya kitabibu, baadhi ya watu waliogunduliwa karibuni na kisukari cha aina ya 2 waliopunguza uzito mwingi chini ya usimamizi wa karibu wa daktari walikuwa na sukari ya kawaida bila dawa kwa muda. Madaktari huita hali hii *remission*. Haitokei kwa kila mtu na inahitaji tabia za kudumu.

**Kinachosaidia watu wengi:**
• Kupunguza uzito kiasi, hasa wa tumbo.
• Kupunguza vinywaji vya sukari, peremende na vyakula vilivyosafishwa (mkate mweupe, mandazi); kula mboga, maharagwe na nafaka nzima zaidi.
• Kufanya mazoezi siku nyingi.

**Muhimu:** usiache wala kubadilisha dawa za kisukari mwenyewe. Fanya kazi na mhudumu wa afya, anayeweza kupima sukari yako na kurekebisha matibabu kwa usalama.`,
    clinicalNoteEn: 'Any change to diabetes medicine must be guided by a clinician.',
    clinicalNoteSw: 'Mabadiliko yoyote ya dawa za kisukari lazima yaongozwe na tabibu.',
    suggestedPrompt: 'Which everyday food and activity changes help with blood sugar, and what should I discuss with my health worker?',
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
    clinicalNoteEn: 'If you take diabetes medicine that can lower blood sugar, carry a few glucose sweets or sugar packets.',
    clinicalNoteSw: 'Ukitumia dawa ya kisukari inayoweza kushusha sukari, beba peremende au pakiti ndogo za sukari.',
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
• **Danger of Sudden Rebound:** Stopping blood pressure medicine suddenly, without your health worker's advice, can make blood pressure rise sharply (**rebound hypertension**) and raise the risk of stroke.
• **Safe Path to Dose Reduction:** If sustained lifestyle changes (diet, 10kg weight loss) permanently lower your baseline, your medical doctor or clinical officer will safely taper your dosages under observation.`,
    answerSw: `• **Ukweli wa Dawa:** Vipimo vyako vikiwa 120/80 au sukari 5.5 mmol/L, inamaanisha **dawa inafanya kazi vizuri mwilini**, si kwamba ugonjwa umekwisha kabisa.
• **Hatari ya Kuacha Ghafla:** Kuacha dawa za shinikizo ghafla bila ushauri wa mhudumu wa afya husababisha shinikizo kupanda kwa kasi sana (*rebound spike*) na kuleta hatari ya kiharusi (stroke).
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
    summaryEn: 'Ask your health worker or pharmacist what to do for your medicine. Never take a double dose unless they tell you to.',
    summarySw: 'Muulize mhudumu wa afya au mfamasia nini cha kufanya kwa dawa yako. Usimeze dozi mbili kwa pamoja isipokuwa wakikuambia.',
    answerEn: `• **It depends on the medicine:** What to do after a missed dose is different for different medicines, so ask your health worker or pharmacist, or read the leaflet that came with it.
• **Do not double up** unless they tell you to: taking two at once to "make up" can make blood pressure or blood sugar drop too low.
• **Feeling unwell?** If you feel very dizzy, faint, confused or have chest pain, get help now.
• **Tip for remembering:** Link your medicine time to a daily habit, such as brushing your teeth, or set a phone alarm.`,
    answerSw: `• **Inategemea dawa:** Nini cha kufanya baada ya kusahau dozi ni tofauti kwa dawa tofauti, kwa hiyo muulize mhudumu wa afya au mfamasia, au soma karatasi iliyokuja na dawa.
• **Usimeze dozi mbili kwa pamoja** isipokuwa wakikuambia: kumeza mbili kwa mara moja kunaweza kushusha shinikizo au sukari kupita kiasi.
• **Unajisikia vibaya?** Ukihisi kizunguzungu kikali, kuzimia, kuchanganyikiwa au maumivu ya kifua, pata msaada sasa.
• **Ushauri wa kukumbuka:** Unganisha muda wa dawa na tabia ya kila siku kama kupiga mswaki, au weka kengele kwenye simu.`,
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
