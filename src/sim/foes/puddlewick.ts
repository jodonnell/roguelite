import type { Direction } from "@/src/sim/body"
import { CELL, type Grid } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, patrol, seesHeroAhead, setMood } from "./foe"

const WADDLE_SPEED = 1.5
const SIGHT = 560
const IDLE_STEPS = 40
const WINDUP_STEPS = 44
const REST_STEPS = 80

const PUDDLES = 7
/** One more puddle after so many steps, this far from the last. */
const SPILL_EVERY = 5
const PUDDLE_STEP = 58
export const PUDDLE_SIZE = 44
const PUDDLE_STEPS = 210

/** What it does with its wax: all of it ahead, all around, or a flood of it. */
const ROUND = "round"
const FLOOD = "flood"
/** So many puddles to each side, if it goes all around. */
const ROUND_PUDDLES = 4
/** With oil in it, it runs so far. */
const FLOOD_PUDDLES = 13
/** Who has got behind it, and is still so near, is in for that. */
const ROUND_WITHIN = 4 * CELL

const countOf = ({ attack }: Foe) =>
  attack === ROUND ? ROUND_PUDDLES : attack === FLOOD ? FLOOD_PUDDLES : PUDDLES

/** Whether it has been outwitted, and doesn't care which way it looks any more. */
const isCross = (foe: Foe, { hero }: Run) =>
  foe.wary === "behind" &&
  !foe.reign &&
  Math.abs(hero.x - foe.x) < ROUND_WITHIN &&
  Math.abs(hero.y - foe.y) < CELL

const placeOfPuddle = (foe: Foe, i: number, way: Direction) =>
  foe.x + way * (foe.width / 2 + PUDDLE_SIZE / 2 + i * PUDDLE_STEP)

/** Wax runs along the floor: it doesn't get past where one place has none. */
const puddleAt = (grid: Grid, foe: Foe, count: number, way: Direction) => {
  const x = placeOfPuddle(foe, count, way)
  const y = walkTo(grid, foe, x)
  return y === null ? null : { x, y }
}

/** The places that will burn, once it has chosen what to do and winds up for it. */
export const willBurn = (foe: Foe, grid: Grid) => {
  const back: Direction = foe.facing > 0 ? -1 : 1
  const ways = foe.attack === ROUND ? [foe.facing, back] : [foe.facing]
  return ways.flatMap((way) =>
    Array.from({ length: countOf(foe) }, (_, i) =>
      puddleAt(grid, foe, i, way),
    ).filter((place) => place !== null),
  )
}

const spill = (foe: Foe, run: Run, count: number, way: Direction) => {
  const place = puddleAt(run.rooms[run.at].grid, foe, count, way)
  if (!place) return
  launch(run, {
    look: "puddle",
    size: PUDDLE_SIZE,
    damage: 16,
    gravity: 0,
    ...place,
    vx: 0,
    vy: 0,
    lasts: PUDDLE_STEPS,
  })
}

/**
 * A candle melted out of shape. It tips over, and the floor burns for a while. Who
 * gets behind it is safe once: the next time its wax runs down all around, so stand
 * back. Oiled, its wax runs twice as far, and then it slips on it.
 */
export const puddlewick: FoeKind = {
  name: "Puddlewick",
  mark: "w",
  width: 78,
  height: 104,
  health: 30,
  weight: 1.6,
  touch: 16,
  gold: 11,
  // They come from above, while the floor burns.
  goesWith: ["overdue", "biter", "leaflet", "slipsmith"],
  // Paper burns, and so does oil.
  bestWith: ["leaflet", "slipsmith"],
  act(foe, run) {
    const { grid } = run.rooms[run.at]
    switch (foe.mood) {
      case "idle":
        foe.attack = ""
        patrol(foe, grid, WADDLE_SPEED)
        if (
          foe.moodSteps > IDLE_STEPS &&
          (isCross(foe, run) || seesHeroAhead(foe, run, SIGHT))
        ) {
          setMood(foe, "windup")
        }
        break
      case "windup":
        foe.vx = 0
        if (foe.moodSteps === 1 && !foe.reign) {
          foe.attack = isCross(foe, run) ? ROUND : foe.oilSteps > 0 ? FLOOD : ""
        }
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike": {
        foe.vx = 0
        const count = foe.moodSteps / SPILL_EVERY - 1
        if (count >= countOf(foe)) {
          foe.wary = ""
          // All of its oil has gone into that.
          if (foe.attack === FLOOD) foe.oilSteps = Math.min(1, foe.oilSteps)
          setMood(foe, "rest")
        } else if (Number.isInteger(count)) {
          spill(foe, run, count, foe.facing)
          if (foe.attack === ROUND)
            spill(foe, run, count, foe.facing > 0 ? -1 : 1)
        }
        break
      }
      case "rest":
        foe.vx = 0
        if (foe.moodSteps < REST_STEPS) break
        foe.wary = (run.hero.x - foe.x) * foe.facing < 0 ? "behind" : ""
        setMood(foe, "idle")
        break
    }
  },
}
