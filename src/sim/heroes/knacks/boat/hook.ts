import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { hasFind, tell } from "@/src/sim/finds/harm"
import type { Hero } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"

/*
 * With an ambitious worm on it, the line flies at whoever is ahead. Who is light comes
 * along on it. To who is heavy it pulls the angler, over the floor or through the air.
 */

/** The hook on its way: whom it is meant for, and where it is. */
export type Hook = { foe: number; x: number; y: number }

const FLIES = 46
const REEL_SPEED = 25
/** It is let go of so far from the side of who is heavy. */
const STOPS_AT = 95
const LONGEST_REEL = 50
/** What the hero's fall adds in a step, so that the line holds it up. */
const HELD_UP = 1

/** Where the line leaves the hand. */
export const handOf = ({ x, y, facing }: Readonly<Hero>) => ({
  x: x + facing * 62,
  y: y - 92,
})

export const throwHook = (run: Run, foe: Foe): Hook | null => {
  if (!hasFind(run, "wormWithAmbitions")) return null
  const hand = handOf(run.hero)
  tell(run, "wormWithAmbitions", hand, 0)
  return { foe: foe.id, ...hand }
}

/** Moves it on by a step, and tells whom it has got to, or null if there is nobody left. */
export const flyHook = (run: Run, hook: Hook): Foe | "flies" | null => {
  const foe = foeWith(run, hook.foe)
  if (!foe) return null
  const x = foe.x - hook.x
  const y = foe.y - foe.height / 2 - hook.y
  const far = Math.hypot(x, y)
  const part = Math.min(1, FLIES / (far || 1))
  hook.x += x * part
  hook.y += y * part
  return far <= FLIES ? foe : "flies"
}

/** Pulls the angler to who is on the hook. Tells whether it has come there. */
export const pullTo = (run: Run, hook: Hook, steps: number): boolean => {
  const { hero } = run
  const foe = foeWith(run, hook.foe)
  if (!foe) return true
  hook.x = foe.x
  hook.y = foe.y - foe.height / 2
  const x = foe.x - hero.x
  const gap = Math.abs(x) - foe.width / 2
  const isStuck = steps > 3 && hero.x === hero.wasX
  if (gap <= STOPS_AT || isStuck || steps > LONGEST_REEL) return true
  hero.vx = Math.sign(x) * Math.min(REEL_SPEED, gap - STOPS_AT + 1)
  const rise = (foe.y - hero.y) * Math.min(1, REEL_SPEED / Math.abs(x))
  hero.vy = Math.max(-REEL_SPEED, Math.min(REEL_SPEED, rise)) - HELD_UP
  return false
}
