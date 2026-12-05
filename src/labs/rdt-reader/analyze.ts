// On-device reading of a test-strip result window. Pure function on pixels:
// no network, no model, nothing stored.
//
// Method: average the darkness of each column across the middle rows of the
// window to get a 1-D profile, estimate the background (median) and noise
// (median absolute deviation), then look for a peak in the control (C) and
// test (T) windows. A line is "seen" when its peak stands well clear of the
// noise. The parameters below are image-processing settings for a research
// prototype, tuned on synthetic images. They are not clinical thresholds and
// have not been validated on real strips.

import { CONTROL_X, TEST_X } from './synthetic'
import type { LineFinding, Pixels, StripNote, StripSuggestion } from './types'

export const READER_SETTINGS = {
  minWidth: 40,
  minHeight: 16,
  /** Half-width of each line's search window, as a fraction of image width. */
  windowHalfWidth: 0.12,
  /** Mean luminance outside this range: photo too dark / too bright. */
  minLuminance: 60,
  maxLuminance: 250,
  /** A line is seen when its peak is at least this far above background… */
  minStrength: 10,
  /** …and at least this many noise SDs above it. */
  minSignalToNoise: 5,
  /** A seen test line weaker than this fraction of the control line is faint (low confidence). */
  faintTestRatio: 0.3,
  /** A control line weaker than this (darkness units) is faint (low confidence). */
  faintControlStrength: 30,
  /** A control line wider than this fraction of the image (at half height) is blurry. */
  maxLineWidth: 0.12,
}

const S = READER_SETTINGS

function luminance(d: Uint8ClampedArray, i: number): number {
  return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]
}

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

function percentile(xs: number[], q: number): number {
  const s = [...xs].sort((a, b) => a - b)
  return s[Math.min(s.length - 1, Math.max(0, Math.floor(q * (s.length - 1))))]
}

/** Column darkness profile over the middle 60% of rows, lightly smoothed. */
export function darknessProfile(px: Pixels): { profile: number[]; meanLuminance: number } {
  const y0 = Math.floor(px.height * 0.2)
  const y1 = Math.max(y0 + 1, Math.ceil(px.height * 0.8))
  const raw: number[] = []
  let sum = 0
  let n = 0
  for (let x = 0; x < px.width; x++) {
    let col = 0
    for (let y = y0; y < y1; y++) {
      const l = luminance(px.data, (y * px.width + x) * 4)
      col += l
      sum += l
      n++
    }
    raw.push(255 - col / (y1 - y0))
  }
  const profile = raw.map((_, i) => {
    const w = raw.slice(Math.max(0, i - 1), i + 2)
    return w.reduce((a, b) => a + b, 0) / w.length
  })
  return { profile, meanLuminance: sum / n }
}

function findLine(profile: number[], centre: number, background: number, noise: number): LineFinding & { peakIndex: number } {
  const w = profile.length
  const lo = Math.max(0, Math.floor((centre - S.windowHalfWidth) * w))
  const hi = Math.min(w - 1, Math.ceil((centre + S.windowHalfWidth) * w))
  let peakIndex = lo
  for (let i = lo; i <= hi; i++) if (profile[i] > profile[peakIndex]) peakIndex = i
  const strength = Math.max(0, profile[peakIndex] - background)
  const signalToNoise = strength / Math.max(noise, 0.5)
  return { seen: strength >= S.minStrength && signalToNoise >= S.minSignalToNoise, strength: Math.round(strength * 10) / 10, signalToNoise: Math.round(signalToNoise * 10) / 10, peakIndex }
}

/** Width of a peak at half its height above background, as a fraction of the image. */
function halfHeightWidth(profile: number[], peak: number, background: number): number {
  const half = background + (profile[peak] - background) / 2
  let l = peak
  let r = peak
  while (l > 0 && profile[l] > half) l--
  while (r < profile.length - 1 && profile[r] > half) r++
  return (r - l) / profile.length
}

const unreadable = (notes: StripNote[]): StripSuggestion => ({
  reading: 'unreadable',
  control: { seen: false, strength: 0, signalToNoise: 0 },
  test: { seen: false, strength: 0, signalToNoise: 0 },
  confidence: 'low',
  notes,
})

/** Suggest a reading. The CHP must confirm or override it before anything is saved. */
export function readStrip(px: Pixels): StripSuggestion {
  if (px.width < S.minWidth || px.height < S.minHeight) return unreadable(['too_small'])
  const { profile, meanLuminance } = darknessProfile(px)
  if (meanLuminance < S.minLuminance) return unreadable(['too_dark'])
  if (meanLuminance > S.maxLuminance && Math.max(...profile) - Math.min(...profile) < S.minStrength) return unreadable(['too_bright'])

  // Background from a low percentile, so wide (blurry) lines covering much of
  // the window do not drag it up; noise from the columns nearest background.
  const background = percentile(profile, 0.2)
  const quiet = profile.filter((v) => v <= percentile(profile, 0.6))
  const noise = 1.4826 * median(quiet.map((v) => Math.abs(v - background)))
  const control = findLine(profile, CONTROL_X, background, noise)
  const test = findLine(profile, TEST_X, background, noise)

  if (!control.seen && !test.seen && Math.max(...profile) - Math.min(...profile) < S.minStrength) return unreadable(['no_contrast'])

  const notes: StripNote[] = []
  // Blur first: a smeared line must give "retake the photo", never "invalid".
  const strongest = control.strength >= test.strength ? control : test
  if (strongest.strength >= S.minStrength && halfHeightWidth(profile, strongest.peakIndex, background) > S.maxLineWidth) {
    return { ...unreadable(['blurry']), control: strip(control), test: strip(test) }
  }
  if (!control.seen) {
    // Without a control line the test did not run properly: invalid, whatever the test line shows.
    return { reading: 'invalid', control: strip(control), test: strip(test), confidence: 'high', notes: ['no_control_line'] }
  }
  if (control.strength < S.faintControlStrength) notes.push('faint_control_line')
  if (test.seen && test.strength < S.faintTestRatio * control.strength) notes.push('faint_test_line')
  // A test peak that is noticeable but below the "seen" bar is also worth a second look.
  if (!test.seen && test.strength >= S.minStrength / 2 && test.signalToNoise >= S.minSignalToNoise / 2) notes.push('faint_test_line')

  return {
    reading: test.seen ? 'control_and_test' : 'control_only',
    control: strip(control),
    test: strip(test),
    confidence: notes.length ? 'low' : 'high',
    notes,
  }
}

const strip = ({ seen, strength, signalToNoise }: LineFinding): LineFinding => ({ seen, strength, signalToNoise })
