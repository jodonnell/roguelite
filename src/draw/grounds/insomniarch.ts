import { CELL } from "@/src/sim/grid"
import { CONE, LENGTH } from "@/src/sim/foes/insomniarchAttacks"
import { vigilOf } from "@/src/sim/foes/insomniarchEars"
import { INK } from "../look"
import { type Ground, type Scene, warn } from "./ground"

const HEARD = "#ffd878"

/** Sound that lies on the floor where it was made: that is where he will strike. */
const drawNoise = (
  { paint, time }: Scene,
  x: number,
  y: number,
  part: number,
) => {
  for (const i of [0, 1, 2]) {
    const wide = 26 + i * 24 + Math.sin(time * 0.2 - i) * 4
    const arc = (color: string, width: number) =>
      paint
        .ellipse(x, y - 4, wide, wide * 0.2)
        .stroke({ color, width, alpha: part * (1 - i * 0.24) })
    arc(INK, 10)
    arc(HEARD, 4.5)
  }
}

/** Where the Insomniarch will strike, and where he will lie. */
export const insomniarch = (): Ground => ({
  draw(foe, scene) {
    if (foe.mood !== "windup") return
    const { paint } = scene
    const { cone } = vigilOf(foe)
    const floor = () => foe.y
    const part = Math.min(1, foe.moodSteps / 40)
    if (foe.attack === "snuff") {
      drawNoise(scene, foe.aimX, foe.y, 1)
      warn(scene, [foe.aimX - CONE.half, foe.aimX + CONE.half], floor, part)
      // Its shadow comes down before it does.
      if (cone) {
        paint
          .moveTo(cone.x, cone.y + 14)
          .lineTo(foe.aimX, foe.y - 10)
          .stroke({ color: "#ff7a3a", width: 3, alpha: part * 0.5 })
      }
    }
    if (foe.attack === "crook") {
      const from = foe.x - foe.facing * 0.6 * CELL
      warn(scene, [from, foe.x + foe.facing * 5.6 * CELL], floor, part)
    }
    if (foe.attack === "topple")
      warn(scene, [foe.x, foe.x + foe.facing * (LENGTH + 72)], floor, part)
  },
})
