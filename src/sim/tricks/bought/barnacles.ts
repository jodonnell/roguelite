import { foesNear, heroMiddle, hit, mightOf } from "@/src/sim/finds/harm"
import { show } from "@/src/sim/tricks/around"
import { holdFast } from "@/src/sim/tricks/honey"
import { toldBy } from "./ofKnack"
import { at, type Trick } from "./trick"

const REACHES = [230, 310, 310]
const DAMAGE = [1.6, 2.6, 2.6]
const HOLDS = 80

export const barnacles: Trick = {
  hear(run, level) {
    if (toldBy(run, "angler", (what) => what === "shield").length === 0) return
    const place = heroMiddle(run)
    const reach = at(level, REACHES)
    show(run, "barnacles", "snap", place, reach)
    for (const foe of foesNear(run, place, reach)) {
      hit(run, foe, mightOf(run) * at(level, DAMAGE), place.x)
      if (level > 2) holdFast(foe, HOLDS)
    }
  },
}
