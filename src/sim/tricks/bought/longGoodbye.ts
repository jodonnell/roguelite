import type { Direction } from "@/src/sim/body"
import { hit, mightOf } from "@/src/sim/finds/harm"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { isStoneAt } from "@/src/sim/grid"
import { isHunter } from "@/src/sim/hunter/hunter"
import type { Run } from "@/src/sim/state"
import { boxesOf, kindOf } from "@/src/sim/stepFoes"
import { show } from "@/src/sim/tricks/around"
import { memoryOf, type Trick } from "./trick"

const DAMAGE = 1.8
const SPEED = 23
const GRAVITY = 0.35
const LASTS = 48
/** It turns this far towards who is ahead: up or down by so much for each step along. */
const STEEPEST = 0.8
/** The largest of them would hit whoever is anywhere. */
const LARGEST = 95

export type Leaving = {
  id: number
  kind: FoeName
  /** Its middle. */
  x: number
  y: number
  wasX: number
  wasY: number
  vx: number
  vy: number
  way: Direction
  age: number
  /** How far it hits from its middle. */
  reach: number
  struck: number[]
}

export const leavingOf = memoryOf("longGoodbye", () => ({
  all: [] as Leaving[],
  room: -1,
}))

const middleOf = ({ x, y, height }: Foe) => ({ x, y: y - height / 2 })

/** How steeply it has to go to meet the nearest one on its way. */
const slopeTo = (run: Run, from: { x: number; y: number }, way: Direction) => {
  const [next] = run.rooms[run.at].foes
    .map(middleOf)
    .filter(({ x }) => (x - from.x) * way > 0)
    .sort((a, b) => (a.x - b.x) * way)
  if (!next) return -0.2
  const along = Math.abs(next.x - from.x)
  // It falls a little on its way there.
  const falls = (GRAVITY * along) / (2 * SPEED * SPEED)
  const slope = (next.y - from.y) / Math.max(1, along) - falls
  return Math.max(-STEEPEST, Math.min(STEEPEST, slope))
}

const meets = ({ x, y, reach }: Leaving, foe: Foe) =>
  boxesOf(foe).some(({ left, right, top, bottom }) => {
    const aside = Math.max(0, left - x, x - right)
    return Math.hypot(aside, Math.max(0, top - y, y - bottom)) < reach
  })

export const longGoodbye: Trick = {
  felled(run, foe) {
    const { isBoss } = kindOf(foe.kind)
    if (isBoss || isHunter(foe)) return
    const memory = leavingOf(run)
    if (memory.room !== run.at) memory.all = []
    memory.room = run.at
    const { x, y } = middleOf(foe)
    const told = run.events.findLast(({ type }) => type === "foeFell")
    const way = told?.type === "foeFell" ? told.direction : run.hero.facing
    memory.all.push({
      id: foe.id,
      kind: foe.kind,
      x,
      y,
      wasX: x,
      wasY: y,
      way,
      vx: way * SPEED,
      vy: slopeTo(run, { x, y }, way) * SPEED,
      age: 0,
      reach: Math.min(LARGEST, Math.max(foe.width, foe.height) / 2),
      struck: [foe.id],
    })
    show(run, "longGoodbye", "leaves", { x, y })
  },
  step(run) {
    const memory = leavingOf(run)
    if (memory.room !== run.at) memory.all = []
    const { grid } = run.rooms[run.at]
    for (const one of memory.all) {
      one.wasX = one.x
      one.wasY = one.y
      one.age += 1
      one.vy += GRAVITY
      one.x += one.vx
      one.y += one.vy
      for (const foe of run.rooms[run.at].foes) {
        if (one.struck.includes(foe.id) || !meets(one, foe)) continue
        one.struck.push(foe.id)
        show(run, "longGoodbye", "knocks", one, one.reach)
        hit(run, foe, mightOf(run) * DAMAGE, foe.x - one.way)
      }
      const isIn = isStoneAt(grid, one.x + one.way * 20, one.y)
      if (!isIn && one.age < LASTS) continue
      memory.all = memory.all.filter((other) => other !== one)
      show(run, "longGoodbye", "bursts", one, one.reach)
    }
  },
}
