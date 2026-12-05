import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Calendar, Loader2, Utensils } from 'lucide-react'
import { AndroidShell } from '../components/AndroidShell'
import { useI18n } from '../i18n/I18nContext'
import type { MealAnalysisResult } from '../types/navigator'
import { analyzeMealOffline } from '../data/mealGuide'

type Bi = { en: string; sw: string }

const QUICK_PICKS: Bi[] = [
  { en: 'Ugali, fried beef and sukuma wiki', sw: 'Ugali, nyama ya kukaanga na sukuma wiki' },
  { en: 'Chapati with beans', sw: 'Chapati na maharagwe' },
  { en: 'Mandazi and sweet tea', sw: 'Mandazi na chai tamu' },
  { en: 'Githeri with avocado', sw: 'Githeri na parachichi' },
  { en: 'Mukimo and beef stew', sw: 'Mukimo na mchuzi wa nyama' },
  { en: 'Tilapia, managu and millet ugali', sw: 'Tilapia, managu na ugali wa wimbi' },
]

const LEVEL: Record<'Low' | 'Moderate' | 'High', { chip: string; label: Bi }> = {
  Low: { chip: 'bg-risk-low text-risk-on-low', label: { en: 'Lower', sw: 'Chini' } },
  Moderate: { chip: 'bg-risk-moderate text-risk-on-moderate', label: { en: 'Moderate', sw: 'Wastani' } },
  High: { chip: 'bg-risk-high text-risk-on-high', label: { en: 'Higher', sw: 'Juu' } },
}

const card = 'rounded-2xl border border-line bg-surface shadow-sm'

