import type { Foe } from "@/src/sim/foes/foe"
import type { FoeGlass } from "./figure"

/*
 * When a blow has landed on a foe, for how it takes that: each in a way of its own, which
 * is in its own file. The body as a whole gives way by itself, in `blows/`.
 */

/** Less than this is no blow: it burns, or something rolls into it. */
const LEAST = 2
/** So soon after one blow, the next one is taken worse. */
const SOON = 70
/** It gets as far as it goes in so many steps, and is back after about so many more. */
const OUT = 3
const BACK = 7
const SWINGS = 0.17
/** For so long it has the face of somebody who was hit. */
const FACE_STEPS = 26
/** And at first it has its eyes shut. */
const WINCES = 7

type Blow = { health: number; at: number; time: number; count: number }
const blows = new WeakMap<Foe, Blow>()

type Hurt = Readonly<{
  /** How far it is thrown out of its place so many steps later than the blow: up to 1. */
  jolt: (late?: number) => number
  /** From 1 at the blow down to 0, without any swing. */
  left: number
}>

const NONE: Hurt = { jolt: () => 0, left: 0 }

const joltAt = (since: number) => {
  if (since <= 0) return 0
  if (since < OUT) return since / OUT
  const back = since - OUT
  return Math.exp(-back / BACK) * Math.cos(back * SWINGS)
}

/** To be asked once in every step, as what stirs it is worked out. */
export const hurtOf = (foe: Foe, time: number): Hurt => {
  const { health } = foe
  const last = blows.get(foe)
  if (!last) {
    blows.set(foe, { health, at: -Infinity, time, count: 0 })
    return NONE
  }
  if (last.health - health >= LEAST) {
    last.count = time - last.at < SOON ? last.count + 1 : 1
    last.at = time
  }
  last.health = health
  last.time = time
  const since = time - last.at + 1
  if (since > FACE_STEPS * 2) return NONE
  // While it is about to strike, that is what one has to see.
  const { mood } = foe
  const part = mood === "windup" ? 0.35 : mood === "strike" ? 0 : 1
  return {
    jolt: (late = 0) => joltAt(since - late) * part,
    left: Math.max(0, 1 - since / FACE_STEPS) * part,
  }
}

/** What its face says of it, as long as it has nothing else in mind. */
export const winceOf = (foe: Foe): "shut" | "wide" | undefined => {
  const blow = blows.get(foe)
  if (!blow || foe.isAsleep) return undefined
  if (foe.mood === "windup" || foe.mood === "strike") return undefined
  const since = blow.time - blow.at
  if (since >= FACE_STEPS) return undefined
  return since < WINCES ? "shut" : "wide"
}

/** How many blows have come one after the other. */
export const countOf = (foe: Foe) => blows.get(foe)?.count ?? 0

type Pose = ReturnType<NonNullable<FoeGlass["stirs"]>>

/** All that several things do to a body at once. */
export const together = (...poses: readonly Pose[]): Pose => {
  const sum: Record<string, Record<string, number>> = {}
  for (const pose of poses) {
    for (const [part, place] of Object.entries(pose)) {
      const own = (sum[part] ??= {})
      for (const [name, value] of Object.entries(place)) {
        own[name] = (own[name] ?? 0) + value
      }
    }
  }
  return sum
}
