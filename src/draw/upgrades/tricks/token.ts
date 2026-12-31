import type { Graphics } from "pixi.js"
import { INK, type Spots } from "@/src/draw/look"

type At = Readonly<{ x: number; y: number; now: number; spots: Spots }>

/** Something that is saved for is seen from here on. */
const SEEN_FROM = 0.4
const HIGH = 34

const SHAPES = {
  knife: [
    -5, -17, 5, -17, 6, -3, 10, 2, 10, 12, 5, 17, -5, 17, -10, 12, -10, 2, -6,
    -3,
  ],
  hand: [
    -9, 17, -13, 2, -17, -3, -14, -7, -8, -2, -9, -15, -4, -16, -2, -5, 0, -18,
    5, -18, 5, -5, 9, -15, 13, -13, 11, 4, 9, 17,
  ],
}
const COLORS = { knife: "#dcecfa", hand: "#f09ae0" }
/** They hang side by side behind the hero. */
const ASIDE = { knife: 0, hand: 34 }

/**
 * A little sign of a great thing, behind the shoulder of the hero. It fills up as
 * what it needs comes together, and trembles when little is missing.
 */
export const drawToken = (
  on: Graphics,
  what: keyof typeof SHAPES,
  ready: number,
  { x, y, now, spots }: At,
) => {
  if (ready < SEEN_FROM) return
  const { back } = spots
  const way = back.x < x ? -1 : 1
  const shaking = ready > 0.8 ? Math.sin(now * 0.9) * 2 : 0
  const at = {
    x: x + way * (50 + ASIDE[what]) + shaking,
    y: y - 104 + Math.sin(now * 0.07 + ASIDE[what]) * 4,
  }
  const points = SHAPES[what].map((n, i) => n + (i % 2 ? at.y : at.x))
  const shown = Math.min(1, (ready - SEEN_FROM) * 6)
  on.poly(points)
    .fill({ color: "#2a2558", alpha: 0.9 * shown })
    .stroke({ color: INK, width: 7, join: "round", alpha: shown })
  // It fills from below.
  const full = HIGH / 2 - HIGH * ready
  const filled: number[] = []
  for (let i = 0; i < points.length; i += 2) {
    filled.push(points[i], Math.max(points[i + 1], at.y + full))
  }
  on.poly(filled).fill({ color: COLORS[what], alpha: shown })
}
