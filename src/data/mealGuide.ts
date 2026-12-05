// Offline meal guide: recognises common Kenyan foods in a short description
// and gives qualitative guidance (how strongly the meal tends to raise blood
// sugar, whether it is likely salty, practical swaps). It gives no numbers:
// no glycaemic load, calories or scores, because those depend on portion and
// recipe and cannot be read from a sentence. Health education, not dietetics.
// Used by the meal page when offline and by /api/gemini/meal-analysis when no
// model is configured.

import type { Lang } from '../i18n/strings.js'

export type Level = 'Low' | 'Moderate' | 'High'

type Bi = { en: string; sw: string }

interface Food {
  id: string
  words: string[]
  name: Bi
  sugar: Level
  salty?: boolean
  fried?: boolean
  swap?: { alternative: Bi; benefit: Bi }
}

const WHOLE_GRAIN_BENEFIT: Bi = {
  en: 'Whole grains have more fibre, so blood sugar rises more slowly.',
  sw: 'Nafaka nzima zina nyuzinyuzi zaidi, kwa hiyo sukari hupanda polepole.',
}

const FOODS: Food[] = [
  {
    id: 'ugali',
    words: ['ugali', 'sembe', 'posho', 'maize flour', 'unga'],
    name: { en: 'White maize ugali', sw: 'Ugali wa sembe' },
    sugar: 'High',
    swap: { alternative: { en: 'Ugali from whole maize (dona), millet or sorghum flour, and a smaller portion', sw: 'Ugali wa dona, wimbi au mtama, na kiasi kidogo zaidi' }, benefit: WHOLE_GRAIN_BENEFIT },
  },
  {
    id: 'chapati',
    words: ['chapati', 'chapo', 'paratha'],
    name: { en: 'Chapati', sw: 'Chapati' },
    sugar: 'High',
    fried: true,
    swap: { alternative: { en: 'One chapati made partly with whole-wheat flour, with beans and greens', sw: 'Chapati moja ya unga wa ngano nzima kwa sehemu, pamoja na maharagwe na mboga' }, benefit: WHOLE_GRAIN_BENEFIT },
  },
  {
    id: 'mandazi',
    words: ['mandazi', 'maandazi', 'doughnut', 'donut', 'kaimati'],
    name: { en: 'Mandazi', sw: 'Mandazi' },
    sugar: 'High',
    fried: true,
    swap: { alternative: { en: 'Boiled sweet potato or arrowroot (nduma), or a boiled egg', sw: 'Viazi vitamu au nduma vilivyochemshwa, au yai la kuchemsha' }, benefit: { en: 'Not fried and less refined flour, so less fat and a gentler rise in blood sugar.', sw: 'Havijakaangwa na vina unga mweupe kidogo, kwa hiyo mafuta machache na sukari hupanda polepole.' } },
  },
  {
    id: 'rice',
    words: ['rice', 'wali', 'pilau', 'biryani'],
    name: { en: 'White rice', sw: 'Wali mweupe' },
    sugar: 'High',
    swap: { alternative: { en: 'Brown rice or a smaller portion of rice with more beans and vegetables', sw: 'Wali wa kahawia au wali kidogo zaidi pamoja na maharagwe na mboga zaidi' }, benefit: WHOLE_GRAIN_BENEFIT },
  },
  {
    id: 'bread',
    words: ['bread', 'mkate', 'toast'],
    name: { en: 'White bread', sw: 'Mkate mweupe' },
    sugar: 'High',
    swap: { alternative: { en: 'Whole-grain (brown) bread, or eggs and vegetables instead', sw: 'Mkate wa nafaka nzima (kahawia), au mayai na mboga badala yake' }, benefit: WHOLE_GRAIN_BENEFIT },
  },
  {
    id: 'sugary-drink',
    words: ['soda', 'fruit juice', 'packet juice', 'sugar', 'sukari', 'sweet tea', 'chai tamu', 'sweetened', 'energy drink', 'cake', 'biscuit'],
    name: { en: 'Added sugar or sweet drinks', sw: 'Sukari iliyoongezwa au vinywaji vitamu' },
    sugar: 'High',
    swap: { alternative: { en: 'Tea or coffee without sugar, or water', sw: 'Chai au kahawa bila sukari, au maji' }, benefit: { en: 'Sugary drinks raise blood sugar quickly and add calories without filling you up.', sw: 'Vinywaji vitamu hupandisha sukari haraka na huongeza kalori bila kushibisha.' } },
  },
  {
    id: 'chips',
    words: ['chips', 'fries', 'crisps', 'samosa', 'bhajia'],
    name: { en: 'Chips and fried snacks', sw: 'Chipsi na vitafunio vya kukaanga' },
    sugar: 'High',
    salty: true,
    fried: true,
    swap: { alternative: { en: 'Boiled or roasted potatoes, arrowroot or sweet potato, without added salt', sw: 'Viazi, nduma au viazi vitamu vya kuchemsha au kuchoma, bila chumvi ya ziada' }, benefit: { en: 'Less fat and less salt than deep-fried snacks.', sw: 'Mafuta na chumvi kidogo kuliko vitafunio vya kukaanga.' } },
  },
  {
    id: 'potato',
    words: ['mukimo', 'potato', 'viazi', 'mashed'],
    name: { en: 'Potatoes or mukimo', sw: 'Viazi au mukimo' },
    sugar: 'Moderate',
  },
  {
    id: 'sweet-potato',
    words: ['sweet potato', 'viazi vitamu', 'arrowroot', 'nduma', 'cassava', 'muhogo', 'yam'],
    name: { en: 'Sweet potato, arrowroot or cassava', sw: 'Viazi vitamu, nduma au muhogo' },
    sugar: 'Moderate',
  },
  {
    id: 'githeri',
    words: ['githeri', 'muthokoi', 'nyoyo'],
    name: { en: 'Githeri', sw: 'Githeri' },
    sugar: 'Moderate',
  },
  {
    id: 'porridge',
    words: ['uji', 'porridge'],
    name: { en: 'Porridge (uji)', sw: 'Uji' },
    sugar: 'Moderate',
    swap: { alternative: { en: 'Uji from millet or sorghum flour, with little or no sugar', sw: 'Uji wa wimbi au mtama, bila sukari au kidogo sana' }, benefit: WHOLE_GRAIN_BENEFIT },
  },
  {
    id: 'beans',
    words: ['bean', 'maharagwe', 'ndengu', 'green grams', 'lentil', 'kamande', 'njahi', 'madondo', 'peas', 'mbaazi'],
    name: { en: 'Beans and lentils', sw: 'Maharagwe na dengu' },
    sugar: 'Low',
  },
  {
    id: 'greens',
    words: ['sukuma', 'managu', 'terere', 'kunde', 'spinach', 'kale', 'cabbage', 'kabichi', 'greens', 'mboga', 'vegetable', 'salad', 'kachumbari', 'saga', 'mrenda'],
    name: { en: 'Green vegetables', sw: 'Mboga za majani' },
    sugar: 'Low',
  },
  {
    id: 'fish',
    words: ['fish', 'samaki', 'tilapia', 'omena', 'dagaa'],
    name: { en: 'Fish', sw: 'Samaki' },
    sugar: 'Low',
  },
  {
    id: 'meat',
    words: ['nyama', 'beef', 'meat', 'goat', 'mbuzi', 'chicken', 'kuku', 'choma'],
    name: { en: 'Meat or chicken', sw: 'Nyama au kuku' },
    sugar: 'Low',
  },
  {
    id: 'processed-meat',
    words: ['sausage', 'smokie', 'smokies', 'bacon', 'ham'],
    name: { en: 'Processed meat', sw: 'Nyama iliyosindikwa' },
    sugar: 'Low',
    salty: true,
    swap: { alternative: { en: 'Eggs, beans or fresh fish instead of sausages or smokies', sw: 'Mayai, maharagwe au samaki freshi badala ya soseji au smokie' }, benefit: { en: 'Processed meats are usually high in salt, which raises blood pressure.', sw: 'Nyama zilizosindikwa huwa na chumvi nyingi, inayopandisha shinikizo la damu.' } },
  },
  {
    id: 'avocado',
    words: ['avocado', 'parachichi'],
    name: { en: 'Avocado', sw: 'Parachichi' },
    sugar: 'Low',
  },
  {
    id: 'egg',
    words: ['egg', 'mayai', 'yai'],
    name: { en: 'Eggs', sw: 'Mayai' },
    sugar: 'Low',
  },
]

