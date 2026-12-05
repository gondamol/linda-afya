// A topic as a short lesson: one section per screen, with an animated
// illustration, a progress bar, Back / Next buttons, arrow keys and swipe.
// Used by the public library (/library/:id) and the CHP Learn hub.

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, RotateCcw } from 'lucide-react'
import type { LearnTopic } from './content'
import { LEARN_TOPICS } from './content'
import { LessonScene } from './LessonScene'
import { sceneFor } from './scenes'
import { markLessonDone } from './progress'
import { useI18n } from '../i18n/I18nContext'

interface Props {
  topic: LearnTopic
  /** Base path for links to other topics, e.g. "/library" or "/learn". */
  basePath: string
}

export function LessonPlayer({ topic, basePath }: Props) {
  const { lang } = useI18n()
  const L = (en: string, sw: string) => (lang === 'sw' ? sw : en)
  const steps = topic.sections
  const total = steps.length
  const [step, setStep] = useState(0)
  const done = step >= total
  const touchX = useRef<number | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (done) markLessonDone(topic.id)
  }, [done, topic.id])

  // After a step change, move focus to the new heading so screen readers
  // follow along (not on first load, which would jump the page).
  const moved = useRef(false)
  useEffect(() => {
    if (moved.current) headingRef.current?.focus()
    moved.current = true
  }, [step])

  const next = () => setStep((s) => Math.min(s + 1, total))
  const back = () => setStep((s) => Math.max(s - 1, 0))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setStep((s) => Math.min(s + 1, total))
      if (e.key === 'ArrowLeft') setStep((s) => Math.max(s - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [total])

  const i = LEARN_TOPICS.findIndex((t) => t.id === topic.id)
  const nextTopic = LEARN_TOPICS[(i + 1) % LEARN_TOPICS.length]
  const section = steps[Math.min(step, total - 1)]
  const title = section?.h?.[lang] ?? topic.title[lang]

  return (
    <div
      className="mx-auto max-w-md"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (dx < -50) next()
        if (dx > 50) back()
      }}
    >
      {/* Progress */}
      <div className="flex items-center gap-1.5" aria-hidden="true">
        {steps.map((_, k) => (
          <span key={k} className={`h-1.5 flex-1 rounded-full transition-colors ${k < step || done ? 'bg-primary' : k === step ? 'bg-primary/50' : 'bg-raised'}`} />
        ))}
      </div>
      <p className="mt-2 text-sm text-muted" aria-live="polite">
        {done ? L('Lesson complete', 'Somo limekamilika') : L(`Step ${step + 1} of ${total}`, `Hatua ${step + 1} kati ya ${total}`)}
      </p>

      {done ? (
        <section className="mt-4 rounded-2xl border border-line bg-surface p-6 text-center shadow-sm">
          <div className="mx-auto w-40">
            <LessonScene scene="shield" />
          </div>
          <h2 ref={headingRef} tabIndex={-1} className="mt-2 text-xl font-extrabold outline-none">
            {L('Well done!', 'Hongera!')}
          </h2>
          <p className="mt-1 text-base text-muted">
            {L(`You finished "${topic.title.en}".`, `Umemaliza "${topic.title.sw}".`)}
          </p>
          <div className="mt-5 grid gap-2">
            <Link to={`${basePath}/${nextTopic.id}`} className="btn-primary min-h-[48px] rounded-xl text-base">
              {L('Next lesson', 'Somo linalofuata')}: {nextTopic.title[lang]}
              <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
            </Link>
            <button type="button" onClick={() => setStep(0)} className="btn-secondary min-h-[48px] rounded-xl text-base">
              <RotateCcw className="mr-2 h-5 w-5" aria-hidden="true" />
              {L('Go through it again', 'Pitia tena')}
            </button>
          </div>
        </section>
      ) : (
        <section key={step} className="animate-in mt-4 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
          <div className="flex justify-center bg-canvas px-6 py-4">
            <LessonScene scene={sceneFor(topic.id, step)} className="h-40 w-full max-w-[260px]" />
          </div>
          <div className="p-5">
            <h2 ref={headingRef} tabIndex={-1} className="text-xl font-extrabold leading-snug outline-none">
              {title}
            </h2>
            {section.p ? <p className="mt-2 text-base leading-relaxed">{section.p[lang]}</p> : null}
            {section.bullets ? (
              <ul className="mt-3 space-y-2">
                {section.bullets.map((b, k) => (
                  <li key={k} className="la-pop flex gap-2.5 text-base" style={{ animationDelay: `${0.15 + k * 0.12}s` }}>
                    <Check className="mt-1 h-5 w-5 shrink-0 text-primary-ink" aria-hidden="true" />
                    <span>{b[lang]}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      )}

      {!done ? (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={back} disabled={step === 0} className="btn-secondary min-h-[48px] rounded-xl text-base disabled:opacity-40">
            <ArrowLeft className="mr-2 h-5 w-5" aria-hidden="true" />
            {L('Back', 'Rudi')}
          </button>
          <button type="button" onClick={next} className="btn-primary min-h-[48px] rounded-xl text-base">
            {step === total - 1 ? L('Finish', 'Maliza') : L('Next', 'Endelea')}
            <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {topic.source || topic.reviewStatus === 'pending' ? (
        <p className="mt-4 text-sm text-muted">
          {topic.source ? `${L('Source', 'Chanzo')}: ${topic.source}` : null}
          {topic.reviewStatus === 'pending' ? (
            <span className="block">{L('Awaiting review by a Kenyan clinician.', 'Inasubiri kukaguliwa na mtaalamu wa afya wa Kenya.')}</span>
          ) : null}
        </p>
      ) : null}
    </div>
  )
}
