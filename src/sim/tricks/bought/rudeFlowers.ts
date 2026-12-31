import { show } from "@/src/sim/tricks/around"
import { scatter, toldBy } from "./ofKnack"
import { at, type Trick } from "./trick"

const THORNS = [2, 3, 5]
const THORN = {
  look: "spark",
  size: 28,
  speed: 16,
  lasts: 50,
  part: 0.55,
} as const

export const rudeFlowers: Trick = {
  hear(run, level) {
    const mouths = toldBy(
      run,
      "foxglove",
      (what) => what === "open" || (level > 1 && what === "catch"),
    )
    for (const mouth of mouths) {
      show(run, "rudeFlowers", "spits", mouth)
      scatter(run, mouth, at(level, THORNS), THORN)
    }
  },
}
