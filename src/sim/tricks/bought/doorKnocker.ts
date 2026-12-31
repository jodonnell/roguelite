import { foesNear, hit, mightOf } from "@/src/sim/finds/harm"
import { show } from "@/src/sim/tricks/around"
import { toldBy } from "./ofKnack"
import { at, memoryOf, type Trick } from "./trick"

const PARTS = [1.2, 1.9, 1.9]
const COUNTS = [1, 1, 2]
export const KNOCKS_AFTER = 22
/** What each turn of the key adds to it, and to how far it is felt. */
const PER_TURN = 0.35
const REACH = 190
const REACH_PER_TURN = 20

export const knocksOf = memoryOf("doorKnocker", () => ({
  knocks: [] as { x: number; y: number; turns: number; left: number }[],
}))

export const doorKnocker: Trick = {
  step(run, level) {
    const memory = knocksOf(run)
    if (run.events.some(({ type }) => type === "room")) memory.knocks = []
    for (const knock of memory.knocks) {
      knock.left -= 1
      if (knock.left > 0) continue
      memory.knocks = memory.knocks.filter((other) => other !== knock)
      const { turns, x } = knock
      const reach = REACH + REACH_PER_TURN * turns
      show(run, "doorKnocker", "knocks", knock, reach)
      const damage = mightOf(run) * at(level, PARTS) * (1 + PER_TURN * turns)
      for (const foe of foesNear(run, knock, reach)) hit(run, foe, damage, x)
    }
  },
  hear(run, level) {
    const bursts = toldBy(run, "doorward", (what) => what.startsWith("burst"))
    for (const { x, y, what } of bursts) {
      const turns = Number(what.split(" ")[1])
      for (let i = 1; i <= at(level, COUNTS); i += 1) {
        knocksOf(run).knocks.push({ x, y, turns, left: KNOCKS_AFTER * i })
      }
    }
  },
}
