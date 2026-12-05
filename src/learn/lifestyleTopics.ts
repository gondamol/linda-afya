// Everyday-habit lessons. Every figure here comes from the source named on the
// lesson (WHO fact sheets and guides); nothing is estimated. No medicine names
// or doses. Marked reviewStatus 'pending' until a Kenyan clinician and a native
// Kiswahili speaker have reviewed them (see private/ readiness review).

import type { LearnTopic } from './content'

export const LIFESTYLE_TOPICS: LearnTopic[] = [
  {
    id: 'salt',
    icon: '🥗',
    accent: 'bg-accent',
    reviewStatus: 'pending',
    title: { en: 'Cut the salt', sw: 'Punguza chumvi' },
    summary: {
      en: 'Why less salt protects your blood pressure, and easy ways to cut it.',
      sw: 'Kwa nini chumvi kidogo hulinda shinikizo la damu, na njia rahisi za kuipunguza.',
    },
    sections: [
      {
        h: { en: 'Salt raises blood pressure', sw: 'Chumvi hupandisha shinikizo la damu' },
        p: {
          en: 'Too much salt raises blood pressure, which leads to heart attacks and strokes. WHO advises adults to eat less than 5 grams of salt a day — just under one level teaspoon, counting all the salt in all your food.',
          sw: 'Chumvi nyingi hupandisha shinikizo la damu, ambalo husababisha mshtuko wa moyo na kiharusi. WHO inashauri watu wazima kula chini ya gramu 5 za chumvi kwa siku — chini kidogo ya kijiko kidogo kimoja, ukihesabu chumvi yote katika chakula chako chote.',
        },
      },
      {
        h: { en: 'Where the salt hides', sw: 'Chumvi hujificha wapi' },
        bullets: [
          { en: 'Salt added at the table and while cooking.', sw: 'Chumvi inayoongezwa mezani na wakati wa kupika.' },
          { en: 'Stock cubes, soup powders and ready sauces.', sw: 'Viungo vya supu, unga wa supu na michuzi iliyo tayari.' },
          { en: 'Bread, sausages, smokies and other processed meats.', sw: 'Mkate, soseji, smokie na nyama nyingine zilizosindikwa.' },
          { en: 'Crisps and salty snacks.', sw: 'Krisps na vitafunio vyenye chumvi.' },
        ],
      },
      {
        h: { en: 'Easy ways to cut it', sw: 'Njia rahisi za kuipunguza' },
        bullets: [
          { en: 'Taste food before adding salt, and take the salt off the table.', sw: 'Onja chakula kabla ya kuongeza chumvi, na ondoa chumvi mezani.' },
          { en: 'Flavour with onion, garlic, ginger, dhania, tomato or lemon instead.', sw: 'Ongeza ladha kwa kitunguu, kitunguu saumu, tangawizi, dhania, nyanya au limau badala yake.' },
          { en: 'Use fewer stock cubes, and choose fresh food over packaged food.', sw: 'Tumia viungo vya supu vichache, na chagua chakula freshi badala ya cha pakiti.' },
          { en: 'Cut down slowly: your taste adjusts within a few weeks.', sw: 'Punguza polepole: ladha yako huzoea ndani ya wiki chache.' },
        ],
      },
    ],
    source: 'WHO fact sheets: Salt reduction; Healthy diet.',
  },
  {
    id: 'smoking',
    icon: '🚭',
    accent: 'bg-risk-urgent',
    reviewStatus: 'pending',
    title: { en: 'Stop smoking', sw: 'Acha kuvuta sigara' },
    summary: {
      en: 'What tobacco does to the heart, and what changes when you quit.',
      sw: 'Tumbaku hufanya nini kwa moyo, na nini hubadilika ukiacha.',
    },
    sections: [
      {
        h: { en: 'Tobacco harms the heart', sw: 'Tumbaku hudhuru moyo' },
        p: {
          en: 'Tobacco kills more than 7 million people every year, through heart disease, stroke, lung disease and cancer. There is no safe level of second-hand smoke, so smoking also harms the people you live with.',
          sw: 'Tumbaku huua zaidi ya watu milioni 7 kila mwaka, kupitia magonjwa ya moyo, kiharusi, magonjwa ya mapafu na saratani. Hakuna kiwango salama cha moshi wa sigara wa wengine, kwa hiyo kuvuta pia huwadhuru unaoishi nao.',
        },
      },
      {
        h: { en: 'Your body starts healing quickly', sw: 'Mwili wako huanza kupona haraka' },
        bullets: [
          { en: 'Within 20 minutes: heart rate and blood pressure drop.', sw: 'Ndani ya dakika 20: mapigo ya moyo na shinikizo la damu hushuka.' },
          { en: 'After 12 hours: carbon monoxide in the blood returns to normal.', sw: 'Baada ya saa 12: gesi ya kaboni monoksidi kwenye damu hurudi kawaida.' },
          { en: 'After 1 year: the risk of heart disease is about half that of a smoker.', sw: 'Baada ya mwaka 1: hatari ya ugonjwa wa moyo ni karibu nusu ya mvutaji.' },
          { en: 'After 5 to 15 years: stroke risk falls to that of a non-smoker.', sw: 'Baada ya miaka 5 hadi 15: hatari ya kiharusi hushuka kufikia ya asiyevuta.' },
        ],
      },
      {
        h: { en: 'How to quit', sw: 'Jinsi ya kuacha' },
        bullets: [
          { en: 'Choose a quit day and tell your family and friends.', sw: 'Chagua siku ya kuacha na uwaambie familia na marafiki.' },
          { en: 'Remove cigarettes, lighters and ashtrays from home.', sw: 'Ondoa sigara, viberiti na vyombo vya majivu nyumbani.' },
          { en: 'When a craving comes, wait it out: drink water, walk, or call someone.', sw: 'Hamu ikija, isubiri ipite: kunywa maji, tembea, au mpigie mtu simu.' },
          { en: 'Ask a health worker for support: help from a counsellor more than doubles the chance of quitting.', sw: 'Omba msaada kwa mhudumu wa afya: msaada wa mshauri huongeza zaidi ya mara mbili nafasi ya kuacha.' },
        ],
      },
    ],
    source: 'WHO fact sheet: Tobacco; WHO Q&A: Health benefits of smoking cessation.',
  },
  {
    id: 'stress',
    icon: '🌿',
    accent: 'bg-secondary',
    reviewStatus: 'pending',
    title: { en: 'Handle stress', sw: 'Kukabiliana na msongo' },
    summary: {
      en: 'Simple skills for hard days, and when to ask for help.',
      sw: 'Ujuzi rahisi kwa siku ngumu, na wakati wa kuomba msaada.',
    },
    sections: [
      {
        h: { en: 'Stress affects your health', sw: 'Msongo huathiri afya yako' },
        p: {
          en: 'Stress is a normal reaction to hard times. When it lasts, it can make it harder to sleep, eat well, stay active and look after a long-term condition. A few minutes of practice each day can help.',
          sw: 'Msongo ni hali ya kawaida wakati wa magumu. Ukidumu, unaweza kufanya iwe vigumu kulala, kula vizuri, kufanya mazoezi na kutunza ugonjwa wa muda mrefu. Dakika chache za mazoezi kila siku zinaweza kusaidia.',
        },
      },
      {
        h: { en: 'A one-minute grounding exercise', sw: 'Zoezi la dakika moja la kutuliza' },
        bullets: [
          { en: 'Notice what you are thinking and feeling, without fighting it.', sw: 'Tambua unachofikiri na kuhisi, bila kupigana nacho.' },
          { en: 'Slow your breathing: breathe in gently, then breathe out a little longer.', sw: 'Punguza kasi ya kupumua: vuta pumzi taratibu, kisha toa pumzi kwa muda mrefu kidogo.' },
          { en: 'Press your feet into the floor and feel the ground under you.', sw: 'Bonyeza miguu sakafuni na uhisi ardhi chini yako.' },
          { en: 'Look around and name a few things you can see and hear.', sw: 'Tazama pande zote na utaje vitu vichache unavyoona na kusikia.' },
        ],
      },
      {
        h: { en: 'Keep doing what matters', sw: 'Endelea kufanya yaliyo muhimu' },
        bullets: [
          { en: 'Talk with someone you trust.', sw: 'Zungumza na mtu unayemwamini.' },
          { en: 'Keep small routines: meals, a walk, prayer or time with family.', sw: 'Dumisha ratiba ndogo: milo, matembezi, sala au muda na familia.' },
          { en: 'Be kind to yourself and to others.', sw: 'Kuwa mpole kwako mwenyewe na kwa wengine.' },
          { en: 'If you have thoughts of harming yourself, get help now: go to a health facility or call Kenya Red Cross on 1199.', sw: 'Ukiwa na mawazo ya kujidhuru, pata msaada sasa: nenda kituo cha afya au piga simu Msalaba Mwekundu wa Kenya 1199.' },
        ],
      },
    ],
    source: 'WHO: Doing What Matters in Times of Stress (illustrated guide).',
  },
  {
    id: 'move',
    icon: '🏃',
    accent: 'bg-primary',
    reviewStatus: 'pending',
    title: { en: 'Move more', sw: 'Fanya mazoezi zaidi' },
    summary: {
      en: 'How much activity you need, and how to fit it into a normal day.',
      sw: 'Kiasi cha mazoezi unachohitaji, na jinsi ya kuyaweka katika siku ya kawaida.',
    },
    sections: [
      {
        h: { en: 'Aim for 150 minutes a week', sw: 'Lenga dakika 150 kwa wiki' },
        p: {
          en: 'WHO advises adults to do at least 150 minutes of moderate activity every week: for example, 30 minutes on 5 days. Moderate means you breathe faster but can still talk.',
          sw: 'WHO inashauri watu wazima kufanya angalau dakika 150 za mazoezi ya wastani kila wiki: kwa mfano, dakika 30 siku 5. Wastani maana yake unapumua haraka zaidi lakini bado unaweza kuongea.',
        },
      },
      {
        h: { en: 'What it does for you', sw: 'Inakusaidia vipi' },
        bullets: [
          { en: 'Lowers the risk of high blood pressure, type 2 diabetes and heart disease.', sw: 'Hupunguza hatari ya shinikizo la damu, kisukari aina ya 2 na ugonjwa wa moyo.' },
          { en: 'Improves sleep and mood.', sw: 'Huboresha usingizi na hali ya moyo.' },
          { en: 'Helps keep a healthy weight and waist.', sw: 'Husaidia kudumisha uzito na kiuno vyenye afya.' },
        ],
      },
      {
        h: { en: 'Fit it into your day', sw: 'Iweke katika siku yako' },
        bullets: [
          { en: 'Walk briskly to the market, church or work instead of taking a matatu or boda for short trips.', sw: 'Tembea kwa kasi kwenda sokoni, kanisani au kazini badala ya matatu au boda kwa safari fupi.' },
          { en: 'Take a 10-minute walk after meals.', sw: 'Tembea dakika 10 baada ya milo.' },
          { en: 'Farming, digging and carrying count too.', sw: 'Kulima, kuchimba na kubeba pia kunahesabika.' },
          { en: 'Start small and add a few minutes each week.', sw: 'Anza kidogo na uongeze dakika chache kila wiki.' },
        ],
      },
    ],
    source: 'WHO fact sheet: Physical activity.',
  },
  {
    id: 'sugar',
    icon: '🥤',
    accent: 'bg-risk-high',
    reviewStatus: 'pending',
    title: { en: 'Less sugar, more vegetables', sw: 'Sukari kidogo, mboga zaidi' },
    summary: {
      en: 'Sugary drinks, hidden sugar, and filling your plate the healthy way.',
      sw: 'Vinywaji vitamu, sukari iliyojificha, na kujaza sahani kwa njia ya afya.',
    },
    sections: [
      {
        h: { en: 'How much sugar is too much', sw: 'Sukari kiasi gani ni nyingi' },
        p: {
          en: 'WHO advises keeping added sugar to less than 10% of daily energy — about 12 level teaspoons a day for most adults — and less than 5% is better. One bottle of soda can hold most of that.',
          sw: 'WHO inashauri sukari iliyoongezwa iwe chini ya 10% ya nishati ya siku — karibu vijiko vidogo 12 kwa siku kwa watu wazima wengi — na chini ya 5% ni bora zaidi. Chupa moja ya soda inaweza kuwa na sehemu kubwa ya hiyo.',
        },
      },
      {
        h: { en: 'Easy swaps', sw: 'Mbadala rahisi' },
        bullets: [
          { en: 'Water instead of soda or packet juice.', sw: 'Maji badala ya soda au juisi ya pakiti.' },
          { en: 'Tea with less sugar, cutting a spoon at a time.', sw: 'Chai yenye sukari kidogo, ukipunguza kijiko kimoja kimoja.' },
          { en: 'Fruit instead of mandazi, cakes or biscuits.', sw: 'Matunda badala ya mandazi, keki au biskuti.' },
        ],
      },
      {
        h: { en: 'Fill half the plate with vegetables', sw: 'Jaza nusu ya sahani kwa mboga' },
        p: {
          en: 'Aim for at least 400 grams of fruit and vegetables a day — about five handfuls. Fill half your plate with greens like sukuma, managu or terere, a quarter with ugali or rice (whole grain if you can), and a quarter with beans, fish, eggs or meat.',
          sw: 'Lenga angalau gramu 400 za matunda na mboga kwa siku — karibu viganja vitano. Jaza nusu ya sahani kwa mboga za majani kama sukuma, managu au terere, robo kwa ugali au wali (nafaka nzima ukiweza), na robo kwa maharagwe, samaki, mayai au nyama.',
        },
      },
    ],
    source: 'WHO fact sheet: Healthy diet.',
  },
  {
    id: 'alcohol',
    icon: '🍽️',
    accent: 'bg-secondary',
    reviewStatus: 'pending',
    title: { en: 'Alcohol and your health', sw: 'Pombe na afya yako' },
    summary: {
      en: 'What alcohol does to the body, and how to cut down.',
      sw: 'Pombe hufanya nini mwilini, na jinsi ya kupunguza.',
    },
    sections: [
      {
        h: { en: 'No amount is risk-free', sw: 'Hakuna kiasi kisicho na hatari' },
        p: {
          en: 'WHO says no form of drinking is risk-free. Alcohol causes heart disease, liver disease and several cancers, and makes injuries, depression and anxiety more likely.',
          sw: 'WHO inasema hakuna aina ya unywaji isiyo na hatari. Pombe husababisha ugonjwa wa moyo, ugonjwa wa ini na aina kadhaa za saratani, na huongeza uwezekano wa majeraha, msongo wa mawazo na wasiwasi.',
        },
      },
      {
        h: { en: 'Ways to cut down', sw: 'Njia za kupunguza' },
        bullets: [
          { en: 'Choose some alcohol-free days every week.', sw: 'Chagua siku kadhaa bila pombe kila wiki.' },
          { en: 'Drink water or soft drinks in between.', sw: 'Kunywa maji au vinywaji visivyo na pombe katikati.' },
          { en: 'Avoid places and times where you usually drink a lot.', sw: 'Epuka mahali na nyakati unazokunywa sana kwa kawaida.' },
          { en: 'If it is hard to cut down, a health worker can help.', sw: 'Ikiwa ni vigumu kupunguza, mhudumu wa afya anaweza kusaidia.' },
        ],
      },
    ],
    source: 'WHO fact sheet: Alcohol.',
  },
  {
    id: 'medicines',
    icon: '⏰',
    accent: 'bg-primary',
    reviewStatus: 'pending',
    title: { en: 'Taking your medicines', sw: 'Kutumia dawa zako' },
    summary: {
      en: 'Getting the most from medicine a health worker prescribed.',
      sw: 'Kupata manufaa kamili ya dawa uliyoandikiwa na mhudumu wa afya.',
    },
    sections: [
      {
        h: { en: 'Keep taking it', sw: 'Endelea kuitumia' },
        p: {
          en: 'Medicine for blood pressure or diabetes works only while you take it. Feeling well usually means it is working, not that you can stop. Never stop or change a medicine without asking your health worker.',
          sw: 'Dawa ya shinikizo la damu au kisukari hufanya kazi tu unapoitumia. Kujisikia vizuri kwa kawaida maana yake inafanya kazi, si kwamba unaweza kuacha. Usiache wala kubadilisha dawa bila kumuuliza mhudumu wako wa afya.',
        },
      },
      {
        h: { en: 'Simple habits that help', sw: 'Tabia rahisi zinazosaidia' },
        bullets: [
          { en: 'Take it at the same time each day, linked to a habit like brushing your teeth.', sw: 'Itumie wakati uleule kila siku, ukiunganisha na tabia kama kupiga mswaki.' },
          { en: 'Set a phone alarm as a reminder.', sw: 'Weka kengele ya simu kama ukumbusho.' },
          { en: 'Get a refill before you run out.', sw: 'Pata dawa nyingine kabla haijaisha.' },
          { en: 'Bring all your medicines to every clinic visit.', sw: 'Beba dawa zako zote kila unapoenda kliniki.' },
        ],
      },
      {
        h: { en: 'Ask questions', sw: 'Uliza maswali' },
        p: {
          en: 'If you get side effects, cannot afford a medicine or keep forgetting doses, tell your health worker. There is usually a solution, and stopping on your own can be dangerous.',
          sw: 'Ukipata madhara, usipoweza kumudu dawa au ukiendelea kusahau dozi, mwambie mhudumu wako wa afya. Mara nyingi kuna suluhisho, na kuacha mwenyewe kunaweza kuwa hatari.',
        },
      },
    ],
    source: 'General patient guidance; check details with your health worker or pharmacist.',
  },
  {
    id: 'bp-reading',
    icon: '🩺',
    accent: 'bg-risk-urgent',
    reviewStatus: 'pending',
    title: { en: 'Getting a good BP reading', sw: 'Kupata kipimo sahihi cha BP' },
    summary: {
      en: 'How to sit and measure so the number can be trusted.',
      sw: 'Jinsi ya kukaa na kupima ili namba iaminike.',
    },
    sections: [
      {
        h: { en: 'Before you measure', sw: 'Kabla ya kupima' },
        bullets: [
          { en: 'Sit quietly for 5 minutes first.', sw: 'Kaa kimya kwa dakika 5 kwanza.' },
          { en: 'Avoid smoking, exercise and tea or coffee in the 30 minutes before.', sw: 'Epuka kuvuta sigara, mazoezi na chai au kahawa dakika 30 kabla.' },
          { en: 'Empty your bladder.', sw: 'Nenda haja ndogo kwanza.' },
        ],
      },
      {
        h: { en: 'While measuring', sw: 'Wakati wa kupima' },
        bullets: [
          { en: 'Back supported, feet flat on the floor, legs not crossed.', sw: 'Mgongo umeegemea, miguu imekaa sakafuni, miguu haijapishana.' },
          { en: 'Arm resting on a table at heart level, cuff on bare skin.', sw: 'Mkono umepumzika mezani usawa wa moyo, mkanda kwenye ngozi bila nguo.' },
          { en: 'Use the right cuff size and do not talk.', sw: 'Tumia mkanda wa ukubwa sahihi na usiongee.' },
        ],
      },
      {
        h: { en: 'Take two readings', sw: 'Pima mara mbili' },
        p: {
          en: 'Take two readings a minute or two apart and write both down. One high reading is not a diagnosis: a health worker confirms high blood pressure with readings on different days. A very high reading, or one with chest pain, weakness or a bad headache, needs care today.',
          sw: 'Pima mara mbili kwa kuachana dakika moja au mbili na uandike zote. Kipimo kimoja cha juu si utambuzi: mhudumu wa afya huthibitisha shinikizo la juu kwa vipimo vya siku tofauti. Kipimo cha juu sana, au chenye maumivu ya kifua, udhaifu au kichwa kikali, kinahitaji huduma leo.',
        },
      },
    ],
    source: 'WHO HEARTS technical package (blood pressure measurement).',
  },
  {
    id: 'feet',
    icon: '🦵',
    accent: 'bg-accent',
    reviewStatus: 'pending',
    title: { en: 'Caring for your feet', sw: 'Kutunza miguu yako' },
    summary: {
      en: 'For people with diabetes: daily checks that prevent serious wounds.',
      sw: 'Kwa wenye kisukari: ukaguzi wa kila siku unaozuia vidonda hatari.',
    },
    sections: [
      {
        h: { en: 'Why feet matter in diabetes', sw: 'Kwa nini miguu ni muhimu kwa kisukari' },
        p: {
          en: 'Diabetes can reduce feeling in the feet and slow healing, so a small cut can turn into a serious wound without you noticing. Checking your feet every day catches problems early.',
          sw: 'Kisukari kinaweza kupunguza hisia miguuni na kuchelewesha kupona, kwa hiyo jeraha dogo linaweza kuwa kidonda hatari bila wewe kugundua. Kukagua miguu kila siku hugundua matatizo mapema.',
        },
      },
      {
        h: { en: 'Every day', sw: 'Kila siku' },
        bullets: [
          { en: 'Look at your feet, including between the toes. Use a mirror or ask someone.', sw: 'Angalia miguu yako, pamoja na katikati ya vidole. Tumia kioo au muombe mtu.' },
          { en: 'Wash and dry them well, especially between the toes.', sw: 'Ioshe na uikaushe vizuri, hasa katikati ya vidole.' },
          { en: 'Wear shoes or sandals, even at home. Do not walk barefoot.', sw: 'Vaa viatu au sandali, hata nyumbani. Usitembee bila viatu.' },
          { en: 'Check inside your shoes for stones before putting them on.', sw: 'Kagua ndani ya viatu kama kuna mawe kabla ya kuvaa.' },
        ],
      },
      {
        h: { en: 'Get care today if you see', sw: 'Pata huduma leo ukiona' },
        bullets: [
          { en: 'A sore or wound that is not healing.', sw: 'Kidonda au jeraha lisilopona.' },
          { en: 'Redness, swelling, heat or pus.', sw: 'Wekundu, uvimbe, joto au usaha.' },
          { en: 'A toe or part of the foot that turns black, blue or cold.', sw: 'Kidole au sehemu ya mguu inayogeuka nyeusi, bluu au baridi.' },
        ],
      },
    ],
    source: 'IWGDF guidelines on prevention of diabetic foot ulcers; danger signs in Linda Afya.',
  },
]
