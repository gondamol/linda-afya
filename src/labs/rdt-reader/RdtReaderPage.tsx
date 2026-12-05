// Research prototype screen: suggest a test-strip reading from a photo or a
// synthetic sample. Behind a feature flag (off by default). The photo is read
// on this phone and never uploaded or stored. The CHP must confirm or
// override the suggestion before anything is saved, and only the result is
// saved, on this phone. It never gives a diagnosis or a dose.

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BRAND } from '../../brand'
import { readStrip } from './analyze'
import { rdtReaderEnabled, setRdtReaderEnabled } from './flag'
import { loadReadings, saveReading } from './store'
import { SAMPLES, syntheticStrip } from './synthetic'
import type { Pixels, StripNote, StripReading, StripSuggestion } from './types'

type Lang = 'en' | 'sw'
const t = (en: string, sw: string) => ({ en, sw })

const READING_LABEL: Record<StripReading, { en: string; sw: string }> = {
  control_and_test: t('Control line seen, test line seen', 'Mstari wa udhibiti umeonekana, mstari wa kipimo umeonekana'),
  control_only: t('Control line seen, no test line', 'Mstari wa udhibiti umeonekana, hakuna mstari wa kipimo'),
  invalid: t('Invalid: no control line. Repeat the test with a new strip.', 'Si sahihi: hakuna mstari wa udhibiti. Rudia kipimo kwa kipande kipya.'),
  unreadable: t('Unreadable: retake the photo', 'Haisomeki: piga picha tena'),
}

const NOTE_LABEL: Record<StripNote, { en: string; sw: string }> = {
  too_small: t('The picture is too small.', 'Picha ni ndogo mno.'),
  too_dark: t('The photo is too dark. Use more light.', 'Picha ina giza sana. Tumia mwanga zaidi.'),
  too_bright: t('The photo is too bright or blank.', 'Picha ina mwanga mwingi au haina kitu.'),
  no_contrast: t('No lines or contrast found.', 'Hakuna mistari wala tofauti ya rangi.'),
  no_control_line: t('No control line, so the test did not run properly.', 'Hakuna mstari wa udhibiti, kwa hiyo kipimo hakikufanya kazi vizuri.'),
  faint_test_line: t('The test line is faint. Look at the strip yourself.', 'Mstari wa kipimo ni hafifu. Angalia kipande mwenyewe.'),
  faint_control_line: t('The control line is faint.', 'Mstari wa udhibiti ni hafifu.'),
  blurry: t('The photo is blurry. Hold the phone still and retake.', 'Picha haiko wazi. Shika simu bila kutikisa upige tena.'),
}

const L = (s: { en: string; sw: string }, lang: Lang) => s[lang]

/** Draw pixels to a canvas, if the browser supports it (tests run without one). */
function paint(canvas: HTMLCanvasElement | null, px: Pixels) {
  if (!canvas || typeof ImageData === 'undefined') return
  let ctx: CanvasRenderingContext2D | null
  try {
    ctx = canvas.getContext('2d')
  } catch {
    return
  }
  if (!ctx) return
  canvas.width = px.width
  canvas.height = px.height
  ctx.putImageData(new ImageData(new Uint8ClampedArray(px.data), px.width, px.height), 0, 0)
}

