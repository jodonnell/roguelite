import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import type { Hero } from "@/src/sim/hero"
import type { Shot } from "@/src/sim/shots"
import { harmsOf, hurtsByTouch } from "@/src/sim/stepFoes"

/*
 * What she answers with a riposte: whoever winds up at her as she steps back, and a blow
 * that falls where she has just stood. To step back from nobody earns her nothing, and
 * leaves her out of reach.
 */

/** Where she stood as she stepped back, and for how long a blow there still counts. */
export type Stood = { x: number; y: number; left: number }

/** So long after the step it may still fall there. */
const LATE_STEPS = 32
/** A blow that falls as near as this to where she stood was meant for her. */
const MEANT_WITHIN = 150
/** What flies there is seen so many steps ahead, so that she needn't wait for it. */
const SEEN_AHEAD = 8

/** Whoever winds up as near as this to where she stood means her. */
const WINDS_UP_WITHIN = 330
const LEVEL = 170

const sweptBy = (box: Box, { vx, vy }: { vx: number; vy: number }): Box => ({
  left: box.left + Math.min(0, vx) * SEEN_AHEAD,
  right: box.right + Math.max(0, vx) * SEEN_AHEAD,
  top: box.top + Math.min(0, vy) * SEEN_AHEAD,
  bottom: box.bottom + Math.max(0, vy) * SEEN_AHEAD,
})

/** Whether a blow falls at this place now, or is just about to. */
const isStruck = (
  place: Box,
  foes: readonly Foe[],
  shots: readonly Shot[],
): boolean =>
  foes.some(
    (foe) =>
      foe.mood === "strike" &&
      hurtsByTouch(foe) &&
      harmsOf(foe).some((harm) => overlaps(place, sweptBy(harm, foe))),
  ) ||
  shots.some(
    (shot) =>
      !shot.isFriendly &&
      shot.age >= (shot.waits ?? 0) &&
      overlaps(place, sweptBy(boxOf(shot), shot)),
  )

/** Remembers where she stands as a step begins, for as long as that matters. */
export const stoodAt = (hero: Hero, stood: Stood | null): Stood | null => {
  if (hero.move === "dash") {
    if (hero.moveSteps > 1) return stood
    hero.chain = 0
    return { x: hero.x, y: hero.y, left: LATE_STEPS }
  }
  const isOver = !stood || stood.left <= 1 || hero.move !== "free"
  return isOver ? null : { ...stood, left: stood.left - 1 }
}

/** Who winds up at her where she stood. Each wind-up counts only once: see `dared`. */
export const windingUpAt = (
  { x, y }: Stood,
  foes: readonly Foe[],
  dared: readonly number[],
): number[] =>
  foes
    .filter(
      (foe) =>
        foe.mood === "windup" &&
        !dared.includes(foe.id) &&
        Math.abs(foe.x - x) - foe.width / 2 < WINDS_UP_WITHIN &&
        y > foe.y - foe.height - LEVEL &&
        y < foe.y + LEVEL,
    )
    .map(({ id }) => id)

/** Those whose wind-up she has stepped back from, for as long as it goes on. */
export const stillDared = (dared: readonly number[], foes: readonly Foe[]) =>
  dared.filter((id) =>
    foes.some((foe) => foe.id === id && foe.mood === "windup"),
  )

/** Whether a blow falls where she stood, so that she may answer it. */
export const isMeantFor = (
  hero: Hero,
  { x, y }: Stood,
  foes: readonly Foe[],
  shots: readonly Shot[],
): boolean => {
  const { left, right, top, bottom } = boxOf({ ...hero, x, y })
  const place = {
    left: left - MEANT_WITHIN,
    right: right + MEANT_WITHIN,
    top,
    bottom,
  }
  return isStruck(place, foes, shots)
}
