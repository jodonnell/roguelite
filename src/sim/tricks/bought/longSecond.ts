import { heroMiddle } from "@/src/sim/finds/harm"
import type { Help } from "@/src/sim/help"
import type { Harm } from "@/src/sim/heroes/knacks/knack"
import type { Run } from "@/src/sim/state"
import { show } from "@/src/sim/tricks/around"
import { memoryOf, type Trick } from "./trick"

/** For how long it lasts, and until there can be another. */
export const LASTS = 110
const RESTS = 300
/** What is left of the pace of all others. */
const PACE = 0.12

export const secondOf = memoryOf("longSecond", () => ({
  left: 0,
  rests: 0,
  /** How fast they are at other times, while they are slowed. */
  usual: null as Help | null,
}))

/** Whoever only stands there is no attack. */
const isAttack = ({ by }: Harm) => {
  if (typeof by !== "object") return false
  return "foe" in by ? by.foe.mood === "strike" : "shot" in by || "trap" in by
}

/** From here on all are as fast as they usually are. */
const giveBack = (run: Run) => {
  const second = secondOf(run)
  if (second.usual) run.help = second.usual
  second.usual = null
}

export const longSecond: Trick = {
  slipped(run, harm) {
    const second = secondOf(run)
    if (second.rests > 0 || !isAttack(harm)) return
    second.left = LASTS
    second.rests = LASTS + RESTS
    show(run, "longSecond", "begins", heroMiddle(run))
  },
  // It is slow only while the foes have their turn, so that nothing else hears of it.
  step(run) {
    const second = secondOf(run)
    // The hero has fallen in the middle of it, and was helped up again.
    giveBack(run)
    second.rests = Math.max(0, second.rests - 1)
    if (second.left === 0) return
    second.left -= 1
    second.usual = run.help
    run.help = { ...run.help, pace: run.help.pace * PACE }
    if (second.left === 0) show(run, "longSecond", "ends", heroMiddle(run))
  },
  hear: giveBack,
}
