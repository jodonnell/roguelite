import { sinOf } from "@/src/sim/angles"
import { floorUnder } from "@/src/sim/finds/harm"
import {
  type Foe,
  type Part,
  setMood,
  turnToHero,
  wayToHero,
} from "@/src/sim/foes/foe"
import { CELL, ceilingAbove, isStoneAt } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { type Champion, HAIL, TRICK, noticesFrom } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"

const NOTICES = 18 * CELL
/** So high over the hero no sword gets, not even with a jump. */
const ABOVE = 5.8 * CELL
const ASIDE = 2.5 * CELL
const DRIFT_SPEED = 4.4
const IDLE_STEPS = 58
/** Once it has begun it makes more haste. */
const NEXT_STEPS = 16
/**
 * How it throws, in steps of its wind-up: it starts, reaches into its hair, tears out a
 * sheaf of it and swings that far back. In the last of these it shuts its eyes, and aims
 * no more.
 */
export const THROW = { reaches: 7, tears: 26, swings: 32, shuts: 54, goes: 66 }
const REST_STEPS = 30
const FALL_SPEED = 9

/** Where the pips of a row come down, in cells from where the hero is. */
const ROW = [0, -1, 1, -2, 2, -3, 3]
const FURROW = 2.6 * CELL
/** So many of them it throws the first time, and then two more each time. */
const FIRST_ROW = 3
export const pipsIn = (beat: number) => FIRST_ROW + 2 * beat
export const SOWS_EVERY = 7
const PIP_SIZE = 26
const PIP_DAMAGE = 10
const PIP_WEIGHT = 0.22
const PIP_LEAP = 5.5
/** After so many rows there is no hair left to fly with. */
const HAIR = 3
const BALD_STEPS = 190

const tell = (foe: Foe, run: Run, what: string) => {
  const { kind, x, y, height } = foe
  run.events.push({ type: "feat", kind, what, x, y: y - height * 0.7 })
}

/** The way to the hero, as if it stood on the floor: no jump drives him out of sight. */
const wayDown = (foe: Foe, run: Run) => {
  const { x, y, distance } = wayToHero(foe, run)
  const { hero } = run
  const floor = floorUnder(run.rooms[run.at].grid, hero.x, hero.y - 1) ?? hero.y
  return { x, y: y + floor - hero.y, distance }
}

const drift = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const { x, y, distance } = wayDown(foe, run)
  turnToHero(foe, run)
  const isNear = distance < noticesFrom(foe, NOTICES)
  const right = isNear ? x - Math.sign(x || 1) * ASIDE : 0
  const isUnder = isStoneAt(grid, foe.x, foe.y - foe.height - 14)
  const down = isNear ? y - ABOVE : 0
  const bob = sinOf(foe.moodSteps / 15) * 0.8
  const limit = (speed: number) =>
    Math.max(-DRIFT_SPEED, Math.min(DRIFT_SPEED, speed))
  foe.vx += (limit(right / 20) - foe.vx) * 0.08
  const up = limit(down / 14)
  foe.vy = (isUnder ? Math.max(0, up) : up) + bob
  return isNear
}

/** Throws a pip so that it comes down at a place on the floor. */
const sow = (foe: Foe, run: Run, to: number) => {
  const { grid } = run.rooms[run.at]
  const from = { x: foe.x, y: foe.y - foe.height * 0.7 }
  const floor = floorUnder(grid, to, run.hero.y - CELL) ?? run.hero.y
  const down = Math.max(CELL, floor - from.y)
  // Not into the ceiling, if that is low.
  const room = from.y - PIP_SIZE - ceilingAbove(grid, from.x, from.y)
  const leap = Math.min(PIP_LEAP, Math.sqrt(2 * PIP_WEIGHT * Math.max(0, room)))
  const steps =
    (leap + Math.sqrt(leap ** 2 + 2 * PIP_WEIGHT * down)) / PIP_WEIGHT
  launch(run, {
    look: "pip",
    size: PIP_SIZE,
    damage: PIP_DAMAGE,
    gravity: PIP_WEIGHT,
    ...from,
    vx: (to - from.x) / steps,
    vy: -leap,
  })
}

