import type { FindName } from "@/src/sim/finds"
import { PARCEL_REACH } from "@/src/sim/finds/tickingParcel"
import { findLooks } from "../finds/index"
import type { Shows, Tools } from "./show"

type Told = Parameters<Shows["find"]>[0]

/** The finds whose price is seen: they show themselves in a way of their own. */
export const bargains: Partial<
  Record<FindName, (event: Told, tools: Tools) => void>
> = {
  shopkeepersThumb({ x, y, value = 0 }, { numbers, burst }) {
    const { colors } = findLooks.shopkeepersThumb
    numbers.gold(value, { x, y: y - 130 })
    burst({ x, y }, { count: 5, colors, speed: 7, size: 20, inFront: 2 })
  },
  unclesSavings({ x, y, reach }, { burst, glow, shakeBy }) {
    const { colors } = findLooks.unclesSavings
    if (reach < 2) return
    glow({ x, y }, reach * 2.4, colors[0])
    burst(
      { x, y },
      { count: 9, colors, vy: -5, speed: 7, size: 24, inFront: 3 },
    )
    shakeBy(reach / 9)
  },
  leakyBottle({ x, y, reach, value = 0 }, { numbers, glow, burst }) {
    const { colors } = findLooks.leakyBottle
    if (reach === 0) return
    numbers.heal(value, { x, y: y - 110 })
    glow({ x, y }, 90, colors[2])
    burst({ x, y }, { count: 3, colors, vy: -4, speed: 3, size: 18 })
  },
  tickingParcel({ x, y, reach }, { burst, glow, shakeBy }) {
    // It ticks, and that is seen on the parcel itself.
    if (reach < PARCEL_REACH) return
    const { colors } = findLooks.tickingParcel
    glow({ x, y }, 260, colors[0])
    burst(
      { x, y },
      { count: 14, colors, vy: -7, speed: 11, size: 28, inFront: 4 },
    )
    shakeBy(7)
  },
}
