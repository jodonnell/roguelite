import { boxOf } from "@/src/sim/body"
import { spreadOf } from "@/src/sim/foes/crumbailiff"
import {
  type Foe,
  type Part,
  setMood,
  turnToHero,
  wayToHero,
} from "@/src/sim/foes/foe"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { type Champion, type Reign, HAIL, TRICK, noticesFrom } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"

const IDLE_STEPS = 26
const WINDUP_STEPS = 48
const REST_STEPS = 34
const WALK_SPEED = 3.4
/** It likes to have so much floor between itself and the hero. */
const NEAR = 5 * CELL
const FAR = 8 * CELL
const NOTICES = 20 * CELL

const PIN_FROM = 1.3 * CELL
const PIN_REACH = 14 * CELL
const OUT_SPEED = 8.5
const HOME_SPEED = 7.8
/** What the pin measures at first, and what sticks to it with each cell. */
const DOUGH = { size: 54, more: 2.4, most: 84 } as const
/** After so many blows it has its mind on something else than the pin. */
const FUMBLES_AFTER = 2
/** Then it comes home like this, and is after nobody but him. */
const STRAY_SPEED = 20
const FLAT_STEPS = 125
const OUT = "out"
const HOME = "home"

/** With its arms open it is so much wider, and can be hit there. */
const ARMS = 56

const armsOf = ({ x, y, width, height }: Foe): Part => ({
  box: {
    left: x - width / 2 - ARMS,
    right: x + width / 2 + ARMS,
    top: y - height,
    bottom: y - height * 0.3,
  },
  hurts: false,
})

const gridOf = ({ rooms, at }: Run) => rooms[at].grid

const tell = (run: Run, foe: Foe, what: string, x = foe.x, y = foe.y) =>
  run.events.push({ type: "feat", kind: foe.kind, what, x, y })

const isOpen = (grid: Grid, foe: Foe, x: number): number | null => {
  const floor = walkTo(grid, foe, x)
  return floor === null || isStoneAt(grid, x, floor - CELL / 2) ? null : floor
}

/** Lets go of the pin. */
const letGo = (foe: Foe, reign: Reign) => {
  setMood(foe, "strike")
  foe.solo = OUT
  foe.aimX = foe.x + foe.facing * PIN_FROM
  foe.aimY = foe.y
  reign.beat = 0
  reign.dough = DOUGH.size
}

/** Whether he can't catch it any more. */
export const isStray = ({ reign }: Foe) => (reign?.beat ?? 0) >= FUMBLES_AFTER

const roll = (foe: Foe, reign: Reign, run: Run) => {
  const grid = gridOf(run)
  const { more, most } = DOUGH
  const home = isStray(foe) ? STRAY_SPEED : HOME_SPEED
  const speed = foe.solo === OUT ? OUT_SPEED : -home
  const half = reign.dough / 2
  const next = foe.aimX + foe.facing * speed
  const grown = reign.dough + (more * Math.abs(speed)) / CELL
  reign.dough = Math.min(most, grown)
  if (foe.solo === OUT) {
    const isFar = Math.abs(next - foe.x) > PIN_REACH
    if (isFar || isOpen(grid, foe, next + foe.facing * half) === null) {
      foe.solo = HOME
      run.events.push({ type: "thud", x: foe.aimX, y: foe.aimY })
      return
    }
  } else if ((next - foe.x) * foe.facing < PIN_FROM * 0.6) {
    foe.solo = ""
    if (!isStray(foe)) {
      setMood(foe, "rest")
      return
    }
    tell(run, foe, "flat")
    dazeLord(run, foe, FLAT_STEPS)
    return
  }
  foe.aimX = next
  foe.aimY = isOpen(grid, foe, next) ?? foe.aimY
}

const pace = (foe: Foe, run: Run) => {
  const { x, distance } = wayToHero(foe, run)
  turnToHero(foe, run)
  foe.attack = ""
  const away = Math.abs(x)
  const isNear = distance < noticesFrom(foe, NOTICES)
  const way = away > FAR ? 1 : away < NEAR ? -1 : 0
  const to = foe.x + foe.facing * way * (foe.width / 2 + CELL / 2)
  const mayGo = way !== 0 && isOpen(gridOf(run), foe, to) !== null
  foe.vx = mayGo && isNear ? foe.facing * way * WALK_SPEED : 0
  if (!isNear || foe.moodSteps < IDLE_STEPS || !foe.isGrounded) return
  foe.vx = 0
  foe.attack = TRICK
  setMood(foe, "windup")
}

/**
 * Its pin rolls through the whole room, and comes home with all the dough on it that
 * it has met. Get to it while it waits for that with open arms: two blows, and it
 * forgets to catch.
 */
export const crumbailiff: Champion = {
  name: "Chancellor Shortcrust",
  greeting: "You would look better flat.",
  size: 1.25,
  crown: 28,
  health: 6.4,
  chances: 14,
  gold: 60,
  traits: {
    parts(foe) {
      const { mood, attack, aimX, aimY, reign } = foe
      if (attack === HAIL) return [armsOf(foe)]
      if (mood !== "strike" || attack !== TRICK || !reign) return spreadOf(foe)
      const half = reign.dough / 2
      const across = { left: aimX - half, right: aimX + half }
      const box = { ...across, top: aimY - reign.dough, bottom: aimY }
      return [
        { box, hurts: !isStray(foe), isHard: true },
        ...spreadOf(foe),
        ...(foe.solo === HOME ? [armsOf(foe)] : []),
      ]
    },
    softness: softWhenDazed,
    onHit() {},
    feels(foe, run) {
      const { reign } = foe
      if (!reign) return
      if (foe.mood !== "strike") return
      reign.beat += 1
      if (reign.beat !== FUMBLES_AFTER) return
      foe.solo = HOME
      tell(run, foe, "fumbles", foe.x, boxOf(foe).top)
    },
  },
  trick: {
    windupSteps: WINDUP_STEPS,
    acts(foe, run) {
      const { reign } = foe
      if (!reign) return
      if (foe.mood !== "idle") foe.vx = 0
      switch (foe.mood) {
        case "idle":
          pace(foe, run)
          break
        case "windup":
          if (foe.moodSteps < WINDUP_STEPS - 10) turnToHero(foe, run)
          if (foe.moodSteps >= WINDUP_STEPS) letGo(foe, reign)
          break
        case "strike":
          roll(foe, reign, run)
          break
        case "rest":
          if (foe.moodSteps < REST_STEPS) break
          foe.attack = ""
          setMood(foe, "idle")
          break
      }
    },
  },
}
