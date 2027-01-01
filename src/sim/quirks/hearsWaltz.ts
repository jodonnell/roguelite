import type { Quirk } from "./quirk"

/** One, two, three: so many steps lie between them. */
export const BEAT_STEPS = 34
const BEATS = 3
const ON_THREE = 1.75
const OTHERWISE = 0.85

/** Which beat it is, from 0 to 2, and for how many steps. */
export const beatAt = (step: number) => ({
  beat: Math.floor(step / BEAT_STEPS) % BEATS,
  passed: step % BEAT_STEPS,
})

export const hearsWaltz: Quirk = {
  name: "Hears a Waltz",
  blurb:
    "Every third beat, hits do 75% more damage. On the others, 15% less. One, two, THREE.",
  step({ odd, step, hero, events }) {
    const { beat, passed } = beatAt(step)
    odd.blow *= beat === BEATS - 1 ? ON_THREE : OTHERWISE
    if (passed === 0) events.push({ type: "beat", x: hero.x, y: hero.y, beat })
  },
}
