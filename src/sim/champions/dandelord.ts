import { sinOf } from "@/src/sim/angles"
import { floorUnder } from "@/src/sim/finds/harm"
import { type Foe, setMood, turnToHero, wayToHero } from "@/src/sim/foes/foe"
import { CELL, ceilingAbove, isStoneAt } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { type Champion, TRICK, noticesFrom } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"

const NOTICES = 18 * CELL
/** So high over the hero no sword gets, not even with a jump. */
const ABOVE = 5.6 * CELL
const ASIDE = 2.5 * CELL
const DRIFT_SPEED = 4.4
const IDLE_STEPS = 58
const WINDUP_STEPS = 44
const REST_STEPS = 40
const FALL_SPEED = 9

/** Where the pips of a row come down, in cells from where the hero is. */
const ROW = [0, -1, 1, -2, 2]
const FURROW = 2.6 * CELL
const SOWS_EVERY = 8
const PIP_SIZE = 26
const PIP_DAMAGE = 10
const PIP_WEIGHT = 0.36
const PIP_LEAP = 7
/** After so many blows there is no hair left to fly with. */
const HAIR = 3
const BALD_STEPS = 165

const tell = (foe: Foe, run: Run, what: string) => {
  const { kind, x, y, height } = foe
  run.events.push({ type: "feat", kind, what, x, y: y - height * 0.7 })
}

const drift = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const { x, y, distance } = wayToHero(foe, run)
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
  const isHigh = wayToHero(foe, run).y < ABOVE + CELL
  if (!isNear || foe.moodSteps < IDLE_STEPS) return
  if (!isHigh && foe.moodSteps < 2 * IDLE_STEPS) return
  foe.attack = TRICK
  setMood(foe, "windup")
}

/**
 * It floats where no sword gets, and sows its weeds all over the floor. Stand between
 * them when they are ripe. Or mow them before that: their fluff flies home, and takes
 * its hair along.
 */
export const dandelord: Champion = {
  name: "The Earl of Weeds",
  greeting: "Keep off my lawn!",
  size: 1.4,
  crown: 14,
  health: 11,
  chances: 12,
  gold: 60,
  traits: {
    isHarmless: ({ mood }) => mood !== "windup",
    softness: softWhenDazed,
    onHit() {},
    feels(foe, run) {
      const { reign } = foe
      if (!reign || foe.dazedSteps > 0 || reign.beat >= HAIR) return
      // Until it has sown, its hair sits tight.
      if (reign.attacks === 0) return
      reign.beat += 1
      tell(foe, run, reign.beat < HAIR ? "sheds" : "bald")
    },
  },
  trick: {
    windupSteps: WINDUP_STEPS,
    acts(foe, run) {
      const { reign } = foe
      if (!reign) return
      if (reign.beat >= HAIR) {
        // Down it goes, as slowly as such a thing falls.
        foe.vx *= 0.9
        foe.vy = Math.min(FALL_SPEED, foe.vy + 0.5)
        foe.attack = "bald"
        if (foe.mood !== "rest") setMood(foe, "rest")
        if (!foe.isGrounded && foe.moodSteps < 150) return
        dazeLord(run, foe, BALD_STEPS)
        reign.attacks = 0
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
          if (foe.moodSteps < WINDUP_STEPS) break
          foe.aimX = run.hero.x
          reign.attacks += 1
          setMood(foe, "strike")
          break
        case "strike": {
          foe.vx *= 0.9
          foe.vy *= 0.9
          const [i, left] = [
            Math.floor((foe.moodSteps - 1) / SOWS_EVERY),
            (foe.moodSteps - 1) % SOWS_EVERY,
          ]
          if (i >= ROW.length) setMood(foe, "rest")
          else if (left === 0) sow(foe, run, foe.aimX + ROW[i] * FURROW)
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
