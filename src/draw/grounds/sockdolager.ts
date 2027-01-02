import type { Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { smoothFrom } from "../between"
import { SOCK_FULL, SOCK_STARTS, windOf } from "@/src/sim/foes/sockdolager"
import { whirl } from "../foes/sockdolagerStirs"
import { AIR, chanceOf, drawGale, drawSliver } from "./gale"
import type { Ground } from "./ground"

/** It takes its breath from so far away. */
const BREATHES_FROM = 300
const BREATHS = 9
const PUFFS = 8

/** All the air around it goes into its mouth, faster and faster. */
const drawBreath = (g: Graphics, foe: Foe, time: number) => {
  const { x, y, facing, height, width, moodSteps } = foe
  // It has reared up, and holds its mouth into the sky.
  const mouth = { x: x + facing * width * 0.33, y: y - height * 1.15 }
  const part =
    smoothFrom(SOCK_STARTS, SOCK_STARTS + 8, moodSteps) *
    (1 - smoothFrom(SOCK_FULL - 8, SOCK_FULL, moodSteps))
  if (part === 0) return
  for (let i = 0; i < BREATHS; i += 1) {
    const turn = (chanceOf(i) - 0.5) * 2.1 - 0.6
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

const JETS = 16
/** So far all that it has is seen to come out of its mouth. */
const JET = 460

/** A stream of air, which is as wide as its mouth and gets wider from there. */
const drawJet = (g: Graphics, foe: Foe, time: number) => {
  const { x, y, facing, height, width, moodSteps } = foe
  const from = { x: x + (facing * width) / 2, y: y - height * 0.55 }
  const force = Math.abs(windOf(foe))
  const bang = Math.max(0, 1 - moodSteps / 16)
  for (let i = 0; i < JETS; i += 1) {
    const gone = (chanceOf(i + 20) + time / 15) % 1
    const aside = chanceOf(i + 60) * 2 - 1
    const far = gone * JET * Math.min(1, moodSteps / 10)
    const wave = Math.sin(gone * 9 + i) * 6
    const long = 90 + chanceOf(i + 40) * 90
    drawSliver(
      g,
      {
        x: from.x + facing * (far + long / 2),
        y: from.y + aside * (44 + gone * 60) + wave,
      },
      [facing * long, aside * long * 0.13],
      {
        thick: 5 + bang * 5,
        alpha:
          force * (1 - gone) * Math.min(1, gone * 8) * (0.62 + bang * 0.38),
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
  const ahead = whirl(foe.moodSteps)
  const back = facing > 0 ? ahead : Math.PI - ahead
  for (let i = 0; i < PUFFS; i += 1) {
    const gone = (chanceOf(i + 20) + time / 11) % 1
    const turn = back + (chanceOf(i) - 0.5) * 0.7 * facing
    const way = [Math.cos(turn), Math.sin(turn)] as const
    const far = 150 + gone * speed * 11
    const long = 30 + speed * 3
    drawSliver(
      g,
      { x: x + way[0] * far, y: y - height * 0.65 + way[1] * far },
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
      const { homeX: x, homeY: y } = foe
      drawGale(paint, { x, y, wind: windOf(foe) }, grid, time + alpha)
      if (foe.mood === "strike") drawJet(paint, foe, time + alpha)
      if (foe.mood === "rest") drawPuff(paint, foe, time + alpha)
    }
  },
})
