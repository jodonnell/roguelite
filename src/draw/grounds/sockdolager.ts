import type { Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { windOf } from "@/src/sim/foes/sockdolager"
import { type Grid, isStoneAt } from "@/src/sim/grid"
import { INK } from "../look"
import type { Ground } from "./ground"

const AIR = ["#e8f8ff", "#bfe4ff", "#fff3d8"]
/** Slivers of it are seen as far as this around who blows. */
const WIDE = 1500
const HIGH = 620
const SLIVERS = 44
const SPEED = 23
/** It takes its breath from so far away. */
const BREATHES_FROM = 300
const BREATHS = 9
const PUFFS = 8

/** The same for the same number, from 0 to 1. */
const chanceOf = (i: number) => {
  const value = Math.sin(i * 91.7 + 13.1) * 24634.6
  return value - Math.floor(value)
}

/** A long splinter of pale glass, that is thickest near its front. */
const drawSliver = (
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

const drawGale = (g: Graphics, foe: Foe, grid: Grid, time: number) => {
  const wind = windOf(foe)
  const way = Math.sign(wind)
  const force = Math.min(1, Math.abs(wind))
  for (let i = 0; i < SLIVERS; i += 1) {
    const speed = SPEED * (0.8 + chanceOf(i) * 0.6)
    const span = WIDE * 2
    const gone = (chanceOf(i + 50) * span + time * speed) % span
    const x = foe.homeX + way * (gone - WIDE)
    const wave = Math.sin(gone / 170 + i) * 16
    const y = foe.homeY + (chanceOf(i + 100) * 2 - 1) * HIGH + wave
    if (y < 0 || y > grid.length * 60 || isStoneAt(grid, x, y)) continue
    const long = (90 + chanceOf(i + 150) * 130) * force
    const bent = Math.cos(gone / 170 + i) * long * 0.09
    drawSliver(g, { x, y }, [way * long, bent], {
      thick: 3.5 + chanceOf(i + 200) * 4,
      alpha: force * (0.45 + chanceOf(i + 250) * 0.35),
      color: AIR[i % AIR.length],
    })
  }
}

/** All the air around it goes into its mouth, faster and faster. */
const drawBreath = (g: Graphics, foe: Foe, time: number) => {
  const { x, y, facing, height, width, moodSteps } = foe
  const mouth = { x: x + (facing * width) / 2, y: y - height / 2 }
  const part = Math.min(1, moodSteps / 18)
  for (let i = 0; i < BREATHS; i += 1) {
    const turn = (chanceOf(i) - 0.5) * 2.1
    const gone = (chanceOf(i + 20) + time / 24) % 1
    const far = BREATHES_FROM * (1 - gone * gone)
    if (far < 26) continue
    const way = [Math.cos(turn) * facing, Math.sin(turn)] as const
    const long = 24 + 60 * gone
    drawSliver(
      g,
      { x: mouth.x + way[0] * far, y: mouth.y + way[1] * far },
      [-way[0] * long, -way[1] * long],
      {
        thick: 3,
        alpha: part * Math.min(1, gone * 3) * 0.8,
        color: AIR[i % AIR.length],
      },
    )
  }
}

/** What was in it leaves by its mouth, wherever that points just now. */
const drawPuff = (g: Graphics, foe: Foe, time: number) => {
  const { x, y, facing, height, vx, vy } = foe
  const speed = Math.hypot(vx, vy)
  if (speed < 1) return
  const back = Math.atan2(-vy, -vx)
  for (let i = 0; i < PUFFS; i += 1) {
    const gone = (chanceOf(i + 20) + time / 11) % 1
    const turn = back + (chanceOf(i) - 0.5) * 0.7 * facing
    const way = [Math.cos(turn), Math.sin(turn)] as const
    const far = 40 + gone * speed * 11
    const long = 30 + speed * 3
    drawSliver(
      g,
      { x: x + way[0] * far, y: y - height / 2 + way[1] * far },
      [way[0] * long, way[1] * long],
      {
        thick: 7 * (1 - gone) + 2,
        alpha: 1 - gone,
        color: AIR[i % AIR.length],
      },
    )
  }
}

/** The air that a Sockdolager moves. */
export const sockdolager = (): Ground => ({
  draw(foe, { paint, grid, time, alpha }) {
    if (foe.mood === "windup") drawBreath(paint, foe, time + alpha)
    else if (windOf(foe) !== 0) {
      drawGale(paint, foe, grid, time + alpha)
      if (foe.mood === "rest") drawPuff(paint, foe, time + alpha)
    }
  },
})