const float = (foe: Foe, run: Run) => {
  const isNear = drift(foe, run)
  foe.attack = ""
  // First it goes where nobody gets.
  const isHigh = wayDown(foe, run).y < ABOVE + CELL
  const waits = foe.reign?.beat ? NEXT_STEPS : IDLE_STEPS
  if (!isNear || foe.moodSteps < waits) return
  if (!isHigh && foe.moodSteps < 2 * IDLE_STEPS) return
  foe.attack = TRICK
  setMood(foe, "windup")
}

/** How far he is seen around his body: over it, before it and behind it. */
const spreadOf = ({ attack, mood }: Foe) => {
  if (attack === HAIL) return [44, 12, 30]
  if (attack !== TRICK) return [0, 8, 8]
  // With all that he has torn out, held far behind him.
  if (mood === "windup") return [72, 8, 156]
  return mood === "strike" ? [52, 34, 30] : [0, 12, 12]
}

/** All of that can be struck, and harms nobody. */
const spread = (foe: Foe): readonly Part[] => {
  const { x, y, width, height, facing } = foe
  const [up, ahead, behind] = spreadOf(foe)
  const [left, right] = facing > 0 ? [behind, ahead] : [ahead, behind]
  const box = {
    left: x - width / 2 - left,
    right: x + width / 2 + right,
    top: y - height - up,
    bottom: y,
  }
  return [{ box, hurts: false }]
}

/**
 * It floats where no sword gets, and throws its own hair: three rows of pips, each
 * wider than the last. Stand between them. Then it is bald, and falls down.
 */
export const dandelord: Champion = {
  name: "The Earl of Weeds",
  greeting: "Keep off my lawn!",
  size: 1.1,
  crown: 14,
  health: 5.8,
  chances: 12,
  gold: 60,
  traits: {
    parts: spread,
    softness: softWhenDazed,
    onHit() {},
  },
  trick: {
    windupSteps: THROW.goes,
    acts(foe, run) {
      const { reign } = foe
      if (!reign) return
      if (reign.beat >= HAIR) {
        // Down it goes, as slowly as such a thing falls.
        foe.vx *= 0.9
        foe.vy = Math.min(FALL_SPEED, foe.vy + 0.5)
        foe.attack = "bald"
        if (!foe.isGrounded && foe.moodSteps < 150) return
        dazeLord(run, foe, BALD_STEPS)
        return
      }
      switch (foe.mood) {
        case "idle":
          float(foe, run)
          break
        case "windup":
          foe.vx *= 0.9
          foe.vy *= 0.9
          turnToHero(foe, run)
          if (foe.moodSteps <= THROW.shuts) foe.aimX = run.hero.x
          if (foe.moodSteps === THROW.tears) tell(foe, run, "tears")
          if (foe.moodSteps < THROW.goes) break
          setMood(foe, "strike")
          break
        case "strike": {
          foe.vx *= 0.9
          foe.vy *= 0.9
          const [i, left] = [
            Math.floor((foe.moodSteps - 1) / SOWS_EVERY),
            (foe.moodSteps - 1) % SOWS_EVERY,
          ]
          if (i >= pipsIn(reign.beat)) {
            reign.beat += 1
            if (reign.beat >= HAIR) tell(foe, run, "bald")
            setMood(foe, "rest")
          } else if (left === 0) sow(foe, run, foe.aimX + ROW[i] * FURROW)
          break
        }
        case "rest":
          drift(foe, run)
          if (foe.moodSteps < REST_STEPS) break
          foe.attack = ""
          setMood(foe, "idle")
          break
      }
    },
  },
}
