import { show } from "@/src/sim/tricks/around"
import { scatter, toldBy } from "./ofKnack"
import { at, type Trick } from "./trick"

const COUNTS = [1, 2, 4]
const BRIGHT = {
  look: "penny",
  size: 34,
  speed: 17,
  lasts: 70,
  part: 1.1,
} as const
const TAKES: readonly string[] = ["stole", "plucked"]

export const nestEgg: Trick = {
  hear(run, level) {
    for (const theft of toldBy(run, "magpie", (what) => TAKES.includes(what))) {
      show(run, "nestEgg", "falls out", theft)
      const helpings = level > 2 ? 1 : 0
      scatter(run, theft, at(level, COUNTS), { ...BRIGHT, helpings })
    }
  },
}
