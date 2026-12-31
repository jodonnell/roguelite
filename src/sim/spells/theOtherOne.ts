import { boxOf, type Direction, moveBody, overlaps } from "@/src/sim/body"
import { FOE_GRAVITY, type Foe, setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { ownWays } from "@/src/sim/ownWays"
import type { Run } from "@/src/sim/state"
import { createFoe, harmsOf, kindOf } from "@/src/sim/stepFoes"
import {
  awayFrom,
  conjure,
  type Conjured,
  foeById,
  foesHere,
  isFree,
  isMet,
  isSteady,
  type Spell,
  targetOf,
  tell,
} from "./spell"

const REACH = 760
const AHEAD = 100
export const LASTS = 480
const FASTEST_FALL = 20
/** No foe of the room has this number. */
const NUMBER = -1
/** What it takes from the others, in plain blows: an attack, a bump, and a shot. */
const STRIKE_DAMAGE = 2
const BUMP_DAMAGE = 0.7
const SHOT_DAMAGE = 1.2
const BUMP_EVERY = 45
/** How many splinters fly at one that the mirror can't hold, and what each takes. */
const SPLINTERS = 5
const SPLINTER_DAMAGE = 0.7
const SPLINTER_SPEED = 20
const SPLINTER_EVERY = 4
const SPLINTER_LASTS = 120
const SIZE = 36

const nearestTo = (run: Run, { x, y }: Foe): Foe | undefined => {
  const awayOf = (foe: Foe) => Math.hypot(foe.x - x, foe.y - y)
  return foesHere(run)
    .filter(({ safeSteps }) => safeSteps === 0)
    .toSorted((a, b) => awayOf(a) - awayOf(b))[0]
}

/**
 * Has it do what its kind does, with another foe in the place of the hero. What it
 * throws is on the side of the hero, and it calls nobody into the room.
 */
const actAt = (run: Run, double: Foe, target: Foe, might: number) => {
  const { hero, shots } = run
  const room = run.rooms[run.at]
  const { foes } = room
  const { x, y, width, height, vx, vy, isGrounded } = target
  const place = { x, y, width, height, vx, vy, isGrounded }
  run.hero = { ...hero, ...place, safeSteps: Infinity }
  run.shots = [...shots]
  room.foes = [...foes]
  kindOf(double.kind).act(double, run)
  const thrown = run.shots.filter((shot) => !shots.includes(shot))
  Object.assign(run, { hero, shots })
  room.foes = foes
  for (const shot of thrown) {
    if (ownWays[shot.look]) continue
    const damage = might * SHOT_DAMAGE
    run.shots.push({ ...shot, isFriendly: true, damage, struck: [] })
  }
}

const move = (run: Run, double: Foe) => {
  const { grid } = run.rooms[run.at]
  const { flies = false } = kindOf(double.kind)
  if (!flies) double.vy = Math.min(FASTEST_FALL, double.vy + FOE_GRAVITY)
  double.hitWall = moveBody(double, grid, flies).hitWall
  // Doors are for heroes, also for its kind.
  const least = CELL + double.width / 2
  const most = grid[0].length * CELL - least
  if (double.x >= least && double.x <= most) return
  double.x = Math.max(least, Math.min(most, double.x))
  double.hitWall = true
}

const hitOthers = (run: Run, thing: Conjured, double: Foe) => {
  const isStriking = double.mood === "strike"
  if (!isStriking) thing.struck = []
  thing.count = Math.max(0, thing.count - 1)
  const { tramples } = kindOf(double.kind)
  const wide = tramples?.(double)?.box
  const boxes = isStriking
    ? [...harmsOf(double), ...(wide ? [wide] : [])]
    : [boxOf(double)]
  for (const foe of foesHere(run)) {
    if (foe.safeSteps > 0 || !boxes.some((box) => isMet(foe, box))) continue
    const way: Direction = awayFrom(double.x, foe.x)
    if (isStriking && !thing.struck.includes(foe.id)) {
      thing.struck.push(foe.id)
      tell(run, thing, "worked")
      hurtFoe(run, foe, thing.might * STRIKE_DAMAGE, way)
    } else if (!isStriking && thing.count === 0) {
      thing.count = BUMP_EVERY
      hurtFoe(run, foe, thing.might * BUMP_DAMAGE, way)
    }
  }
}

const stepDouble = (run: Run, thing: Conjured, double: Foe): boolean => {
  const target = nearestTo(run, double)
  if (target) {
    double.moodSteps += 1
    actAt(run, double, target, thing.might)
  } else if (double.mood !== "idle") setMood(double, "idle")
  move(run, double)
  const { x, y, wasX, wasY } = double
  Object.assign(thing, { x, y, wasX, wasY })
  hitOthers(run, thing, double)
  const { grid } = run.rooms[run.at]
  if (thing.age < LASTS && double.y < (grid.length + 2) * CELL) return true
  tell(run, thing, "ended")
  return false
}

const flyAt = (run: Run, splinter: Conjured): boolean => {
  if (splinter.age < splinter.count * SPLINTER_EVERY) return true
  const foe = foeById(run, splinter.foe)
  if (!foe || splinter.age > SPLINTER_LASTS) return false
  const x = foe.x - splinter.x
  const y = foe.y - foe.height / 2 - (splinter.y - SIZE / 2)
  splinter.way = Math.atan2(y, x)
  const part = Math.min(1, SPLINTER_SPEED / Math.max(1, Math.hypot(x, y)))
  splinter.x += x * part
  splinter.y += y * part
  if (!overlaps(boxOf(splinter), boxOf(foe))) return true
  tell(run, splinter, "struck")
  hurtFoe(run, foe, splinter.might * SPLINTER_DAMAGE, awayFrom(0, x))
  return false
}

/** Too much of it to fit into a mirror. */
const breakAt = (run: Run, foe: Foe) => {
  const { x, y, height, facing } = run.hero
  for (let i = 0; i < SPLINTERS; i += 1) {
    const turn = (i / (SPLINTERS - 1) - 0.5) * 2
    conjure(run, {
      spell: "theOtherOne",
      look: "splinter",
      foe: foe.id,
      count: i + 1,
      x: x + facing * (50 - Math.abs(turn) * 24),
      y: y - height / 2 + SIZE / 2 + turn * 56,
      width: SIZE,
      height: SIZE,
    })
  }
}

export const theOtherOne: Spell = {
  name: "The Other One",
  blurb: "Hold a mirror up to a foe. Its picture fights for you.",
  cost: 180,
  cast(run) {
    const foe = targetOf(run, REACH)
    if (!foe) return false
    const { hero } = run
    if (isSteady(foe)) {
      breakAt(run, foe)
      return true
    }
    run.conjured = run.conjured.filter(({ look }) => look !== "double")
    const { grid } = run.rooms[run.at]
    const double = createFoe(foe.kind, NUMBER, hero.x, hero.y)
    // It steps out of the glass where the hero holds that, if there is room.
    double.y = kindOf(foe.kind).flies ? hero.y - hero.height / 2 : hero.y
    double.x += hero.facing * AHEAD
    if (!isFree(grid, { ...boxOf(double), bottom: double.y - 1 })) {
      double.x = hero.x
    }
    double.facing = hero.facing
    double.isCopy = true
    double.safeSteps = 0
    conjure(run, {
      spell: "theOtherOne",
      look: "double",
      double,
      x: double.x,
      y: double.y,
      width: double.width,
      height: double.height,
    })
    return true
  },
  step(run, thing) {
    const { double } = thing
    return double ? stepDouble(run, thing, double) : flyAt(run, thing)
  },
}
