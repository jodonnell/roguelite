import { FLIGHT_STEPS, slipsmith as rules } from "@/src/sim/foes/slipsmith"
import { mix, placeOf } from "../between"
import { STRIKING } from "../foes/figure"
import { INK } from "../look"
import type { Ground } from "./ground"
import { SHEEN } from "./oil"

/** The oil that it throws to a friend, or squirts at the hero. */
export const slipsmith = (): Ground => ({
  draw(foe, { paint, time, alpha }) {
    if (foe.mood !== "strike") return
    const { x, y } = placeOf(foe, alpha)
    const part = (foe.moodSteps - 1 + alpha) / FLIGHT_STEPS
    if (foe.attack === "oil") {
      const from = { x: x + foe.facing * 50, y: y - 74 }
      SHEEN.forEach((color, i) => {
        const at = Math.max(0, Math.min(1, part * 1.3 - i * 0.09))
        if (at === 0) return
        const down = mix(from.y, foe.aimY, at) - Math.sin(at * Math.PI) * 90
        paint
          .circle(mix(from.x, foe.aimX, at), down, 13 - i * 2)
          .fill(color)
          .stroke({ color: INK, width: 4 })
      })
      return
    }
    const [stream] = rules.parts?.(foe) ?? []
    if (!stream) return
    const { left, right, top, bottom } = stream.box
    const [near, tip] = foe.facing > 0 ? [left, right] : [right, left]
    const middle = (top + bottom) / 2
    const start = near + foe.facing * 44
    if ((tip - start) * foe.facing <= 0) return
    const wave = Math.sin(time * 0.9) * 3
    const waist = mix(start, tip, 0.6)
    const back = tip - foe.facing * 14
    // prettier-ignore
    const shape = [
      start, middle - 6, waist, top + 5 + wave, back, top, tip, middle,
      back, bottom, waist, bottom - 5, start, middle + 6,
    ]
    paint
      .poly(shape)
      .stroke({ color: STRIKING, width: 16, alpha: 0.4, join: "round" })
    paint
      .poly(shape)
      .fill(SHEEN[3])
      .stroke({ color: INK, width: 4.5, join: "round" })
    const end = tip - foe.facing * 22
    // prettier-ignore
    const shine = [start, middle - 2, end, middle - 7, end, middle, start, middle + 2]
    paint.poly(shine).fill("#ffffff")
  },
})
