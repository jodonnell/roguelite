import { DRAUGHT_HEIGHT, draughtOf, REACH } from "@/src/sim/foes/inglecrook"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { walkTo } from "@/src/sim/slopes"
import { mix, placeOf } from "../between"
import { type Ground, warn } from "./ground"

const COLORS = ["#cfe8ff", "#ffe2a8", "#9fd8e8"]
const COUNT = 38
/** How long each streak is, as a part of its way, in so many pieces. */
const LONG = 0.085
const PIECES = 4
const MOUTH_UP = 44
/** The same for each streak every time, and no two alike. */
const chanceOf = (i: number, by: number) => ((i * by) % 97) / 97

/** The draught that goes into its mouth, for all to see where it blows. */
export const inglecrook = (): Ground => ({
  draw(foe, scene) {
    const { paint, grid, time, alpha } = scene
    const { mood, moodSteps, facing, width, y } = foe
    const isOpening = mood === "windup"
    if (!isOpening && mood !== "strike") return
    const { x } = placeOf(foe, alpha)
    const start = width / 2 + 4
    if (isOpening) {
      const lip = x + facing * start
      const floor = (at: number) => walkTo(grid, foe, at) ?? y
      warn(scene, [lip, lip + facing * 34], floor, moodSteps / 40)
    }
    const force = isOpening ? 0.3 * Math.min(1, moodSteps / 40) : draughtOf(foe)
    let open = REACH
    for (let far = start; far < REACH; far += CELL / 2) {
      if (!isStoneAt(grid, x + facing * far, y - foe.height / 2)) continue
      open = far
      break
    }
    for (let i = 0; i < COUNT; i += 1) {
      const speed = 0.012 + chanceOf(i, 41) * 0.009
      const part = (chanceOf(i, 61) + (time + alpha) * speed) % 1
      const from = -DRAUGHT_HEIGHT * chanceOf(i, 37) - 6
      // It gathers speed as it goes, and all of it ends in the mouth.
      const at = (when: number) => {
        const gone = Math.min(1, Math.max(0, when)) ** 1.6
        const wave = Math.sin(when * 9 + i) * 9 * (1 - gone)
        return {
          x: x + facing * mix(REACH, start, gone),
          y: y + mix(from, -MOUTH_UP, gone ** 1.7) + wave,
        }
      }
      if ((at(part).x - x) * facing > open) continue
      const shine = force * Math.min(1, part * 5) * 0.9
      const color = COLORS[i % COLORS.length]
      for (let piece = 0; piece < PIECES; piece += 1) {
        const tail = at(part - (LONG * (piece + 1)) / PIECES)
        const head = at(part - (LONG * piece) / PIECES)
        paint
          .moveTo(tail.x, tail.y)
          .lineTo(head.x, head.y)
          .stroke({
            color,
            width: 7 * (1 - piece / PIECES),
            alpha: shine * (1 - piece / (PIECES + 1)),
            cap: "round",
          })
      }
    }
  },
})
