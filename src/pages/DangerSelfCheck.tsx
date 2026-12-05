// Public short danger-sign self-check. English by default (with a toggle that
// only affects this page), no account, nothing saved or sent: the rules run on
// the device.

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BRAND } from '../brand'
import { DangerSignForm } from '../components/danger/DangerSignForm'
import { ReferralBanner } from '../components/danger/ReferralBanner'
import type { Lang } from '../i18n/strings'
import { du } from '../i18n/dangerUi'
import { LEVEL_LABELS } from '../i18n/dangerStrings'
import { evaluateDangerSigns } from '../scoring/dangerSigns'
import type { DangerSignInput } from '../scoring/dangerSignTypes'

export function DangerSelfCheck() {
  const [lang, setLang] = useState<Lang>('en')
  const [input, setInput] = useState<DangerSignInput>({ signs: {} })
  const result = evaluateDangerSigns(input)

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

      <h1 className="text-2xl font-extrabold">{du('self_title', lang)}</h1>
      <p className="mt-2 text-sm text-ink">{du('self_intro', lang)}</p>
      <p className="mt-1 text-xs text-muted">{du('self_private', lang)}</p>

      {result.level !== 'HOME_FOLLOW_UP' ? (
        <div className="mt-4">
          <ReferralBanner lang={lang} level={result.level} reasons={result.reasons} />
        </div>
      ) : null}

      <div className="mt-5">
        <DangerSignForm lang={lang} value={input} onChange={setInput} />
      </div>

      <div className="mt-5">
        <h2 className="mb-2 font-bold">{du('result', lang)}</h2>
        {/* A referral is already shown at the top; repeat only the title here. */}
        {result.level === 'HOME_FOLLOW_UP' ? (
          <ReferralBanner lang={lang} level={result.level} reasons={result.reasons} />
        ) : (
          <p className="font-bold text-risk-urgent-ink">{LEVEL_LABELS[result.level].title[lang]}</p>
        )}
      </div>
    </main>
  )
}
