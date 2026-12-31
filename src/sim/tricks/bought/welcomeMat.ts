import { hit, mightOf } from "@/src/sim/finds/harm"
import { CELL } from "@/src/sim/grid"
import { daze } from "@/src/sim/pairs/pair"
import { isHeavy, middleOf, show } from "@/src/sim/tricks/around"
import { toldBy } from "./ofKnack"
import { at, memoryOf, type Trick } from "./trick"

const TRIPS = [1, 2, 4]
/** How far to each side of the door it lies. */
export const MAT_ASIDE = 130
const DAMAGE = [1, 1, 2]
const DOWN_STEPS = 70

export const matOf = memoryOf("welcomeMat", () => ({
  /** How many still trip over it, until the door is set down again. */
  left: 0,
  tripped: [] as number[],
}))

export const welcomeMat: Trick = {
  hear(run, level) {
    const mat = matOf(run)
    if (toldBy(run, "doorward", (what) => what === "set down").length > 0) {
      Object.assign(mat, { left: at(level, TRIPS), tripped: [] })
    }
    const { knack } = run.hero
    const door = knack?.of === "doorward" ? knack.door : null
    if (!door || mat.left === 0) return
    for (const foe of run.rooms[run.at].foes) {
      const isOnIt =
        Math.abs(foe.x - door.x) < MAT_ASIDE + foe.width / 2 &&
        Math.abs(foe.y - door.y) < CELL
      if (!isOnIt || mat.left === 0 || mat.tripped.includes(foe.id)) continue
      mat.left -= 1
      mat.tripped.push(foe.id)
      show(run, "welcomeMat", "trips", middleOf(foe), foe.width)
      hit(run, foe, mightOf(run) * at(level, DAMAGE), door.x)
      if (!isHeavy(foe)) daze(foe, DOWN_STEPS)
    }
  },
}
