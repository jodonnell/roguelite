import { kindOf } from "@/src/sim/stepFoes"
import type { GiftKind } from "./gift"
import { tellOf } from "./give"

/** It goes ahead into so many rooms, and those in there see stars for so long. */
const ROOMS = 4
const DAZED_STEPS = 130
/** The hero is seen to come in first. */
const AFTER = 14

/** Somebody who was afraid of it once has made it a real ghost. */
export const haunt: GiftKind = {
  title: "It Believes in Itself Now",
  does: "It goes ahead into the next 4 fights, and says Boo.",
  counts: { left: ROOMS, at: -1, since: 0 },
  step(run, gift) {
    const { counts } = gift
    const { rooms, at, hero } = run
    if (counts.at !== at) Object.assign(counts, { at, since: 0 })
    counts.since += 1
    const { foes } = rooms[at]
    if (counts.since !== AFTER || foes.length === 0) return
    // A lord has seen worse.
    const timid = foes.filter(({ kind }) => !kindOf(kind).isBoss)
    if (timid.length === 0) return
    for (const foe of timid) foe.dazedSteps = DAZED_STEPS
    counts.left -= 1
    Object.assign(gift, { x: hero.x + hero.facing * 190, y: hero.y })
    Object.assign(gift, { wasX: gift.x, wasY: gift.y })
    tellOf(run, gift, "boo", { x: gift.x, y: gift.y - 60 })
    if (counts.left <= 0) gift.isOver = true
  },
}
