import type { Direction } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { type Foe, setMood } from "./foe"

/*
 * A guard is there to be got past, and not to hold somebody off for as long as it likes.
 * So it bears only a few blows: then it gives way, and the foe stands there stunned.
 * Lords and champions have ways of their own to be opened.
 */

/** So many blows a guard bears. */
export const BEARS_CLANGS = 3
/** It is stunned for so long then, and nothing guards it. */
const OPEN_STEPS = 130
/** What hits it twice in less than this is one blow, as of two hands. */
const ONE_BLOW = 8
/** Each blow counts so many times then, or those with a weak one would be at it all day. */
const OPEN_SOFTNESS = 3

/** What is counted for it while its guard is broken. */
const BROKEN = -1

/** Whether its guard has given way, and isn't back yet. */
export const isBrokenOpen = ({ clangs, dazedSteps }: Foe): boolean =>
  clangs === BROKEN && dazedSteps > 0

/** How many times over a blow counts for that. */
export const opennessOf = (foe: Foe): number =>
  isBrokenOpen(foe) ? OPEN_SOFTNESS : 1

/** From where a blow would get through now that doesn't from here, if from anywhere. */
export const opensFrom = (
  foe: Foe,
  run: Run,
  direction: Direction,
): "behind" | "above" | null => {
  const { guards } = kindOf(foe.kind)
  if (!guards) return null
  const back: Direction = direction > 0 ? -1 : 1
  if (!guards(foe, run, back)) return "behind"
  const hero = { ...run.hero, y: foe.y - 2 * foe.height }
  return guards(foe, { ...run, hero }, direction) ? null : "above"
}

/** Its guard has met another blow. That may have been one too many. */
export const bearClang = (foe: Foe, run: Run) => {
  if (foe.reign || kindOf(foe.kind).isBoss) return
  if (run.step - foe.clangedAt < ONE_BLOW) return
  foe.clangedAt = run.step
  foe.clangs = Math.max(0, foe.clangs) + 1
  if (foe.clangs < BEARS_CLANGS) return
  foe.clangs = BROKEN
  setMood(foe, "rest")
  foe.dazedSteps = OPEN_STEPS
  foe.vx = 0
  run.events.push({
    type: "guardBroke",
    x: foe.x,
    y: foe.y - foe.height,
    foe: foe.id,
  })
}
