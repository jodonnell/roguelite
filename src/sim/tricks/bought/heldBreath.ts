import type { Harm } from "@/src/sim/heroes/knacks/knack"
import { middleOf, show } from "@/src/sim/tricks/around"
import { holdFast } from "@/src/sim/tricks/honey"
import { at, memoryOf, type Trick } from "./trick"

const HOLDS = [60, 80, 100]
const HARDER = [2, 2.5, 3]
/** For so long the next blow is the harder one. */
const MEANT_STEPS = 150
/** It takes so long until a room does it again. */
const RESTS = [420, 420, 150]
const SEEN = 900

export const breathOf = memoryOf("heldBreath", () => ({
  /** Until when they hold still, the next blow is harder, and it rests. */
  held: 0,
  meant: 0,
  rests: 0,
  hasStruck: false,
}))

/** Whoever only stands in the way has done nothing yet that one could dash through. */
const isBlow = ({ by }: Harm) =>
  typeof by === "object" && (!("foe" in by) || by.foe.mood === "strike")

export const heldBreath: Trick = {
  slipped(run, harm, level) {
    const breath = breathOf(run)
    if (run.step < breath.rests || !isBlow(harm)) return
    const holds = at(level, HOLDS)
    breath.held = run.step + holds
    breath.meant = run.step + MEANT_STEPS
    breath.rests = breath.held + at(level, RESTS)
    for (const foe of run.rooms[run.at].foes) holdFast(foe, holds)
    for (const shot of run.shots) {
      if (!shot.isFriendly) shot.waits = shot.age + holds
    }
    show(run, "heldBreath", "held", middleOf(run.hero), SEEN)
  },
  blow(run, { kind }, level) {
    const breath = breathOf(run)
    if (run.step >= breath.meant || kind === "shot") return 1
    breath.hasStruck = true
    return at(level, HARDER)
  },
  hear(run) {
    const breath = breathOf(run)
    if (!breath.hasStruck) return
    Object.assign(breath, { hasStruck: false, meant: 0 })
    show(run, "heldBreath", "breathes", middleOf(run.hero))
  },
}
