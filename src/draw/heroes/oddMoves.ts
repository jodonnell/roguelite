import { TICKLE_STEPS } from "@/src/sim/quirks/mightySneeze"
import type { Run } from "@/src/sim/state"
import { type Aim, easeOut, overshoot } from "../pose"
import { aim, type Change, hold } from "./moves"

/*
 * What a hero does only because of a quirk, while it has nothing else to do.
 */

/** It is on the way up again for so long, and stands as always by the end. */
const RISES_STEPS = 13

/** One foot forward, the weapon out behind, a hand on the heart. */
const bowing: Change = {
  bodyX: -12,
  bodyY: 2,
  bodyTurn: 0.72,
  helmTurn: 0.12,
  ...hold(26, -50, -3.9),
  nearHandX: 26,
  nearHandY: -58,
  weaponX: -64,
  weaponY: -76,
  farHandX: -64,
  farHandY: -76,
  nearLegX: 34,
  nearLegTurn: -0.45,
  farLegX: -20,
  farLegTurn: 0.12,
}

/** Asleep on its feet, with its chin on its chest. */
const napping = (time: number): Change => {
  const breath = Math.sin(time * 0.045)
  return {
    lean: 0.05 + Math.sin(time * 0.0225) * 0.05,
    tall: 0.95 + breath * 0.02,
    bodyY: 9 - breath * 3,
    bodyTurn: 0.16 + breath * 0.02,
    helmY: 6 - breath * 2,
    helmTurn: 0.34 + breath * 0.05,
    ...hold(54, -34 + breath * 2, 0.35),
    farHandX: -34,
    farHandY: -40 + breath * 2,
  }
}

/** It bends down to a jar, and explains something to it with one hand. */
const chatting = (time: number): Change => {
  const nod = Math.sin(time * 0.16)
  return {
    bodyX: 4,
    bodyY: 7,
    bodyTurn: 0.3 + nod * 0.03,
    helmTurn: 0.12 + nod * 0.09,
    // The weapon is out of sight, as it wouldn't be polite.
    weaponX: -46,
    weaponY: -58,
    weaponTurn: -3.5,
    farHandX: -46,
    farHandY: -58,
    nearHandX: 56 + Math.sin(time * 0.21) * 8,
    nearHandY: -74 + Math.cos(time * 0.21) * 11,
  }
}

/** Its spring has run down. */
const runDown: Change = {
  tall: 0.96,
  bodyY: 8,
  bodyTurn: 0.2,
  helmTurn: 0.22,
  ...hold(46, -40, 0.55),
  farHandX: -20,
  farHandY: -36,
}

export const oddAimOf = (
  { hero, odd, ending }: Run,
  time: number,
): Aim<keyof Change> | null => {
  if (ending || !hero.isGrounded || hero.move !== "free") return null
  if (odd.bow && odd.bow.steps > RISES_STEPS) {
    return aim("bow", 9, overshoot, bowing)
  }
  if (Math.abs(hero.vx) > 1) return null
  if (odd.nap?.isAsleep) return aim("nap", 26, easeOut, napping(time))
  if (odd.chat?.id != null) return aim("chat", 9, overshoot, chatting(time))
  if (odd.wound === 0) return aim("run down", 30, easeOut, runDown)
  return null
}

/** How deep it has breathed in before a sneeze, in two goes. */
const breathOf = ({ odd }: Run): number => {
  const left = odd.sneezeIn ?? Infinity
  const goes = TICKLE_STEPS.map((from) =>
    Math.max(0, Math.min(1, (from - left) / BREATH_STEPS)),
  )
  return goes.reduce((sum, go) => sum + go, 0) / goes.length
}
const BREATH_STEPS = 14

export type Head = Readonly<Record<"helmX" | "helmY" | "helmTurn", number>>

/** Its head goes back before a sneeze, whatever else it does. */
export const oddHead = (run: Run, time: number): Head => {
  const near = run.hero.move === "free" ? breathOf(run) : 0
  const shiver = Math.sin(time * 1.1) * 0.03 * near
  return { helmTurn: -0.42 * near + shiver, helmX: -5 * near, helmY: -6 * near }
}

/** Whether its eyes are shut for longer than it takes to blink. */
export const isShut = ({ odd, hero }: Run): boolean =>
  !!odd.nap?.isAsleep ||
  (odd.bow?.steps ?? 0) > 0 ||
  (hero.move === "free" && (odd.sneezeIn ?? Infinity) <= TICKLE_STEPS[1])
