import type { Graphics } from "pixi.js"
import { type Grid, isStoneAt } from "@/src/sim/grid"
import { INK } from "../look"

export const AIR = ["#e8f8ff", "#bfe4ff", "#fff3d8"]
/** Slivers of it are seen as far as this around who blows. */
const WIDE = 1500
const HIGH = 620
const SLIVERS = 28
const SPEED = 23
/** The same for the same number, from 0 to 1. */
export const chanceOf = (i: number) => {
  const value = Math.sin(i * 91.7 + 13.1) * 24634.6
  return value - Math.floor(value)
}

/** A long splinter of pale glass, that is thickest near its front. */
export const drawSliver = (
  g: Graphics,
  { x, y }: Readonly<{ x: number; y: number }>,
  [ahead, down]: readonly [number, number],
  { thick, alpha, color }: { thick: number; alpha: number; color: string },
) => {
  const long = Math.hypot(ahead, down) || 1
  const [aside, up] = [(-down / long) * thick, (ahead / long) * thick]
  g.poly([
    x + ahead / 2,
    y + down / 2,
    x + ahead / 5 + aside,
    y + down / 5 + up,
    x - ahead / 2,
    y - down / 2,
    x + ahead / 5 - aside,
    y + down / 5 - up,
  ])
    .fill({ color, alpha })
    .stroke({ color: INK, width: 2.5, alpha: alpha * 0.8, join: "round" })
}

/** A wind through all that is seen around a place: to the right above 0. */
export const drawGale = (
  g: Graphics,
  {
    x: fromX,
    y: fromY,
    wind,
  }: Readonly<{ x: number; y: number; wind: number }>,
  grid: Grid,
  time: number,
) => {
  const way = Math.sign(wind)
  const force = Math.min(1, Math.abs(wind))
  for (let i = 0; i < SLIVERS; i += 1) {
    const speed = SPEED * (0.8 + chanceOf(i) * 0.6)
    const span = WIDE * 2
    const gone = (chanceOf(i + 50) * span + time * speed) % span
    const x = fromX + way * (gone - WIDE)
    const wave = Math.sin(gone / 170 + i) * 16
    const y = fromY + (chanceOf(i + 100) * 2 - 1) * HIGH + wave
    if (y < 0 || y > grid.length * 60 || isStoneAt(grid, x, y)) continue
    const long = (90 + chanceOf(i + 150) * 130) * force
    const bent = Math.cos(gone / 170 + i) * long * 0.09
    drawSliver(g, { x, y }, [way * long, bent], {
      thick: 2.5 + chanceOf(i + 200) * 3,
      // Air hurts nobody, so it is no brighter than the wall behind it needs.
      alpha: force * (0.16 + chanceOf(i + 250) * 0.16),
      color: AIR[i % AIR.length],
    })
  }
}
