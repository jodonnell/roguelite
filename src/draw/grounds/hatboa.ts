import { RIM } from "@/src/sim/foes/hatboa"
import { placeOf } from "../between"
import type { Ground } from "./ground"

const DANGER = "#ff3a1e"
const CHEVRONS = 6
const FIRST = 74
const APART = 48

/** Which way it is about to spring: red marks, one after the other. */
export const hatboa = (): Ground => ({
  draw(foe, { paint, time, alpha }) {
    if (foe.mood !== "windup" || foe.moodSteps < 2) return
    const { x, y } = placeOf(foe, alpha)
    const { aimX: a, aimY: b } = foe
    const rim = y - RIM
    const at = (along: number, aside: number) =>
      [x + a * along - b * aside, rim + b * along + a * aside] as const
    const shown = Math.min(CHEVRONS, foe.moodSteps / 3)
    for (let i = 0; i < shown; i += 1) {
      const far = FIRST + i * APART
      const pulse = 0.6 + 0.4 * Math.sin(time * 0.5 - i)
      paint
        .moveTo(...at(far - 13, -18))
        .lineTo(...at(far, 0))
        .lineTo(...at(far - 13, 18))
        .stroke({
          color: DANGER,
          width: 8,
          alpha: pulse,
          cap: "round",
          join: "round",
        })
    }
  },
})
