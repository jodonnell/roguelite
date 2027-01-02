import { clamp } from "@/src/sim/between"
import type { Foe } from "@/src/sim/foes/foe"
import { kindOf } from "@/src/sim/stepFoes"

/*
 * How long ago a foe was hit, for those who make a face and lose their hold by it in ways of
 * their own. How its glass is pressed by the blow is in `blows/body.ts`.
 */

/** For so long it pulls a face, and for so long it is still coming to rest. */
const FACE_STEPS = 19
const SETTLES_STEPS = 34
/** A blow that takes so much of its health throws it as far as it goes. */
const HARDEST = 0.22
/** And what takes less than this is no blow: it burns, or is stung. */
const LEAST = 0.03
const SOFTEST = 0.55

type Seen = { health: number; age: number; hard: number; away: 1 | -1 }
const seen = new WeakMap<Foe, Seen>()

export type Flinch = Readonly<{
  /** In steps since the blow, from 1 on. */
  age: number
  /** From 0 to 1. */
  hard: number
  /** 1 if it was thrown the way that it looks, and -1 if it was hit in its face. */
  away: 1 | -1
}>

/** To be asked for once in every step. Gives nothing for who wasn't hit just now. */
export const flinchOf = (foe: Foe): Flinch | null => {
  const last = seen.get(foe)
  if (!last) {
    seen.set(foe, { health: foe.health, age: SETTLES_STEPS, hard: 0, away: -1 })
    return null
  }
  last.age += 1
  const lost = (last.health - foe.health) / kindOf(foe.kind).health
  last.health = foe.health
  if (lost > LEAST) {
    last.age = 1
    last.hard = clamp(lost / HARDEST, SOFTEST, 1)
    last.away = foe.vx * foe.facing > 0 ? 1 : -1
  }
  return last.age < SETTLES_STEPS ? last : null
}

export const isWincing = (foe: Foe): boolean =>
  (seen.get(foe)?.age ?? FACE_STEPS) < FACE_STEPS

/** Thrown all the way at once, and back again, too far, and less and less. */
export const recoil = ({ age, hard }: Flinch, pace = 0.34, fades = 9): number =>
  hard * Math.cos((age - 1) * pace) * Math.exp(-(age - 1) / fades)

/** Once up and down again, like something that was thrown, within so many steps. */
export const toss = ({ age, hard }: Flinch, steps: number): number =>
  age < steps ? hard * Math.sin((Math.PI * age) / steps) : 0
