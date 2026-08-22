// WHO/ISH 10-year cardiovascular (CVD) risk — sub-region AFR E, the
// NON-LABORATORY chart (total cholesterol CANNOT be measured), Figure 4.
//
// SOURCE: WHO/ISH Risk Prediction Charts for 14 WHO epidemiological
// sub-regions (the colour chart booklet). Kenya is in sub-region AFR E
// (Table 1 lists Kenya under AFR E alongside Botswana, Burundi, DRC,
// Ethiopia, Malawi, Rwanda, South Africa, Uganda, Tanzania, Zambia,
// Zimbabwe, etc.). CHPs cannot measure blood cholesterol, hence Figure 4.
//
// Output gives 10-year risk of a fatal or non-fatal cardiovascular event
// (MI or stroke). Inputs: diabetes (y/n), sex, smoking (smokers include
// ex-smokers who quit < 1 year ago), age band, and systolic BP band.
//
// Do NOT modify any cell. The 4×4 grids below are transcribed verbatim
// from the source chart: rows are age bands 70/60/50/40, columns are SBP
// bands 180/160/140/120 mmHg.

import type { CvdColour, CvdInput, CvdResult, Sex } from './types'

type AgeBand = 70 | 60 | 50 | 40
type SbpBand = 180 | 160 | 140 | 120

// A 4×4 grid keyed [ageBand][sbpBand] → colour.
type Grid = Record<AgeBand, Record<SbpBand, CvdColour>>

// Helper to build a Grid from 16 colours given in reading order
// (age 70 row first, each row 180→120).
function grid(
  // prettier-ignore
  cells: [
    CvdColour, CvdColour, CvdColour, CvdColour, // age 70: 180 160 140 120
    CvdColour, CvdColour, CvdColour, CvdColour, // age 60
    CvdColour, CvdColour, CvdColour, CvdColour, // age 50
    CvdColour, CvdColour, CvdColour, CvdColour, // age 40
  ],
): Grid {
  const ages: AgeBand[] = [70, 60, 50, 40]
  const sbps: SbpBand[] = [180, 160, 140, 120]
  const g = {} as Grid
  ages.forEach((age, ai) => {
    g[age] = {} as Record<SbpBand, CvdColour>
    sbps.forEach((sbp, si) => {
      g[age][sbp] = cells[ai * 4 + si]
    })
  })
  return g
}

const G = 'green' as const
const Y = 'yellow' as const
const O = 'orange' as const
const R = 'red' as const
// Note: 'deepred' (≥40%) is a valid CvdColour but does not occur anywhere in
// the AFR E no-cholesterol chart (Figure 4) — its most severe cell is red.

// LOOKUP TABLE — AFR E, no cholesterol (Figure 4).
// table[diabetes][sex][smoking]
const TABLE: Record<'dm' | 'nodm', Record<Sex, Record<'smoker' | 'non_smoker', Grid>>> = {
  dm: {
    male: {
      non_smoker: grid([
        R, O, O, Y,
        O, O, Y, Y,
        O, Y, Y, Y,
        Y, Y, Y, G,
      ]),
      smoker: grid([
        R, R, O, O,
        R, O, O, O,
        O, O, Y, Y,
        O, Y, Y, Y,
      ]),
    },
    female: {
      non_smoker: grid([
        O, Y, Y, G,
        Y, Y, G, G,
        Y, G, G, G,
        G, G, G, G,
      ]),
      smoker: grid([
        O, O, Y, Y,
        O, Y, Y, Y,
        Y, Y, G, G,
        Y, G, G, G,
      ]),
    },
  },
  nodm: {
    male: {
      non_smoker: grid([
        Y, G, G, G,
        G, G, G, G,
        G, G, G, G,
        G, G, G, G,
      ]),
      smoker: grid([
        R, O, Y, Y,
        O, Y, Y, G,
        Y, Y, G, G,
        Y, G, G, G,
      ]),
    },
    female: {
      non_smoker: grid([
        G, G, G, G,
        G, G, G, G,
        G, G, G, G,
        G, G, G, G,
      ]),
      smoker: grid([
        O, Y, Y, G,
        Y, Y, G, G,
        Y, G, G, G,
        Y, G, G, G,
      ]),
    },
  },
}

/** Map a measured SBP (mmHg) to the nearest lower chart band. */
export function sbpToBand(sbp: number): SbpBand {
  if (sbp >= 180) return 180
  if (sbp >= 160) return 160
  if (sbp >= 140) return 140
  return 120 // includes SBP < 120
}

/**
 * Map age (years) to the chart band, using the LOWER bound of the decade.
 * The chart starts at 40; for age < 40 we use the 40-year band and flag it.
 */
export function ageToBand(ageYears: number): { band: AgeBand; belowChart: boolean } {
  if (ageYears < 40) return { band: 40, belowChart: true }
  if (ageYears < 50) return { band: 40, belowChart: false }
  if (ageYears < 60) return { band: 50, belowChart: false }
  if (ageYears < 70) return { band: 60, belowChart: false }
  return { band: 70, belowChart: false }
}

const RANGE: Record<CvdColour, string> = {
  green: '< 10%',
  yellow: '10% to < 20%',
  orange: '20% to < 30%',
  red: '30% to < 40%',
  deepred: '≥ 40%',
}

/** Look up the WHO/ISH AFR E (no-cholesterol) 10-year CVD risk colour. */
export function scoreCvd(input: CvdInput): CvdResult {
  const dmKey = input.hasDiabetes ? 'dm' : 'nodm'
  const smokeKey = input.isSmoker ? 'smoker' : 'non_smoker'
  const { band: ageBand, belowChart } = ageToBand(input.ageYears)
  const sbpBand = sbpToBand(input.sbp)

  const colour = TABLE[dmKey][input.sex][smokeKey][ageBand][sbpBand]

  return {
    colour,
    riskRange: RANGE[colour],
    ageBand,
    sbpBand,
    ageBelowChart: belowChart,
  }
}

/** Ascending severity rank, for comparisons in the combined-risk logic. */
export const CVD_RANK: Record<CvdColour, number> = {
  green: 0,
  yellow: 1,
  orange: 2,
  red: 3,
  deepred: 4,
}