/** Read a photo on the device: scale down, crop the framing band, get pixels. */
async function photoPixels(file: File): Promise<Pixels | null> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = reject
      i.src = url
    })
    const scale = Math.min(1, 400 / img.width)
    const w = Math.round(img.width * scale)
    const h = Math.round(img.height * scale)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, w, h)
    // The framing guide: the strip's result window across the middle band.
    const x = Math.round(w * 0.1)
    const y = Math.round(h * 0.35)
    const data = ctx.getImageData(x, y, Math.round(w * 0.8), Math.round(h * 0.3))
    // Only pixels are kept; the file (and its EXIF metadata) is discarded.
    return { width: data.width, height: data.height, data: data.data }
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function RdtReaderPage() {
  const [lang, setLang] = useState<Lang>('en')
  const [enabled, setEnabled] = useState(rdtReaderEnabled)
  const [pixels, setPixels] = useState<Pixels | null>(null)
  const [source, setSource] = useState<'sample' | 'photo'>('sample')
  const [suggestion, setSuggestion] = useState<StripSuggestion | null>(null)
  const [choice, setChoice] = useState<StripReading | null>(null)
  const [saved, setSaved] = useState(() => loadReadings().length)
  const [justSaved, setJustSaved] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (pixels) paint(canvasRef.current, pixels)
  }, [pixels])

  const analyse = (px: Pixels | null, from: 'sample' | 'photo') => {
    setPixels(px)
    setSource(from)
    setSuggestion(px ? readStrip(px) : { reading: 'unreadable', control: { seen: false, strength: 0, signalToNoise: 0 }, test: { seen: false, strength: 0, signalToNoise: 0 }, confidence: 'low', notes: ['no_contrast'] })
    setChoice(null)
    setJustSaved(false)
  }

  const banner = (
    <div role="note" className="rounded-xl border-2 border-accent bg-accent-soft p-3 font-bold text-ink">
      Research prototype. Not for clinical decisions.
      <span className="mt-1 block text-sm font-semibold" lang="sw">Mfano wa utafiti. Si kwa maamuzi ya matibabu.</span>
    </div>
  )

  return (
    <main className="mx-auto min-h-screen max-w-lg px-4 pb-10 pt-6" lang={lang}>
      <div className="mb-3 flex items-center justify-between">
        <Link to="/" className="min-h-tap font-semibold text-primary-ink">← {BRAND.name}</Link>
        <div role="group" aria-label="Language" className="flex gap-1">
          {(['en', 'sw'] as const).map((l) => (
            <button
              key={l}
              aria-pressed={lang === l}
              className={`min-h-tap min-w-tap rounded-lg px-3 font-semibold ${lang === l ? 'bg-primary text-white' : 'bg-surface text-primary-ink'}`}
              onClick={() => setLang(l)}
            >
              {l === 'sw' ? 'Kiswahili' : 'English'}
            </button>
          ))}
        </div>
      </div>

      <h1 className="text-2xl font-extrabold">{L(t('Test-strip photo reader', 'Kisomaji cha picha ya kipande cha kipimo'), lang)}</h1>
      <div className="mt-3">{banner}</div>

      {!enabled ? (
        <section className="card mt-4 space-y-3">
          <p>{L(t('This research prototype is turned off. It is for research studies only.', 'Mfano huu wa utafiti umezimwa. Ni kwa tafiti za utafiti pekee.'), lang)}</p>
          <button
            className="min-h-tap rounded-lg border border-control px-4 font-semibold text-primary-ink"
            onClick={() => {
              setRdtReaderEnabled(true)
              setEnabled(true)
            }}
          >
            {L(t('Turn on for this phone (research use)', 'Washa kwa simu hii (kwa utafiti)'), lang)}
          </button>
        </section>
      ) : (
        <>
          <p className="mt-3 text-sm text-ink">
            {L(
              t(
                'It suggests what the strip shows: the control line, the test line, or that the photo cannot be read. You check the strip and decide. It does not diagnose: follow the test’s own instructions and your training for what a result means.',
                'Kinapendekeza kipande kinaonyesha nini: mstari wa udhibiti, mstari wa kipimo, au kwamba picha haisomeki. Wewe ndiye unaangalia kipande na kuamua. Hakitambui ugonjwa: fuata maelekezo ya kipimo na mafunzo yako kujua matokeo yanamaanisha nini.',
              ),
              lang,
            )}
          </p>
          <p className="mt-1 text-xs text-muted">
            {L(t('The photo is read on this phone. It is never uploaded or saved.', 'Picha inasomwa kwenye simu hii. Haitumwi popote wala haihifadhiwi.'), lang)}
          </p>

          <section className="card mt-4 space-y-3" aria-labelledby="rdt-source">
            <h2 id="rdt-source" className="font-bold">{L(t('1. Picture', '1. Picha'), lang)}</h2>
            <label className="label" htmlFor="rdt-sample">{L(t('Synthetic sample image', 'Picha ya mfano (bandia)'), lang)}</label>
            <select
              id="rdt-sample"
              className="field"
              defaultValue=""
              onChange={(e) => {
                const spec = SAMPLES[e.target.value]
                if (spec) analyse(syntheticStrip(spec), 'sample')
              }}
            >
              <option value="" disabled>
                {L(t('Choose a sample…', 'Chagua mfano…'), lang)}
              </option>
              {Object.entries(SAMPLES).map(([id, s]) => (
                <option key={id} value={id}>
                  {L(s.label, lang)}
                </option>
              ))}
            </select>
            <label className="label" htmlFor="rdt-photo">
              {L(t('Or take a photo: hold the strip’s result window across the middle of the frame, test (T) left and control (C) right.', 'Au piga picha: weka dirisha la matokeo katikati ya picha, kipimo (T) kushoto na udhibiti (C) kulia.'), lang)}
            </label>
            <input
              id="rdt-photo"
              type="file"
              accept="image/*"
              capture="environment"
              className="block w-full text-sm"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (f) analyse(await photoPixels(f), 'photo')
                e.target.value = ''
              }}
            />
            {pixels ? (
              <canvas ref={canvasRef} className="w-full rounded-lg border border-line" role="img" aria-label={L(t('The strip image being read', 'Picha ya kipande inayosomwa'), lang)} />
            ) : null}
          </section>

          {suggestion ? (
            <section className="card mt-4 space-y-3" aria-labelledby="rdt-suggestion" aria-live="polite">
              <h2 id="rdt-suggestion" className="font-bold">{L(t('2. Suggested reading', '2. Usomaji unaopendekezwa'), lang)}</h2>
              <p className="text-lg font-bold" data-testid="rdt-suggested">{L(READING_LABEL[suggestion.reading], lang)}</p>
              <p className={suggestion.confidence === 'high' ? 'text-ink' : 'font-semibold text-warn-ink'}>
                {suggestion.confidence === 'high'
                  ? L(t('Confidence: high. Still check the strip yourself.', 'Uhakika: wa juu. Bado angalia kipande mwenyewe.'), lang)
                  : L(t('Confidence: low. Read the strip yourself before deciding.', 'Uhakika: mdogo. Soma kipande mwenyewe kabla ya kuamua.'), lang)}
              </p>
              {suggestion.notes.length ? (
                <ul className="list-disc pl-5 text-sm">
                  {suggestion.notes.map((n) => (
                    <li key={n}>{L(NOTE_LABEL[n], lang)}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}

          {suggestion ? (
            <section className="card mt-4 space-y-3" aria-labelledby="rdt-confirm">
              <h2 id="rdt-confirm" className="font-bold">{L(t('3. Your reading (required before saving)', '3. Usomaji wako (lazima kabla ya kuhifadhi)'), lang)}</h2>
              <div role="radiogroup" aria-labelledby="rdt-confirm" className="space-y-2">
                {(Object.keys(READING_LABEL) as StripReading[]).map((r) => (
                  <label key={r} className="flex min-h-tap items-center gap-2">
                    <input type="radio" name="rdt-choice" value={r} checked={choice === r} onChange={() => setChoice(r)} />
                    <span>
                      {L(READING_LABEL[r], lang)}
                      {r === suggestion.reading ? ` (${L(t('suggested', 'inayopendekezwa'), lang)})` : ''}
                    </span>
                  </label>
                ))}
              </div>
              <button
                className="min-h-tap w-full rounded-lg bg-primary px-4 font-bold text-white disabled:opacity-50"
                disabled={!choice}
                onClick={() => {
                  if (!choice) return
                  saveReading({
                    suggested: suggestion.reading,
                    suggestedConfidence: suggestion.confidence,
                    confirmed: choice,
                    overridden: choice !== suggestion.reading,
                    source,
                  })
                  setSaved(loadReadings().length)
                  setJustSaved(true)
                }}
              >
                {choice && choice !== suggestion.reading
                  ? L(t('Save my reading (overrides the suggestion)', 'Hifadhi usomaji wangu (unabadilisha pendekezo)'), lang)
                  : L(t('Confirm and save', 'Thibitisha na uhifadhi'), lang)}
              </button>
              {justSaved ? (
                <p role="status" className="text-sm font-semibold text-risk-low-ink">
                  {L(t('Saved on this phone (result only, no photo).', 'Imehifadhiwa kwenye simu hii (matokeo pekee, bila picha).'), lang)}
                </p>
              ) : null}
            </section>
          ) : null}

          <p className="mt-4 text-xs text-muted">
            {L(t(`Readings saved on this phone: ${saved}.`, `Usomaji uliohifadhiwa kwenye simu hii: ${saved}.`), lang)}{' '}
            <button
              className="underline"
              onClick={() => {
                setRdtReaderEnabled(false)
                setEnabled(false)
              }}
            >
              {L(t('Turn the prototype off', 'Zima mfano huu'), lang)}
            </button>
          </p>
        </>
      )}
    </main>
  )
}
