import { Container } from "pixi.js"
import { FIRST_RINGER } from "@/src/sim/firstCastle"
import type { HeroName } from "@/src/sim/heroes"
import { OPENING } from "@/src/session/opening"
import { clamp01, mix, smooth } from "../between"
import { drawHero } from "../hero"
import { GATE, nightTint } from "./castle"

/** How the five of the guild are thrown out, and whom they send back in. */

type At = Readonly<{
  x: number
  y: number
  turn: number
  size: number
  /** 1 looks to the right. */
  way: number
  squash: number
}>

/** Those who are there from the start. The others only join them later. */
const RINGERS = [
  FIRST_RINGER.hero,
  "foxglove",
  "miller",
  "magpie",
  "grandmother",
] as const satisfies readonly HeroName[]

/** As on the title. The first of them is the one that will go. */
const STAND = [
  [1190, 948],
  [742, 942],
  [1352, 934],
  [584, 930],
  [1500, 922],
] as const
/** The heap that they land in, from the bottom to the top. */
const HEAP = [
  [470, 860, 2.7],
  [380, 962, 1.45],
  [590, 960, -1.6],
  [430, 912, -1.35],
  [540, 905, 1.7],
] as const
/** In a row, with their eyes on the first. */
const ROW = [
  [700, 948],
  [590, 950],
  [480, 948],
  [370, 950],
  [260, 946],
] as const
/** So far they push it, in so many shoves. */
const PUSHED = 190
const SHOVES = 3
const MIDDLE = 62
const FLY_STEPS = 52

const standing = (steps: number, i: number): At => {
  const [x, y] = STAND[i]
  // One after the other hops for joy. When it tolls, they all jump with fright.
  const turn = (steps / 34 - i * 0.7) % 5
  const joy = turn > 0 && turn < 1 ? Math.sin(turn * Math.PI) : 0
  const toll = OPENING.tolls.findLast((one) => one <= steps) ?? -Infinity
  const fright = Math.sin(clamp01((steps - toll - i * 2) / 22) * Math.PI)
  const isGay = steps < OPENING.tolls[0] - 20
  const up = isGay ? joy * 44 : fright * 60
  const way = x < GATE.x ? 1 : -1
  const tremble = isGay ? 0 : Math.sin(steps * 1.3 + i) * 0.025
  return { x, y: y - up, turn: tremble, size: 1, way, squash: up ? -0.05 : 0 }
}

const thrown = (steps: number, i: number): At => {
  const part = clamp01((steps - OPENING.thrown - i * 5) / FLY_STEPS)
  const [x, y] = STAND[i]
  const [toX, toY, turn] = HEAP[i]
  const way = x < GATE.x ? 1 : -1
  const land = clamp01(1 - (steps - OPENING.thrown - i * 5 - FLY_STEPS) / 14)
  return {
    x: mix(x, toX, part),
    y: mix(y, toY, part) - Math.sin(part * Math.PI) * (330 + i * 26),
    turn: mix(0, turn - Math.PI * 2, part),
    size: 1,
    way,
    squash: part >= 1 ? land * 0.24 : 0,
  }
}

const rising = (steps: number, i: number): At => {
  const part = smooth((steps - OPENING.rises - (4 - i) * 5) / 26)
  const [x, y, turn] = HEAP[i]
  const [toX, toY] = ROW[i]
  // Then those behind look at the first, and it looks behind itself.
  const isLooking = i === 0 && steps > OPENING.rises + 44
  return {
    x: mix(x, toX, part),
    y: mix(y, toY, part) - Math.sin(part * Math.PI) * 70,
    turn: mix(turn, 0, part),
    size: 1,
    way: isLooking ? -1 : 1,
    squash: 0,
  }
}

const pushing = (steps: number, i: number): At => {
  const { pushes, goes } = OPENING
  const part = clamp01((steps - pushes) / (goes - 22 - pushes)) * SHOVES
  const shove = Math.floor(part)
  const by = part - shove
  const gone = Math.min(SHOVES, shove + smooth(by * 1.8 - 0.4)) / SHOVES
  const heave = part < SHOVES ? Math.sin(clamp01(by * 1.4) * Math.PI) : 0
  const [x, y] = ROW[i]
  if (i === 0) {
    return {
      x: x + gone * PUSHED,
      y: y - heave * 8,
      // It digs in its heels.
      turn: -0.24 * heave - (part < SHOVES ? 0.08 : 0),
      size: 1,
      way: 1,
      squash: 0,
    }
  }
  const closes = smooth((steps - pushes) / 14) * i * 26
  return {
    x: x + closes + gone * PUSHED,
    y,
    turn: 0.26 * heave + 0.05,
    size: 1,
    way: 1,
    squash: 0.06 * heave,
  }
}

const going = (steps: number, i: number): At => {
  const { goes, shuts } = OPENING
  const [x, y] = [ROW[i][0] + PUSHED + (i ? i * 26 : 0), ROW[i][1]]
  if (i > 0) {
    // They wave, all at once and much too gladly.
    const wave = Math.sin(((steps - goes) / 22 + i * 0.3) * Math.PI)
    return {
      x,
      y: y - Math.max(0, wave) * 26,
      turn: wave * 0.06,
      size: 1,
      way: 1,
      squash: 0,
    }
  }
  const part = clamp01((steps - goes - 14) / (shuts - goes - 18))
  const hop = Math.abs(Math.sin(part * Math.PI * 4))
  return {
    x: mix(x, GATE.x, part),
    y: mix(y, GATE.y - 4, smooth(part)) - hop * 26 * (1 - part * 0.5),
    turn: 0,
    size: mix(1, 0.62, part),
    way: steps < goes + 14 ? -1 : 1,
    squash: 0,
  }
}

const placeAt = (steps: number, i: number): At => {
  if (steps < OPENING.thrown + i * 5) return standing(steps, i)
  if (steps < OPENING.rises) return thrown(steps, i)
  if (steps < OPENING.pushes) return rising(steps, i)
  return steps < OPENING.goes ? pushing(steps, i) : going(steps, i)
}

export const createRingers = () => {
  const all = RINGERS.map((name) => {
    const one = drawHero(name)
    const view = new Container({ children: [one] })
    view.pivot.y = -MIDDLE
    return view
  })
  // Who goes is in front of the others.
  const view = new Container({ children: all.toReversed() })
  return {
    view,
    draw(steps: number, light: number) {
      const tint = nightTint(0.35 + 0.65 * light)
      all.forEach((one, i) => {
        const { x, y, turn, size, way, squash } = placeAt(steps, i)
        one.position.set(x, y - MIDDLE * size)
        one.rotation = turn
        one.scale.set(way * size * (1 + squash), size * (1 - squash))
        one.tint = tint
        if (i > 0) return
        // The light behind the gate takes it in.
        one.alpha = 1 - smooth((steps - OPENING.shuts + 14) / 12)
      })
    },
  }
}
