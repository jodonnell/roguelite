import { CELL } from "@/src/sim/grid"
import { CONE } from "@/src/sim/foes/insomniarchAttacks"
import { earOf, vigilOf } from "@/src/sim/foes/insomniarchEars"
import { LISTENS } from "@/src/sim/foes/insomniarch"
import { INK } from "../look"
import { type Ground, type Scene, warn } from "./ground"

const HEARD = "#ffd878"
const FADES = 90

/** Sound that lies on the floor where it was made: that is where he thinks one is. */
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

/** What the Insomniarch has heard, where he will strike for it, and how well he listens. */
export const insomniarch = (): Ground => {
  let heard = { x: 0, at: -FADES }
  return {
    draw(foe, scene) {
      const { paint, time } = scene
      const { at, doubt, heard: now, cone } = vigilOf(foe)
      if (now !== null) heard = { x: now, at: time }
      const since = time - heard.at
      const isAimed = foe.mood === "windup" || foe.mood === "strike"
      if (since < FADES && !isAimed)
        drawNoise(scene, heard.x, foe.y, 1 - since / FADES)
      const floor = () => foe.y
      const part = Math.min(1, foe.moodSteps / 40)
      if (foe.mood === "windup" && foe.attack === "snuff") {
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
      if (foe.mood === "windup" && foe.attack === "crook") {
        const from = foe.x - foe.facing * 0.6 * CELL
        warn(scene, [from, foe.x + foe.facing * 5.6 * CELL], floor, part)
      }
      if (at <= 0) return
      // His ear is open. It closes again, and that is seen as well.
      const ear = earOf(foe)
      const left = Math.max(0, 1 - at / LISTENS)
      const beat = 1 + 0.07 * Math.sin(time * 0.35)
      for (const [color, width] of [
        [INK, 15],
        [doubt > 0 ? "#ff7a3a" : "#fff2b0", 7],
      ] as const) {
        paint
          .arc(
            ear.x,
            ear.y,
            76 * beat,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * (doubt > 0 ? 1 : left) + 0.01,
          )
          .stroke({ color, width, cap: "round" })
      }
    },
  }
}
