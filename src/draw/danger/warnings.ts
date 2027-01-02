import { Graphics } from "pixi.js"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { SHOT_COLORS } from "../effects/shotColors"
import { EDGE, EMBER, RING } from "./hot"

/*
 * Where a thrown thing comes down, for as long as it flies: it is glass and it is hot, so it
 * throws its colored light on the floor there, and its shadow in the middle of that. The
 * nearer it is, the larger the shadow, and the narrower and brighter the light around it.
 * Whoever runs sees what comes from behind in front of their feet.
 */

/** It isn't followed for longer than this. */
const FAR_OFF = 150
/** The light is so much wider than what falls, and closes in on it in these steps. */
const WIDEST = 2.3
const CLOSES = 45
/** So many at once would cover the floor: then their light is narrower. */
const MANY = 3
const WIDEST_OF_MANY = 1.5
const FLAT = 0.2
/** The light is softer further out: how large each layer of it is, and how strong. */
const LAYERS = [
  [1, 0.3],
  [0.8, 0.45],
  [0.6, 0.7],
] as const

/** Where something thrown in an arc comes down on the floor, and in how many steps. */
export const landingOf = (
  shot: Shot,
  grid: Grid,
): { x: number; y: number; steps: number } | null => {
  if (shot.gravity <= 0 || shot.bounces || shot.isDown) return null
  let { x, vx, vy } = shot
  const floor = shot.endsAt ?? shot.landsAt
  /** Some hang there first. */
  const waits = Math.max(0, (shot.waits ?? 0) - (shot.age ?? 0))
  let middle = shot.y - shot.height / 2
  for (let steps = 1; steps < FAR_OFF; steps += 1) {
    const before = middle
    vx += shot.drift ?? 0
    vy += shot.gravity
    x += vx
    middle += vy
    // Something may be held over the floor.
    if (floor !== undefined && vy > 0 && middle + shot.height / 2 >= floor)
      return { x, y: floor, steps: steps + waits }
    if (!isStoneAt(grid, x, middle)) continue
    if (vy <= 0 || isStoneAt(grid, x, before)) return null
    return { x, y: Math.floor(middle / CELL) * CELL, steps: steps + waits }
  }
  return null
}

export const createWarnings = () => {
  const lit = new Graphics()

  const drawLanding = (
    { width, look }: Shot,
    { x, y, steps }: NonNullable<ReturnType<typeof landingOf>>,
    isOneOfMany: boolean,
  ) => {
    const near = 1 - Math.min(1, steps / CLOSES)
    const widest = isOneOfMany ? WIDEST_OF_MANY : WIDEST
    const wide = width * (widest + (1.05 - widest) * near)
    const [color] = SHOT_COLORS[look]
    for (const [size, much] of LAYERS)
      lit
        .ellipse(x, y, wide * size, wide * size * FLAT)
        .fill({ color, alpha: much * (0.75 + 0.25 * near) })
    // As hot at its edge as what comes down there, and dark where that will stand.
    const dark = width * (0.45 + 0.4 * near)
    const edge = 5 + 3 * near
    lit
      .ellipse(x, y, dark + edge * 1.8, dark * FLAT + edge * 1.8)
      .fill({ color: EMBER, alpha: 0.75 + 0.25 * near })
      .ellipse(x, y, dark + edge, dark * FLAT + edge)
      .fill({ color: EDGE, alpha: 0.85 + 0.15 * near })
      .ellipse(x, y, dark, dark * FLAT)
      .fill(RING)
  }

  return {
    view: lit,
    draw(dangers: readonly Shot[], { rooms, at }: Run) {
      const { grid } = rooms[at]
      lit.clear()
      const falling = dangers.flatMap((shot) => {
        const end = landingOf(shot, grid)
        return end ? [{ shot, end }] : []
      })
      for (const { shot, end } of falling)
        drawLanding(shot, end, falling.length >= MANY)
    },
  }
}