const SALT_WORDS = ['salt', 'chumvi', 'royco', 'stock cube', 'cube', 'msg', 'soy sauce']
const FRY_WORDS = ['fried', 'fry', 'kaanga', 'deep']

export interface MealGuideResult {
  ok: true
  source: 'guide'
  mealName: string
  recognised: string[]
  glycemicIndex: Level | null
  sodiumRating: Level | null
  summary: string
  swaps: { original: string; alternative: string; benefit: string }[]
}

const has = (text: string, word: string) => new RegExp(`(^|[^a-z])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(text)

export function analyzeMealOffline(description: string, lang: Lang): MealGuideResult {
  const text = description.toLowerCase()
  const found = FOODS.filter((f) => f.words.some((w) => has(text, w)))
  const L = (b: Bi) => b[lang]
  const rank: Record<Level, number> = { Low: 0, Moderate: 1, High: 2 }

  if (!found.length) {
    return {
      ok: true,
      source: 'guide',
      mealName: description,
      recognised: [],
      glycemicIndex: null,
      sodiumRating: null,
      summary: L({
        en: 'We could not recognise the foods in this meal. Try naming the main foods, for example "ugali, sukuma and beans".',
        sw: 'Hatukuweza kutambua vyakula kwenye mlo huu. Jaribu kutaja vyakula vikuu, kwa mfano "ugali, sukuma na maharagwe".',
      }),
      swaps: [],
    }
  }

  const sugar = found.reduce<Level>((m, f) => (rank[f.sugar] > rank[m] ? f.sugar : m), 'Low')
  const fibre = found.some((f) => f.id === 'beans' || f.id === 'greens')
  const salty = found.some((f) => f.salty) || SALT_WORDS.some((w) => has(text, w))
  const fried = found.some((f) => f.fried) || FRY_WORDS.some((w) => has(text, w))

  const swaps = found
    .filter((f) => f.swap)
    .map((f) => ({ original: L(f.name), alternative: L(f.swap!.alternative), benefit: L(f.swap!.benefit) }))
  if (salty && !found.some((f) => f.id === 'processed-meat'))
    swaps.push({
      original: L({ en: 'Added salt and stock cubes', sw: 'Chumvi na viungo vya supu' }),
      alternative: L({ en: 'Garlic, ginger, dhania, onion and lemon for flavour', sw: 'Kitunguu saumu, tangawizi, dhania, kitunguu na limau kwa ladha' }),
      benefit: L({ en: 'Less salt helps keep blood pressure down.', sw: 'Chumvi kidogo husaidia kudhibiti shinikizo la damu.' }),
    })
  if (fried)
    swaps.push({
      original: L({ en: 'Deep frying', sw: 'Kukaanga kwa mafuta mengi' }),
      alternative: L({ en: 'Boiling, steaming, or cooking with a little oil', sw: 'Kuchemsha, kupika kwa mvuke, au kupika kwa mafuta kidogo' }),
      benefit: L({ en: 'Less fat is better for the heart and for weight.', sw: 'Mafuta kidogo ni bora kwa moyo na uzito.' }),
    })

  const sugarLine: Record<Level, Bi> = {
    High: { en: 'This meal is likely to raise blood sugar quickly, mainly from refined starch or sugar.', sw: 'Mlo huu una uwezekano wa kupandisha sukari haraka, hasa kwa wanga uliokobolewa au sukari.' },
    Moderate: { en: 'This meal is likely to raise blood sugar moderately.', sw: 'Mlo huu una uwezekano wa kupandisha sukari kwa kiasi.' },
    Low: { en: 'This meal is unlikely to raise blood sugar much.', sw: 'Mlo huu hauna uwezekano mkubwa wa kupandisha sukari sana.' },
  }
  const parts = [L(sugarLine[sugar])]
  if (fibre && sugar !== 'Low')
    parts.push(L({ en: 'The beans or greens help: eat them first and fill half the plate with them.', sw: 'Maharagwe au mboga husaidia: zile kwanza na jaza nusu ya sahani nazo.' }))
  if (salty) parts.push(L({ en: 'It may be salty, which matters for blood pressure.', sw: 'Huenda una chumvi nyingi, jambo muhimu kwa shinikizo la damu.' }))
  parts.push(L({ en: 'Portion size matters as much as the food itself.', sw: 'Kiasi cha chakula ni muhimu kama aina ya chakula.' }))

  return {
    ok: true,
    source: 'guide',
    mealName: description,
    recognised: found.map((f) => L(f.name)),
    glycemicIndex: sugar,
    sodiumRating: salty ? 'High' : null,
    summary: parts.join(' '),
    swaps,
  }
}
