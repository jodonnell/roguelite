import type { FoeName } from "@/src/sim/foes"
import { GOLD, SHOT_COLORS, WHITE } from "./look"
import type { Shows, Tools } from "./show"

const CHICK = SHOT_COLORS.chick

type At = Readonly<{ x: number; y: number }>

/** What foes do beside their moods, by the word that they have for it. */
const antics: Readonly<
  Partial<Record<FoeName, Record<string, (at: At, tools: Tools) => void>>>
> = {
  battledore: {
    swats(at, { crack, glow }) {
      glow(at, 90, "#ffb04a", 10)
      crack(at, { way: 0, reach: 60, colors: GOLD, count: 5 })
    },
    returned(at, { ring, burst, glow, say, shakeBy }) {
      ring(at, 90, ["#d9ff7a", WHITE], 12)
      glow(at, 130, "#d9ff7a", 12)
      burst(at, { count: 6, colors: CHICK, speed: 8, size: 18, life: 26 })
      say("peep!", { x: at.x, y: at.y - 56 }, { color: "#ffe04a", size: 0.7 })
      shakeBy(8)
    },
  },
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
