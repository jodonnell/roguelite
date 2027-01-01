import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

const cells = (points: readonly (readonly [number, number])[]) =>
  points.map(([x, y]) => ({ x: x * CELL, y: y * CELL }))

/** The way that it is laid, from the flint on: over kegs and crates to the rocket. */
export const WAY = cells([
  [0.6, -0.1],
  [5, -0.1],
  [5.3, -3.1],
  [9.9, -3.1],
  [10.2, -0.1],
  [30.4, -0.1],
  [30.7, -3.1],
  [35, -3.1],
  [35.3, -0.1],
  [37.5, -0.1],
])
/** Fountains stand along it, so far from the flint. */
export const FOUNTAINS = [14, 20.5, 27].map((x) => x * CELL)
/** The rocket stands at its end. One stands on its shoulders. */
export const ROCKET = { x: 38 * CELL, half: 1.7 * CELL, high: 5 * CELL }
const FLINT = { half: 0.8 * CELL, high: 1.6 * CELL }
/** So far it goes up before it bursts. */
const RISE = 6 * CELL
const LIGHT_STEPS = 14
const SPEED = 6.6
const RISE_STEPS = 74
const HANG_STEPS = 80
const NEW_STEPS = 260
export const SPRAY = { steps: 80, half: 0.8 * CELL, high: 4.4 * CELL }
const SPARK_DAMAGE = 28
const SPRAY_DAMAGE = 40
const GOLD = 40

const legs = WAY.slice(1).map((to, i) => ({
  from: WAY[i],
  to,
  long: Math.hypot(to.x - WAY[i].x, to.y - WAY[i].y),
}))
const LENGTH = legs.reduce((sum, { long }) => sum + long, 0)

/** Where one is on it after going so far, from the flint. */
export const alongFuse = (far: number) => {
  let left = far
  for (const { from, to, long } of legs) {
    if (left <= long) {
      const part = left / long
      return {
        x: from.x + (to.x - from.x) * part,
        y: from.y + (to.y - from.y) * part,
      }
    }
    left -= long
  }
  return WAY[WAY.length - 1]
}

/** How far a fuse has burnt when it is at each of the fountains. */
const LIT_AT = FOUNTAINS.map((x) => {
  let far = 0
  while (far < LENGTH && alongFuse(far).x < x) far += SPEED
  return far
})

/** How far along it one is who stands on the floor there, or -1 where none of it lies. */
const farAt = (x: number): number => {
  let far = 0
  for (const { from, to, long } of legs) {
    const isOnFloor = from.y === WAY[0].y && to.y === WAY[0].y
    if (isOnFloor && x >= from.x && x < to.x) return far + x - from.x
    far += long
  }
  return -1
}

/** A Candleback that charges over it drags its flame along, and lights it right there. */
const catchFire = (piece: Piece, run: Run) => {
  for (const { kind, mood, x, y } of run.rooms[run.at].foes) {
    if (kind !== "candleback" || mood !== "strike") continue
    const far = Math.abs(y - piece.homeY) < CELL ? farAt(x - piece.homeX) : -1
    if (far < 0) continue
    light(piece, run, far)
    return
  }
}

/** For how many steps each fountain has been spraying, or -1. */
export const spraysOf = ({ state, turn }: Piece) =>
  LIT_AT.map((from) => {
    const steps = (turn - from) / SPEED
    return state === "burns" && steps >= 0 && steps < SPRAY.steps ? steps : -1
  })

/** How high the rocket is over its stand. */
export const riseOf = ({ state, steps }: Piece): number => {
  if (state === "hangs") return RISE
  if (state !== "rises") return 0
  const part = Math.min(1, steps / RISE_STEPS)
  return RISE * part * part * (3 - 2 * part)
}

/** It catches fire so far along: at the flint that takes a moment. */
const light = (piece: Piece, run: Run, far: number) => {
  const at = alongFuse(far)
  setState(piece, far > 0 ? "burns" : "lights")
  piece.turn = far
  piece.x = piece.homeX + at.x
  piece.y = piece.homeY + at.y
  tell(run, piece, "lights")
}

