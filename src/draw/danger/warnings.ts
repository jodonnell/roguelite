import { Container, Graphics } from "pixi.js"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { CORE, EDGE, RING } from "./hot"

/*
 * What is about to hurt, on the floor where it will: a ring where a thrown thing comes
 * down, for as long as it flies. Whoever runs sees what comes from behind in front of their feet.
 */

/** It isn't followed for longer than this. */
const FAR_OFF = 150
/** A ring is so much wider than what falls, and closes in on it in these steps. */
const WIDEST = 2.6
const CLOSES = 45
/**
 * So many at once would cover the floor, and what runs along it. Then each ring is small
 * and thin, and only the near end of its time is bright.
 */
const MANY = 3
const WIDEST_OF_MANY = 1.5
const THIN = 0.7
const FLAT = 0.3

/** Where something thrown in an arc comes down on the floor, and in how many steps. */
export const landingOf = (
  shot: Shot,
  grid: Grid,
): { x: number; y: number; steps: number } | null => {
  if (shot.gravity <= 0 || shot.bounces || shot.isDown) return null
  let { x, vx, vy } = shot
  let middle = shot.y - shot.height / 2
  for (let steps = 1; steps < FAR_OFF; steps += 1) {
    const before = middle
    vx += shot.drift ?? 0
    vy += shot.gravity
    x += vx
    middle += vy
    if (!isStoneAt(grid, x, middle)) continue
    if (vy <= 0 || isStoneAt(grid, x, before)) return null
    return { x, y: Math.floor(middle / CELL) * CELL, steps }
  }
  return null
}

export const createWarnings = () => {
  const rings = new Graphics()
  const view = new Container({ children: [rings] })

  const drawRing = (
    { width }: Shot,
    end: NonNullable<ReturnType<typeof landingOf>>,
    isOneOfMany: boolean,
  ) => {
    const left = Math.min(1, end.steps / CLOSES)
    const widest = isOneOfMany ? WIDEST_OF_MANY : WIDEST
    const wide = width * (1 + (widest - 1) * left)
    const thick = isOneOfMany ? THIN : 1
    const fades = isOneOfMany ? 0.7 : 0.35
    for (const [color, line] of [
      [EDGE, 20],
      [RING, 13],
      [CORE, 6],
    ] as const)
      rings
        .ellipse(end.x, end.y - 2, wide, wide * FLAT)
        .fill({ color: EDGE, alpha: 0.1 })
        .stroke({ color, width: line * thick, alpha: 1 - left * fades })
  }

  return {
    view,
    draw(dangers: readonly Shot[], { rooms, at }: Run) {
      const { grid } = rooms[at]
      rings.clear()
      const falling = dangers.flatMap((shot) => {
        const end = landingOf(shot, grid)
        return end ? [{ shot, end }] : []
      })
      for (const { shot, end } of falling) {
        drawRing(shot, end, falling.length >= MANY)
      }
    },
  }
}
