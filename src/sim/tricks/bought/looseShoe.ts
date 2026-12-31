import { middleOf, show } from "@/src/sim/tricks/around"
import { scatter, toldBy } from "./ofKnack"
import { at, type Trick } from "./trick"

const COUNTS = [1, 2, 2]
const SHOE = {
  look: "horseshoe",
  size: 44,
  speed: 18,
  lasts: 70,
  part: 1.6,
} as const

export const looseShoe: Trick = {
  hear(run, level) {
    const isMeant = (what: string) =>
      what === "shoe" || (level > 2 && what === "noShoe")
    if (toldBy(run, "warhorse", isMeant).length === 0) return
    const place = middleOf(run.hero)
    show(run, "looseShoe", "flies", place)
    scatter(run, place, at(level, COUNTS), SHOE)
  },
}
