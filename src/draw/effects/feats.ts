import type { FoeName } from "@/src/sim/foes"
import { GOLD, WHITE } from "./look"
import type { Shows, Tools } from "./show"

/** What heals. */
const LIFE = ["#8af06a", "#e8ffb0"]

type At = Readonly<{ x: number; y: number }>
type Feats = Readonly<Record<string, (at: At, tools: Tools) => void>>

/** What every champion does in the same way. */
const COMMON: Feats = {
  dazed(at, { ring, glow, burst, shakeBy }) {
    ring(at, 150, [...GOLD, WHITE], 18)
    glow(at, 170, GOLD[0], 14)
    burst(at, { count: 10, colors: GOLD, vy: -7, speed: 9, size: 22, life: 34 })
    shakeBy(16)
  },
}

/** What only one of them does, by the word that it has for it. */
const FEATS: Partial<Record<FoeName, Feats>> = {
  lonesole: {
    trips(at, { say, ring, glow, shakeBy }) {
      ring(at, 130, GOLD, 14)
      glow(at, 150, GOLD[0], 12)
      const over = { x: at.x, y: at.y - 190 }
      say("whoops!", over, { color: "#ecb4ff", size: 0.9 })
      shakeBy(14)
    },
  },
  slipsmith: {
    takes(at, { say, ring, glow, burst }) {
      ring(at, 110, LIFE, 14)
      glow(at, 140, LIFE[0], 14)
      burst(at, {
        count: 12,
        colors: LIFE,
        vy: -5,
        speed: 9,
        size: 22,
        life: 30,
      })
      const over = { x: at.x, y: at.y - 90 }
      say("mine!", over, { color: LIFE[0], size: 0.9 })
    },
    drinks(at, { say, glow, burst }) {
      glow(at, 90, LIFE[0], 12)
      burst(at, {
        count: 5,
        colors: LIFE,
        vy: -6,
        speed: 5,
        size: 16,
        life: 26,
      })
      const over = { x: at.x, y: at.y - 80 }
      say("slurp", over, { color: LIFE[1], size: 0.7 })
    },
  },
}

/** What champions do beside their moods. */
export const feats = {
  feat({ x, y, kind, what }, tools) {
    const show = FEATS[kind]?.[what] ?? COMMON[what]
    show?.({ x, y }, tools)
  },
} satisfies Partial<Shows>
