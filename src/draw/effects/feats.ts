import type { FoeName } from "@/src/sim/foes"
import { GOLD, WHITE } from "./look"
import type { Shows, Tools } from "./show"

/** Dough, flour and bills. */
const PAPER = ["#fff0c8", "#ffe6b0", "#ffffff"]
const TAPE = ["#f6cc4a", "#fffbc8", "#f08ab8"]
const FLUFF = ["#ffffff", "#fff4d8", "#e8b8ff"]
/** What heals. */
const LIFE = ["#8af06a", "#e8ffb0"]

type At = Readonly<{ x: number; y: number }>
type Feats = Readonly<Record<string, (at: At, tools: Tools) => void>>

/** What every champion does in the same way. */
const COMMON: Feats = {
  /** It has been hit often enough. */
  braces(at, { say, ring }) {
    ring(at, 110, [...GOLD, WHITE], 14)
    const over = { x: at.x, y: at.y - 60 }
    say("Enough!", over, { color: "#ffcf4a", size: 0.8 })
  },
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
  crumbailiff: {
    taken(at, { say, ring, glow, burst }) {
      ring(at, 120, LIFE, 14)
      glow(at, 150, LIFE[0], 16)
      burst(at, {
        count: 14,
        colors: PAPER,
        vy: -5,
        speed: 9,
        size: 22,
        life: 40,
      })
      const over = { x: at.x, y: at.y - 40 }
      say("with interest!", over, { color: "#ffcf4a", size: 0.7 })
    },
    refused(at, { say, burst }) {
      burst(at, {
        count: 10,
        colors: PAPER,
        vy: -6,
        speed: 7,
        size: 18,
        life: 30,
      })
      const over = { x: at.x, y: at.y - 110 }
      say("deal's off!", over, { color: "#d8ccff", size: 0.9 })
    },
    fumbles(at, { say }) {
      say("not now!", at, { color: "#ffe27a", size: 0.8 })
    },
    flat(at, { ring, burst, shakeBy }) {
      ring(at, 130, PAPER, 14)
      burst(at, {
        count: 16,
        colors: PAPER,
        vy: -7,
        speed: 11,
        size: 26,
        life: 34,
      })
      shakeBy(12)
    },
  },
  dandelord: {
    sheds(at, { burst, ring }) {
      ring(at, 90, FLUFF, 10)
      burst(at, {
        count: 14,
        colors: FLUFF,
        vy: -4,
        speed: 8,
        size: 20,
        life: 46,
      })
    },
    bald(at, { say, burst, ring }) {
      ring(at, 130, FLUFF, 14)
      burst(at, {
        count: 26,
        colors: FLUFF,
        vy: -5,
        speed: 12,
        size: 24,
        life: 56,
      })
      const over = { x: at.x, y: at.y - 90 }
      say("my hair!", over, { color: FLUFF[1], size: 0.9 })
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
  tapewyrm: {
    snaps(at, { ring, shakeBy, burst }) {
      ring(at, 150, TAPE, 16)
      burst(at, {
        count: 12,
        colors: TAPE,
        vy: -4,
        speed: 13,
        size: 24,
        life: 30,
      })
      shakeBy(14)
    },
    cut(at, { say, burst, ring }) {
      ring(at, 80, TAPE, 10)
      burst(at, {
        count: 10,
        colors: TAPE,
        vy: -4,
        speed: 12,
        size: 22,
        life: 28,
      })
      const over = { x: at.x, y: at.y - 70 }
      say("snip!", over, { color: TAPE[0], size: 0.9 })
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
