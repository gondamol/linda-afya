// Synthetic test-strip images, generated in code with a seed. No photos of
// real tests or people are used anywhere in the prototype.
//
// The image is the strip's result window: a light background with up to two
// vertical coloured lines, test (T) on the left and control (C) on the right,
// matching the on-screen framing guide.

import type { Pixels } from './types'

export interface StripSpec {
  /** Line strength 0–1 (0 = absent). */
  control: number
  test: number
  /** Gaussian noise SD on each channel, 0–255. */
  noise?: number
  /** Multiplier on brightness (1 = normal, 0.15 = very dark photo). */
  brightness?: number
  /** Line width as a Gaussian SD in pixels (larger = blurrier). */
  lineSigma?: number
  width?: number
  height?: number
  seed?: number
}

/** Line positions as fractions of the width (shared with the reader). */
export const TEST_X = 0.3
export const CONTROL_X = 0.7

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function syntheticStrip(spec: StripSpec): Pixels {
  const width = spec.width ?? 200
  const height = spec.height ?? 80
  const sigma = spec.lineSigma ?? 2.5
  const noise = spec.noise ?? 4
  const brightness = spec.brightness ?? 1
  const rand = rng(spec.seed ?? 1)
  const gauss = () => {
    let u = 0
    while (u === 0) u = rand()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand())
  }
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const line = (cx: number, a: number) => a * Math.exp(-((x - cx * width) ** 2) / (2 * sigma * sigma))
      const a = Math.min(1, line(TEST_X, spec.test) + line(CONTROL_X, spec.control))
      // Off-white paper with slight shading towards the edges.
      const shade = 245 - 10 * Math.abs(y / height - 0.5)
      const i = (y * width + x) * 4
      data[i] = (shade - 60 * a) * brightness + noise * gauss()
      data[i + 1] = (shade - 150 * a) * brightness + noise * gauss()
      data[i + 2] = (shade - 90 * a) * brightness + noise * gauss()
      data[i + 3] = 255
    }
  }
  return { width, height, data }
}

/** Named examples for the prototype screen and the tests. */
export const SAMPLES: Record<string, StripSpec & { label: { en: string; sw: string } }> = {
  clear_two_lines: { control: 0.9, test: 0.8, seed: 11, label: { en: 'Two clear lines', sw: 'Mistari miwili wazi' } },
  faint_test: { control: 0.9, test: 0.14, seed: 12, label: { en: 'Faint test line', sw: 'Mstari hafifu wa kipimo' } },
  control_only: { control: 0.9, test: 0, seed: 13, label: { en: 'Control line only', sw: 'Mstari wa udhibiti pekee' } },
  no_control: { control: 0, test: 0.8, seed: 14, label: { en: 'No control line', sw: 'Hakuna mstari wa udhibiti' } },
  too_dark: { control: 0.9, test: 0.8, brightness: 0.12, seed: 15, label: { en: 'Photo too dark', sw: 'Picha ina giza sana' } },
  blurry: { control: 0.9, test: 0.6, lineSigma: 14, seed: 16, label: { en: 'Blurry photo', sw: 'Picha haiko wazi' } },
}
