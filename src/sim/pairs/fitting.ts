import { sinOf } from "@/src/sim/angles"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { tread } from "@/src/sim/foes/lonesole"
import { CELL, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { bothTo, flyThere, type Pair } from "./pair"

const WITHIN = 14 * CELL
const LEAST = 3 * CELL
const SAME_HEIGHT = CELL / 2
/** The tape runs out this far past the hero. */
const PAST = 6 * CELL
const FITTING_STEPS = 52
const FETCH_SPEED = 9
/** From one tread to the next. Between two there is room to stand. */
const STRIDE = 5.4 * CELL
/** So high it lifts its heel, and for so long it is in the air. */
const LIFTS = 3.2 * CELL
const UP_STEPS = 24
const DOWN_STEPS = 9
const STANDS_STEPS = 7
const TREADS_MOST = 3

const middleOf = ({ y, height }: Foe) => y - height / 2

/** How far the tape gets before there is stone, and whether there is a floor all along it. */
const roomFor = (worm: Foe, { hero, rooms, at }: Run) => {
  const { grid } = rooms[at]
  const way = hero.x < worm.x ? -1 : 1
  const wanted = Math.abs(hero.x - worm.x) + PAST
  for (let far = CELL; far < wanted; far += CELL / 4) {
    const x = worm.x + way * far
    const hasFloor = isStoneAt(grid, x, worm.y + 2)
    if (isStoneAt(grid, x, middleOf(worm)) || !hasFloor) return far - CELL
  }
  return wanted
}

/** Where it treads: on the hero, and so many strides from there both ways. */
export const marksOf = (worm: Foe): number[] => {
  const end = worm.aimX
  const way = end < worm.x ? -1 : 1
  const marks: number[] = []
  const first = worm.aimY - way * STRIDE * Math.floor(TREADS_MOST / 2)
  for (let i = 0; i < TREADS_MOST; i += 1) {
    const x = first + way * i * STRIDE
    if ((x - worm.x) * way > worm.width && (end - x) * way >= 0) marks.push(x)
  }
  return marks
}

/**
 * A tape measures the floor under the hero, and a boot walks along it, a stride at a
 * time. It only treads on the marks: stand between two. Who cuts the tape has the boot
 * lose its step.
 */
export const fitting: Pair = {
  name: "The Fitting",
  leads: ["tapewyrm"],
  mates: ["lonesole"],
  fits({ lead, mate }, run) {
    const { hero } = run
    const away = Math.abs(hero.x - lead.x)
    return (
      hero.isGrounded &&
      away > LEAST &&
      away < WITHIN &&
      Math.abs(hero.y - lead.y) < SAME_HEIGHT &&
      Math.hypot(mate.x - hero.x, mate.y - hero.y) < WITHIN &&
      roomFor(lead, run) >= away + CELL
    )
  },
  act(team, run, beat) {
    const { lead: worm, mate: boot } = team
    const { hero } = run
    worm.vx = 0
    if (beat === 0) {
      const far = roomFor(worm, run)
      worm.vy = hero.y - worm.y
      worm.facing = hero.x < worm.x ? -1 : 1
      worm.aimX = worm.x + worm.facing * far
      worm.aimY = hero.x
      if (marksOf(worm).length === 0) return "done"
      bothTo(team, "windup")
      return "next"
    }
    worm.vy = 0
    const marks = marksOf(worm)
    if (beat === 1) {
      flyThere(boot, marks[0], worm.y - LIFTS, FETCH_SPEED)
      if (worm.moodSteps < FITTING_STEPS) return "on"
      bothTo(team, "strike")
      return "next"
    }
    const at = beat - 2
    if (at >= marks.length) {
      bothTo(team, "rest")
      return "done"
    }
    const from = at > 0 ? marks[at - 1] : boot.x
    const steps = boot.moodSteps
    boot.facing = worm.facing
    if (steps <= UP_STEPS) {
      const part = steps / UP_STEPS
      const x = at > 0 ? from + (marks[at] - from) * part : marks[0]
      boot.vx = Math.max(
        -FETCH_SPEED * 2,
        Math.min(FETCH_SPEED * 2, x - boot.x),
      )
      const high = at > 0 ? sinOf((part * Math.PI) / 2) : 1
      boot.vy = worm.y - LIFTS * high - boot.y
      return "on"
    }
    boot.vx = marks[at] - boot.x
    const down = Math.min(1, (steps - UP_STEPS) / DOWN_STEPS)
    boot.vy = worm.y - LIFTS * (1 - down * down) - boot.y
    if (steps === UP_STEPS + DOWN_STEPS + 1) tread(boot, run)
    if (steps < UP_STEPS + DOWN_STEPS + STANDS_STEPS) return "on"
    boot.moodSteps = 0
    return "next"
  },
  breaks({ mate: boot }) {
    if (!boot) return
    setMood(boot, "idle")
    boot.attack = "dropped"
  },
}
