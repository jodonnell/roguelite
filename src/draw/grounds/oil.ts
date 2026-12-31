import type { Foe } from "@/src/sim/foes/foe"
import { placeOf } from "../between"
import { INK } from "../look"
import type { Scene } from "./ground"

/** Oil has every color but red. */
export const SHEEN = ["#5ae0ff", "#c08aff", "#8affc0", "#ffb0f0"]

/** Oil runs down from who has it, in all colors, and drips. */
export const drawOil = (foe: Foe, { paint, time, alpha }: Scene) => {
  const { x, y } = placeOf(foe, alpha)
  const { width, height, oilSteps } = foe
  // It gets less before it is gone, and flickers, so that the slip is seen coming.
  const left = Math.min(1, oilSteps / 90)
  if (oilSteps < 60 && oilSteps % 12 < 4) return
  for (let i = 0; i < 4; i += 1) {
    const fallen = ((time + i * 17) % 46) / 46
    const aside = [-0.42, 0.36, -0.12, 0.14][i] * width
    const size = (8 - i * 0.8) * left * (1 - fallen * 0.4)
    paint
      .circle(x + aside, y - height * (1 - fallen) * 0.95, size)
      .fill(SHEEN[i])
      .stroke({ color: INK, width: 2.5 })
  }
  if (!foe.isGrounded) return
  SHEEN.slice(0, 3).forEach((color, i) => {
    const wide = width * (0.62 - i * 0.17) * left
    paint.ellipse(x, y - 1, wide, 6 - i * 1.6).fill({ color, alpha: 0.85 })
  })
}
