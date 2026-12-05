// Lesson lists: the full list (library / Learn hub) and a compact horizontal
// row for the home screen. Both show which lessons this phone has finished.

import { Link } from 'react-router-dom'
import { CheckCircle2, ChevronRight } from 'lucide-react'
import { LEARN_TOPICS } from './content'
import { LessonScene } from './LessonScene'
import { sceneFor } from './scenes'
import { useLessonsDone } from './progress'
import { useI18n } from '../i18n/I18nContext'

const minutes = (steps: number) => Math.max(1, Math.round(steps * 0.7))

export function LessonList({ basePath }: { basePath: string }) {
  const { lang } = useI18n()
  const done = useLessonsDone()
  const L = (en: string, sw: string) => (lang === 'sw' ? sw : en)
  return (
    <ul className="space-y-3">
      {LEARN_TOPICS.map((topic, i) => {
        const finished = done.includes(topic.id)
        const steps = topic.sections.length
        return (
          <li key={topic.id} className="animate-in" style={{ animationDelay: `${i * 40}ms` }}>
            <Link
              to={`${basePath}/${topic.id}`}
              className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 shadow-sm transition hover:bg-canvas active:scale-[0.99]"
            >
              <span className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-canvas">
                <LessonScene scene={sceneFor(topic.id, 0)} className="h-14 w-20" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold">{topic.title[lang]}</span>
                <span className="block text-sm text-muted">{topic.summary[lang]}</span>
                <span className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-primary-ink">
                  {finished ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      {L('Done', 'Imekamilika')}
                    </>
                  ) : (
                    L(`${steps} ${steps === 1 ? 'step' : 'steps'} · about ${minutes(steps)} min`, `Hatua ${steps} · dakika ${minutes(steps)} hivi`)
                  )}
                </span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/** Horizontal row of lesson cards for the home screen; unfinished ones first. */
export function LessonRow({ basePath }: { basePath: string }) {
  const { lang } = useI18n()
  const done = useLessonsDone()
  const L = (en: string, sw: string) => (lang === 'sw' ? sw : en)
  const ordered = [...LEARN_TOPICS].sort((a, b) => Number(done.includes(a.id)) - Number(done.includes(b.id)))
  const count = LEARN_TOPICS.filter((t) => done.includes(t.id)).length
  return (
    <section aria-labelledby="lessons-title">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h2 id="lessons-title" className="text-base font-bold">{L('Learn in 2 minutes', 'Jifunze kwa dakika 2')}</h2>
        <span className="text-sm text-muted">{L(`${count} of ${LEARN_TOPICS.length} done`, `${count} kati ya ${LEARN_TOPICS.length}`)}</span>
      </div>
      <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2">
        {ordered.map((topic) => {
          const finished = done.includes(topic.id)
          return (
            <li key={topic.id} className="w-40 shrink-0 snap-start">
              <Link
                to={`${basePath}/${topic.id}`}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition hover:bg-canvas"
              >
                <span className="flex h-24 items-center justify-center bg-canvas">
                  <LessonScene scene={sceneFor(topic.id, 0)} className="h-20 w-28" />
                </span>
                <span className="flex flex-1 flex-col p-3">
                  <span className="text-sm font-bold leading-snug">{topic.title[lang]}</span>
                  <span className="mt-auto pt-1 text-xs font-semibold text-primary-ink">
                    {finished ? L('Done ✓', 'Imekamilika ✓') : L(`${topic.sections.length} ${topic.sections.length === 1 ? 'step' : 'steps'}`, `Hatua ${topic.sections.length}`)}
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
