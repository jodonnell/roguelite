import type { FoeName } from "@/src/sim/foes"
import { WAKE_STEPS } from "@/src/sim/foes/eiderdowager"
import { WAKE_STEPS as FLEEING_WAKE_STEPS } from "@/src/sim/foes/bridegone"
import { WAKE_STEPS as SERVING_WAKE_STEPS } from "@/src/sim/foes/butlerfly"
import type { Foe } from "@/src/sim/foes/foe"
import { WAKE_STEPS as HEAVY_WAKE_STEPS } from "@/src/sim/foes/hundredwightHeft"
import { WAKE_STEPS as HOLLOW_WAKE_STEPS } from "@/src/sim/foes/nobody"
import { WAKE_STEPS as READING_WAKE_STEPS } from "@/src/sim/foes/notarantula"
import { WAKE_STEPS as STONE_WAKE_STEPS } from "@/src/sim/foes/stenotaph"
import { WAKE_STEPS as TALL_WAKE_STEPS } from "@/src/sim/foes/tallboyar"
import { WAKE_STEPS as SLEEPLESS_WAKE_STEPS } from "@/src/sim/foes/insomniarch"
import type { Run } from "@/src/sim/state"

/** The pair is ready so many steps after it began to stir: he is full of air by then. */
const PAIR_STIRS = 82
/** One that wakes with a shout is named so long before it, as it fights right after. */
const NAMED_BEFORE = 74
const WAKES: Partial<Record<FoeName, number>> = {
  eiderdowager: WAKE_STEPS,
  bridegone: FLEEING_WAKE_STEPS,
  butlerfly: SERVING_WAKE_STEPS,
  hundredwight: HEAVY_WAKE_STEPS,
  notarantula: READING_WAKE_STEPS,
  insomniarch: SLEEPLESS_WAKE_STEPS,
  stenotaph: STONE_WAKE_STEPS,
  tallboyar: TALL_WAKE_STEPS,
  nobody: HOLLOW_WAKE_STEPS,
}
/** It gets up, and says so. */
const isShout = (event: Run["events"][number]) =>
  event.type === "honk" ||
  (event.type === "antic" &&
    ["rises", "looks up", "wakes"].includes(event.what))

/** Whether this boss makes an entrance from where it is, and doesn't fight yet. */
export const isEntering = ({ attack }: Foe): boolean =>
  attack === "wake" || attack === "entrance"

/** Whether it is there now: one comes down on the floor, and others get up from it. */
export const hasEntered = (boss: Foe, { events }: Run): boolean => {
  if (boss.attack === "wake" || events.some(isShout))
    return events.some(isShout)
  if (boss.attack === "entrance") return boss.moodSteps >= PAIR_STIRS
  return boss.isGrounded
}

/** Whether it is time to say who it is. */
export const isToBeNamed = (boss: Foe, run: Run): boolean =>
  boss.attack === "wake"
    ? boss.moodSteps >= (WAKES[boss.kind] ?? 0) - NAMED_BEFORE
    : hasEntered(boss, run)
