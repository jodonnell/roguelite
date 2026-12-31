import { bar, noise, type Synth, tone, vary } from "../synth"

/** What the hero stands on. */
export type Ground = "flat" | "ramp" | "stairs"
/** Whether a step goes down, along or up: -1, 0 or 1. */
type Way = -1 | 0 | 1

/** A step, which is hardly heard. On stairs a hard heel tells them from the floor. */
export const step = (
  synth: Synth,
  { on, way, nth }: { on: Ground; way: Way; nth: number },
) => {
  const foot = vary(nth % 2 ? 330 : 390, 0.12)
  const sole = { filter: "lowpass", length: 0.035 } as const
  noise(synth, { from: foot, loud: vary(0.32, 0.3), ...sole })
  if (on === "ramp") {
    // The sole gives a little.
    const grit = { attack: 0.015, length: 0.05, loud: 0.045 }
    noise(synth, { from: vary(1500, 0.2), q: 1.2, ...grit })
  }
  if (on !== "stairs") return
  // Two of them never sound the same, and up is brighter than down.
  const pitch = vary([523, 587, 494, 659][nth % 4], 0.03) * 1.19 ** way
  bar(synth, { pitch, length: 0.045, loud: 0.045 })
  noise(synth, { from: 1900, q: 1.5, after: 0.012, length: 0.018, loud: 0.045 })
}

/** Two feet come down, which never do so quite together. */
export const landing = (synth: Synth, on: Ground) => {
  const from = vary(135, 0.12)
  tone(synth, { from, to: vary(62, 0.08), length: 0.09, loud: 0.28 })
  const apart = on === "stairs" ? 0.075 : 0.028
  ;[0, vary(apart, on === "stairs" ? 0.2 : 0.6)].forEach((after, i) => {
    const foot = { after, length: 0.05, loud: vary(0.13, 0.35) }
    noise(synth, { filter: "lowpass", from: vary(750, 0.2), ...foot })
    if (on !== "stairs") return
    const heel = { after, length: 0.05, loud: 0.06 }
    bar(synth, { pitch: vary(i ? 494 : 587, 0.04), ...heel })
  })
  if (on !== "ramp") return
  // It skids, and catches itself.
  const skid = { after: 0.02, attack: 0.03, length: 0.2 }
  noise(synth, { from: 2100, to: 850, q: 1.6, loud: 0.08, ...skid })
  noise(synth, { from: 520, to: 300, q: 1, loud: 0.07, ...skid })
}
