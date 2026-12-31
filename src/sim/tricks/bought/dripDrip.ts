import { foesNear } from "@/src/sim/finds/harm"
import { middleOf, show } from "@/src/sim/tricks/around"
import { holdFast } from "@/src/sim/tricks/honey"
import { toldBy } from "./ofKnack"
import { at, type Trick } from "./trick"

const REACHES = [220, 330, 330]
const STICKS = [80, 130, 130]
const OPEN = 1.5

export const dripDrip: Trick = {
  blow: (_, { foe }, level) =>
    level > 2 && foe.isSticky && foe.heldSteps > 0 ? OPEN : 1,
  hear(run, level) {
    for (const crash of toldBy(run, "beekeeper", (what) => what === "crash")) {
      const reach = at(level, REACHES)
      show(run, "dripDrip", "splashes", crash, reach)
      for (const foe of foesNear(run, crash, reach)) {
        if (!holdFast(foe, at(level, STICKS))) continue
        foe.isSticky = true
        show(run, "dripDrip", "sticks", middleOf(foe), foe.width)
      }
    }
  },
}
