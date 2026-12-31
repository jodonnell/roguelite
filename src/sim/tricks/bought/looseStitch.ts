import { foesNear, hit, mightOf } from "@/src/sim/finds/harm"
import { daze } from "@/src/sim/pairs/pair"
import { isHeavy, middleOf, show } from "@/src/sim/tricks/around"
import { toldBy } from "./ofKnack"
import { at, type Trick } from "./trick"

const REACHES = [300, 420, 420]
const DOWN_STEPS = [50, 80, 80]
const PART = 1.5

export const looseStitch: Trick = {
  hear(run, level) {
    const [answer] = toldBy(run, "grandmother", (what) => what === "riposte")
    if (!answer) return
    const reach = at(level, REACHES)
    show(run, "looseStitch", "pulls", answer, reach)
    for (const foe of foesNear(run, answer, reach)) {
      if (isHeavy(foe)) continue
      show(run, "looseStitch", "trips", answer, 0, middleOf(foe))
      if (level > 2) hit(run, foe, mightOf(run) * PART, answer.x)
      daze(foe, at(level, DOWN_STEPS))
    }
  },
}
