import type { FoeName } from "@/src/sim/foes"
import { GOLD, WHITE } from "./look"
import type { Shows, Tools } from "./show"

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
}

/** What champions do beside their moods. */
export const feats = {
  feat({ x, y, kind, what }, tools) {
    const show = FEATS[kind]?.[what] ?? COMMON[what]
    show?.({ x, y }, tools)
  },
} satisfies Partial<Shows>
