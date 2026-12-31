import type { FoeName } from "@/src/sim/foes"
import { GOLD } from "./look"
import type { Shows, Tools } from "./show"

type At = Readonly<{ x: number; y: number }>

/** What foes do beside their moods, by the word that they have for it. */
const antics: Readonly<
  Partial<Record<FoeName, Record<string, (at: At, tools: Tools) => void>>>
> = {
  lonesole: {
    treads(at, { ring, dust, burst, shakeBy }) {
      ring(at, 120, GOLD, 16)
      dust(at, { count: 12, speed: 11, size: 32, vy: -1 })
      burst(at, { count: 7, colors: GOLD, vy: -7, speed: 7, size: 20 })
      shakeBy(13)
    },
  },
}

export const anticShows = {
  antic({ foe, what, x, y }, tools) {
    antics[foe]?.[what]?.({ x, y }, tools)
  },
} satisfies Partial<Shows>