const burnFoes = (run: Run, box: Box, damage: number) => {
  for (const foe of run.rooms[run.at].foes) {
    if (foe.stunSteps > 0 || !overlaps(box, boxOf(foe))) continue
    hurtFoe(run, foe, damage, foe.x < (box.left + box.right) / 2 ? -1 : 1)
  }
}

const burn = (piece: Piece, run: Run) => {
  const { homeX, homeY } = piece
  const before = spraysOf(piece)
  piece.turn = Math.min(LENGTH, piece.turn + SPEED)
  const at = alongFuse(piece.turn)
  piece.x = homeX + at.x
  piece.y = homeY + at.y
  const spark = {
    left: piece.x - 0.6 * CELL,
    right: piece.x + 0.6 * CELL,
    top: piece.y - 0.9 * CELL,
    bottom: piece.y,
  }
  burnFoes(run, spark, SPARK_DAMAGE)
  spraysOf(piece).forEach((steps, i) => {
    if (steps < 0) return
    const x = homeX + FOUNTAINS[i]
    if (before[i] < 0) tell(run, piece, "sprays", { x, y: homeY })
    const spray = {
      left: x - SPRAY.half,
      right: x + SPRAY.half,
      top: homeY - SPRAY.high,
      bottom: homeY,
    }
    burnFoes(run, spray, SPRAY_DAMAGE)
  })
  if (piece.turn < LENGTH) return
  setState(piece, "rises")
  tell(run, piece, "rises", { x: homeX + ROCKET.x, y: homeY })
}

const burst = (piece: Piece, run: Run) => {
  const at = {
    x: piece.homeX + ROCKET.x,
    y: piece.homeY - RISE - ROCKET.high,
  }
  setState(piece, "gone")
  tell(run, piece, "bursts", at)
  if (piece.spin > 0) return
  piece.spin = 1
  spillGold(run, GOLD, at.x, at.y + CELL)
}

const boxes = ({ homeX, homeY }: Piece): Box[] => [
  {
    left: homeX - FLINT.half,
    right: homeX + FLINT.half,
    top: homeY - FLINT.high,
    bottom: homeY,
  },
]

/**
 * The fireworks of a wedding, on one long fuse. A blow at the flint lights it, and so does
 * a Candleback that is lured over it, from there on. The spark
 * burns foes, sets off the fountains that it passes, and at last the rocket.
 *
 * `x` and `y` are where the spark is, `turn` how much of the fuse has burnt, and `spin`
 * tells whether the gold has come down.
 */
export const fuse: FurnitureKind = {
  ledges(piece) {
    if (piece.state === "gone") return [NOWHERE]
    const x = piece.homeX + ROCKET.x
    return [
      {
        left: x - ROCKET.half,
        right: x + ROCKET.half,
        y: piece.homeY - ROCKET.high - riseOf(piece),
      },
    ]
  },
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck(piece, run) {
    if (piece.state === "") light(piece, run, 0)
  },
  step(piece, run) {
    const { state, steps } = piece
    if (state === "") catchFire(piece, run)
    if (state === "lights" && steps >= LIGHT_STEPS) setState(piece, "burns")
    if (state === "burns") burn(piece, run)
    if (state === "rises" && steps >= RISE_STEPS) {
      setState(piece, "hangs")
      tell(run, piece, "sputters", {
        x: piece.homeX + ROCKET.x,
        y: piece.homeY - RISE,
      })
    }
    if (state === "hangs" && steps >= HANG_STEPS) burst(piece, run)
    if (state !== "gone" || steps < NEW_STEPS) return
    setState(piece, "")
    piece.x = piece.homeX
    piece.y = piece.homeY
    piece.turn = 0
    tell(run, piece, "ready", { x: piece.homeX + ROCKET.x, y: piece.homeY })
  },
}