export function AfricanMealAnalyzer() {
  const { lang } = useI18n()
  const navigate = useNavigate()
  const L = (en: string, sw: string) => (lang === 'sw' ? sw : en)
  const [mealText, setMealText] = useState('')
  const [busy, setBusy] = useState(false)
  const [analysis, setAnalysis] = useState<MealAnalysisResult | null>(null)
  const resultRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (analysis) resultRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [analysis])

  const analyze = async (text?: string) => {
    const query = (text ?? mealText).trim()
    if (!query || busy) return
    setBusy(true)
    try {
      const res = await fetch('/api/gemini/meal-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mealDescription: query, lang }),
      })
      const data = res.ok ? await res.json() : null
      setAnalysis(data?.ok ? data : analyzeMealOffline(query, lang))
    } catch {
      // Offline: the on-device guide answers.
      setAnalysis(analyzeMealOffline(query, lang))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AndroidShell
      activeTab="nutrition"
      title={L('Meal guide', 'Mwongozo wa vyakula')}
      subtitle={L('Kenyan meals and blood sugar', 'Vyakula vya Kenya na sukari')}
      onBack={() => navigate('/')}
    >
      <div className="mx-auto max-w-md space-y-5 px-4 pb-24 pt-4 text-ink">
        {/* Ask */}
        <section className={`${card} p-5`} aria-labelledby="meal-title">
          <h1 id="meal-title" className="text-xl font-extrabold leading-snug tracking-tight">
            {L('How does your meal affect blood sugar?', 'Mlo wako unaathiri sukari vipi?')}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {L(
              'Describe a meal and get simple guidance on blood sugar and salt, with Kenyan food swaps.',
              'Eleza mlo upate mwongozo rahisi kuhusu sukari na chumvi, pamoja na mbadala wa vyakula vya Kenya.',
            )}
          </p>
          <label htmlFor="meal-input" className="mt-4 block text-sm font-semibold">
            {L('What did you eat?', 'Ulikula nini?')}
          </label>
          <textarea
            id="meal-input"
            rows={3}
            value={mealText}
            onChange={(e) => setMealText(e.target.value)}
            placeholder={L('For example: 2 chapatis, beef stew and sweet tea', 'Mfano: chapati 2, mchuzi wa nyama na chai tamu')}
            className="mt-1.5 w-full rounded-xl border border-control bg-canvas p-3 text-base focus:border-primary focus:outline-none"
          />
          <button
            type="button"
            onClick={() => analyze()}
            disabled={!mealText.trim() || busy}
            className="btn-primary mt-3 min-h-[48px] w-full rounded-xl text-base disabled:opacity-50"
          >
            {busy ? <Loader2 className="mr-2 h-5 w-5 animate-spin" aria-hidden="true" /> : <Utensils className="mr-2 h-5 w-5" aria-hidden="true" />}
            {busy ? L('Checking…', 'Inakagua…') : L('Check this meal', 'Kagua mlo huu')}
          </button>

          <p className="mt-5 text-sm font-semibold">{L('Or pick a common meal', 'Au chagua mlo wa kawaida')}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {QUICK_PICKS.map((m) => (
              <button
                key={m.en}
                type="button"
                onClick={() => {
                  setMealText(m[lang])
                  analyze(m[lang])
                }}
                className="min-h-tap rounded-full border border-line bg-canvas px-3.5 text-sm font-medium hover:border-primary hover:bg-primary-soft"
              >
                {m[lang]}
              </button>
            ))}
          </div>
        </section>

        {/* Result */}
        {analysis ? (
          <section ref={resultRef} className={`${card} scroll-mt-20 p-5`} aria-labelledby="result-title" aria-live="polite">
            <p className="text-sm font-semibold text-muted">{L('Your meal', 'Mlo wako')}</p>
            <h2 id="result-title" className="mt-0.5 text-lg font-extrabold leading-snug">{analysis.mealName}</h2>

            {analysis.glycemicIndex || analysis.sodiumRating ? (
              <dl className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-canvas p-3">
                  <dt className="text-sm text-muted">{L('Effect on blood sugar', 'Athari kwa sukari')}</dt>
                  <dd className="mt-1">
                    {analysis.glycemicIndex ? (
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-sm font-bold ${LEVEL[analysis.glycemicIndex].chip}`}>
                        {LEVEL[analysis.glycemicIndex].label[lang]}
                      </span>
                    ) : (
                      '—'
                    )}
                  </dd>
                </div>
                <div className="rounded-xl bg-canvas p-3">
                  <dt className="text-sm text-muted">{L('Salt', 'Chumvi')}</dt>
                  <dd className="mt-1">
                    {analysis.sodiumRating ? (
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-sm font-bold ${LEVEL[analysis.sodiumRating].chip}`}>
                        {LEVEL[analysis.sodiumRating].label[lang]}
                      </span>
                    ) : (
                      <span className="text-sm text-muted">{L('No salty foods named', 'Hakuna vyakula vya chumvi vilivyotajwa')}</span>
                    )}
                  </dd>
                </div>
              </dl>
            ) : null}

            <p className="mt-4 text-base leading-relaxed">{analysis.summary}</p>

            {analysis.swaps?.length ? (
              <>
                <h3 className="mt-5 text-base font-bold">{L('Easy swaps', 'Mbadala rahisi')}</h3>
                <ul className="mt-2 space-y-2">
                  {analysis.swaps.map((swap, i) => (
                    <li key={i} className="rounded-xl border border-line bg-canvas p-3.5">
                      <p className="text-sm text-muted">
                        {L('Instead of', 'Badala ya')} <span className="font-semibold text-ink">{swap.original}</span>
                      </p>
                      <p className="mt-1 flex items-start gap-1.5 text-base font-semibold text-primary-ink">
                        <ArrowRight className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                        {swap.alternative}
                      </p>
                      <p className="mt-1 text-sm text-muted">{swap.benefit}</p>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            <p className="mt-4 text-sm text-muted">
              {L(
                'General guidance, not a diet prescription. If you take medicine for diabetes, talk to a health worker before changing how you eat.',
                'Mwongozo wa jumla, si maagizo ya lishe. Ukitumia dawa za kisukari, zungumza na mhudumu wa afya kabla ya kubadilisha mlo.',
              )}
            </p>

            <Link to="/plan" className="btn-secondary mt-4 min-h-[48px] w-full rounded-xl text-base">
              <Calendar className="mr-2 h-5 w-5" aria-hidden="true" />
              {L('Build these into the 30-day plan', 'Ziweke kwenye mpango wa siku 30')}
            </Link>
          </section>
        ) : null}
      </div>
    </AndroidShell>
  )
}
