// Hero picture for the public site: the product itself, drawn in code.
// A phone showing a self-screen result, with a CHP referral note on top.
// Every value is made up (synthetic), and the figure says so.

import type { Lang } from '../../i18n/strings'

type Tone = 'high' | 'urgent' | 'moderate'

const CHIP: Record<Tone, string> = {
  moderate: 'bg-risk-moderate text-risk-on-moderate',
  high: 'bg-risk-high text-risk-on-high',
  urgent: 'bg-risk-urgent text-risk-on-urgent',
}

const T = {
  result: { en: 'Your screening result', sw: 'Matokeo ya uchunguzi' },
  sample: { en: 'Example · made-up data', sw: 'Mfano · data ya kubuni' },
  rows: [
    { label: { en: 'Diabetes risk', sw: 'Hatari ya kisukari' }, value: 'FINDRISC 15', chip: { en: 'Raised', sw: 'Juu' }, tone: 'high' as Tone },
    { label: { en: 'Blood pressure', sw: 'Shinikizo la damu' }, value: '152 / 96', chip: { en: 'High', sw: 'Juu' }, tone: 'high' as Tone },
    { label: { en: 'Heart risk', sw: 'Hatari ya moyo' }, value: 'WHO/ISH', chip: { en: 'Moderate', sw: 'Wastani' }, tone: 'moderate' as Tone },
  ],
  next: { en: 'Next step', sw: 'Hatua inayofuata' },
  nextBody: { en: 'Confirm at a health facility. A CHP can refer you.', sw: 'Thibitisha kwenye kituo cha afya. CHP anaweza kukupa rufaa.' },
  note: { en: 'Referral note', sw: 'Barua ya rufaa' },
  refer: { en: 'Refer within 24 h', sw: 'Rufaa ndani ya saa 24' },
  reason: { en: 'Very high blood pressure on two readings', sw: 'Shinikizo la juu sana kwenye vipimo viwili' },
  facility: { en: 'To: nearest health facility', sw: 'Kwa: kituo cha afya kilicho karibu' },
  caption: { en: 'Example screens with made-up data.', sw: 'Mfano wa skrini zenye data ya kubuni.' },
}

export function ProductPreview({ lang }: { lang: Lang }) {
  return (
    <figure className="relative mx-auto w-full max-w-md">
      {/* Soft backdrop */}
      <div aria-hidden="true" className="absolute inset-x-6 inset-y-10 rounded-[2.5rem] bg-gradient-to-br from-primary/25 to-secondary/25 blur-2xl" />

      <div aria-hidden="true" className="relative flex justify-center pb-32 sm:pb-28">
        {/* Phone */}
        <div className="w-[16.5rem] rounded-[2.25rem] border border-slate-700 bg-slate-900 p-2 shadow-2xl">
          <div className="overflow-hidden rounded-[1.8rem] bg-canvas">
            <div className="flex items-center justify-between bg-primary px-4 pb-3 pt-4 text-white">
              <span className="text-sm font-bold">{T.result[lang]}</span>
              <span className="h-2 w-2 rounded-full bg-white/70" />
            </div>
            <div className="space-y-2.5 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{T.sample[lang]}</p>
              {T.rows.map((r) => (
                <div key={r.label.en} className="flex items-center justify-between rounded-xl border border-line bg-surface px-3 py-2.5">
                  <div>
                    <p className="text-xs text-muted">{r.label[lang]}</p>
                    <p className="text-sm font-bold text-ink">{r.value}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${CHIP[r.tone]}`}>{r.chip[lang]}</span>
                </div>
              ))}
              <div className="rounded-xl bg-primary-soft px-3 py-2.5">
                <p className="text-xs font-bold text-primary-ink">{T.next[lang]}</p>
                <p className="mt-0.5 text-xs leading-snug text-ink">{T.nextBody[lang]}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Referral card, overlapping the phone */}
        <div className="absolute bottom-0 right-0 w-60 rotate-2 rounded-2xl border border-line bg-surface p-4 shadow-xl sm:right-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">{T.note[lang]}</p>
            <p className="font-mono text-[11px] text-muted">SYN-000123</p>
          </div>
          <span className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs font-bold ${CHIP.urgent}`}>{T.refer[lang]}</span>
          <p className="mt-2 text-sm font-semibold leading-snug text-ink">{T.reason[lang]}</p>
          <p className="mt-1 text-xs text-muted">{T.facility[lang]}</p>
        </div>
      </div>

      <figcaption className="mt-3 text-center text-xs text-muted">{T.caption[lang]}</figcaption>
    </figure>
  )
}
