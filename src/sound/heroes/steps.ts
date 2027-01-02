import { hasteOf } from "@/src/sim/haste"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import type { Ground } from "../areas/area"
import { bar, noise, type Synth, tone, vary } from "../synth"

/*
 * Feet. They are heard all the time, so they are softer than anything else in the game,
 * and go under as soon as something happens. What they come down on is in `../areas/`.
 */

type Feet = Readonly<{
  /** How far it gets in two steps, as in its glass in `src/draw/heroes/`. */
  stride: number
  /** How heavy it is: 0 for a bird, and 1 for a horse. */
  weight: number
  /** What its feet hit the floor with: the higher, the harder. */
  sole: number
}>

const FEET: Readonly<Record<HeroName, Feet>> = {
  angler: { stride: 165, weight: 0.5, sole: 520 },
  beekeeper: { stride: 140, weight: 0.4, sole: 700 },
  bellguard: { stride: 150, weight: 0.8, sole: 1100 },
  doorward: { stride: 160, weight: 0.9, sole: 620 },
  foxglove: { stride: 185, weight: 0.2, sole: 820 },
  grandmother: { stride: 92, weight: 0.25, sole: 1250 },
  magpie: { stride: 200, weight: 0.1, sole: 1500 },
  miller: { stride: 140, weight: 1, sole: 460 },
  warhorse: { stride: 170, weight: 1, sole: 950 },
}

/** Counts how far the hero has run, and tells when a foot comes down. */
export const createSteps = () => {
  let halves = 0.5
  return ({ hero, heir }: Run): { isLeft: boolean } | null => {
    if (!hero.isGrounded || hero.move !== "free") return null
    const before = Math.floor(halves)
    halves += (Math.abs(hero.vx) * hasteOf(hero) * 2) / FEET[heir.hero].stride
    const now = Math.floor(halves)
    return now > before ? { isLeft: now % 2 === 0 } : null
  }
}

export const playStep = (
  synth: Synth,
  hero: HeroName,
  isLeft: boolean,
  ground: Ground,
) => {
  const { weight, sole } = FEET[hero]
  // One foot is never quite like the other.
  const from = vary(sole * ground.sole * (isLeft ? 1 : 0.88), 0.09)
  const pat = {
    attack: 0.004,
    length: vary(0.035 + weight * 0.025, 0.2) * ground.long,
  }
  const loud = vary(0.085, 0.3) * ground.loud
  noise(synth, { from, to: from * 0.6, q: 0.8, ...pat, loud })
  const heel = vary(120 - weight * 35, 0.08)
  const heavy = {
    length: 0.05,
    loud: vary(0.05 + weight * 0.13, 0.25) * ground.heel,
  }
  tone(synth, { from: heel, to: heel * 0.6, ...heavy })
  ground.gives(synth, weight, null)
}

/** Down on both feet, which never come down quite together: the further, the heavier. */
export const playLanding = (
  synth: Synth,
  hero: HeroName,
  fall: number,
  ground: Ground,
) => {
  const { weight, sole } = FEET[hero]
  const from = vary(165 - fall * 45 - weight * 30, 0.08)
  const body = { length: 0.06 + fall * 0.11, loud: 0.12 + fall * 0.3 }
  tone(synth, { from, to: from * 0.45, attack: 0.003, ...body })
  for (const after of [0, vary(0.028, 0.6)]) {
    const loud = vary(0.035 + fall * 0.045, 0.25) * ground.loud
    const length = (0.045 + fall * 0.04) * ground.long
    const from = vary(sole * ground.sole, 0.12)
    noise(synth, { from, q: 0.7, after, length, loud })
  }
  ground.gives(synth, weight, fall)
  if (fall < 0.8) return
  // Dust, and whatever it wears comes down a moment later.
  const dust = { after: 0.03, attack: 0.03, length: 0.16, loud: 0.07 }
  noise(synth, { filter: "lowpass", from: 800, to: 240, ...dust })
  if (weight < 0.7) return
  const pitch = vary(349, 0.04)
  bar(synth, { pitch, after: 0.05, length: 0.08, loud: 0.025 })
}
