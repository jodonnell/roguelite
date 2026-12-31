import type { FoeName } from "@/src/sim/foes"
import { spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { middleOf, show } from "@/src/sim/tricks/around"
import { at, type Trick } from "./trick"

const HARDER = 1 / 3
/** A lord has felled so many that it would be a walk otherwise. */
const HARDER_ON_BOSS = 1 / 8
const COUNTS = [1, 3, Infinity]

/** Those whom the family has something against now. */
export const grudgesOf = (run: Run, level: number): readonly FoeName[] =>
  run.grudges.slice(0, at(level, COUNTS))

export const oldGrudges: Trick = {
  blow(run, { foe }, level) {
    if (!grudgesOf(run, level).includes(foe.kind)) return 1
    return 1 + (kindOf(foe.kind).isBoss ? HARDER_ON_BOSS : HARDER)
  },
  felled(run, foe, level) {
    if (!grudgesOf(run, level).includes(foe.kind)) return
    const { x, y } = middleOf(foe)
    show(run, "oldGrudges", "settled", { x, y }, foe.width)
    spillGold(run, kindOf(foe.kind).gold, x, y)
  },
}
