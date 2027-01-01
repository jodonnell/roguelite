import { findLooks } from "../finds/index"
import { bargains } from "./bargains"
import type { Shows } from "./show"

const PRESENT = ["#c89aff", "#ffd95e", "#fff0b0"]

/** What reaches less far than this isn't worth a picture of the find. */
const POPS_FROM = 40

/** So long the cards are still seen when one was taken. */
const CARDS_GO = 18

/** Rings wider than this are followed by others. */
const WIDE_RING = 500

/** Finds that do something, and those that are found. */
export const finds = {
  find(event, tools) {
    const own = bargains[event.find]
    if (own) {
      own(event, tools)
      return
    }
    const { burst, ring, glow, pops, numbers } = tools
    const { colors } = findLooks[event.find]
    const { reach, value = 0 } = event
    // It is only heard.
    if (reach === 0) return
    if (value > 0) numbers.heal(value, { x: event.x, y: event.y - 110 })
    ring(event, reach, colors)
    if (reach > WIDE_RING) {
      for (const part of [0.35, 0.68]) ring(event, reach * part, colors)
    }
    glow(event, reach * 1.2, colors[0])
    burst(event, {
      count: Math.min(12, 3 + Math.round(reach / 40)),
      colors,
      speed: 4 + reach / 50,
      size: 22,
      inFront: 2,
    })
    if (reach >= POPS_FROM) pops.add(event, event.find)
  },
  bundle(event, { burst, glow }) {
    glow(event, 150, PRESENT[0])
    burst(event, { count: 12, colors: PRESENT, vy: -7, speed: 8, size: 24 })
  },
  gained(event, { burst, ring, glow, after }) {
    const { x, y } = event
    const { colors } = findLooks[event.find]
    const over = { x, y: y - 212 }
    // Until then the page with the cards is still in front of it.
    after(CARDS_GO, () => {
      for (const reach of [100, 190]) ring(over, reach, colors, 22)
      glow(over, 240, colors[0], 22)
      burst(over, { count: 14, colors, speed: 9, size: 24, gravity: 0.1 })
    })
  },
} satisfies Partial<Shows>
