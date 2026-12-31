import { HEARS } from "@/src/sim/foes/hushpuppet"
import { placeOf } from "../between"
import { INK } from "../look"
import type { Ground } from "./ground"

const DASHES = 40
const APPEARS = 10

/** How far it listens, for as long as nobody may make a noise. */
export const hushpuppet = (): Ground => ({
  draw(foe, { paint, time, alpha }) {
    if (foe.mood !== "strike") return
    const { x, y } = placeOf(foe, alpha)
    const come = Math.min(1, (foe.moodSteps + alpha) / APPEARS)
    const reach = HEARS * (1 - (1 - come) ** 3)
    // It has just heard something.
    const isCross = foe.aimX > 12
    const turn = time * 0.0025
    for (let i = 0; i < DASHES; i += 1) {
      const from = turn + (i / DASHES) * Math.PI * 2
      const to = from + 0.075
      const [a, b] = [from, to].map((way) => ({
        x: x + Math.cos(way) * reach,
        y: y + Math.sin(way) * reach,
      }))
      paint
        .moveTo(a.x, a.y)
        .lineTo(b.x, b.y)
        .stroke({ color: INK, width: 13, cap: "round", alpha: come })
        .moveTo(a.x, a.y)
        .lineTo(b.x, b.y)
        .stroke({
          color: isCross ? "#ff3a1e" : i % 2 ? "#fff0cc" : "#a9b4ff",
          width: 6.5,
          cap: "round",
          alpha: come,
        })
    }
  },
})
