// Research prototype: test-strip (lateral-flow) photo reader.
// Not for clinical decisions. See README.md in this folder.

/** RGBA pixels, row-major, like the browser's ImageData. */
export interface Pixels {
  width: number
  height: number
  data: Uint8ClampedArray
}

/** What the reader can suggest. It never names a disease or a diagnosis. */
export type StripReading = 'control_and_test' | 'control_only' | 'invalid' | 'unreadable'

export interface LineFinding {
  seen: boolean
  /** Peak darkness above the background, 0–255. */
  strength: number
  /** Peak strength divided by background noise. */
  signalToNoise: number
}

export interface StripSuggestion {
  reading: StripReading
  control: LineFinding
  test: LineFinding
  confidence: 'high' | 'low'
  /** Plain reasons, as codes (translated in the UI). */
  notes: StripNote[]
}

export type StripNote =
  | 'too_small'
  | 'too_dark'
  | 'too_bright'
  | 'no_contrast'
  | 'no_control_line'
  | 'faint_test_line'
  | 'faint_control_line'
  | 'blurry'
