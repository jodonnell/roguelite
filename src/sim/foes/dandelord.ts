import { atan2Of, cosOf, sinOf } from "@/src/sim/angles"
import type { Direction } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { flyHome, hasClearWay } from "./clearWay"
import {
  type Foe,
  type FoeKind,
  flyBy,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const DRIFT_SPEED = 2.6
const ACCELERATION = 0.05
/** It comes so near to the hero, and no nearer: it has its dignity. */
const ASIDE = 250
const NOTICES = 900
/** Its seeds get that far, and hardly farther. */
const PUFFS_FROM = 10.5 * CELL
const IDLE_STEPS = 50
const PREEN = "preen"
const SHED = "shed"
/** So far around it its hair stands as it holds its breath. */
const HAIR = 156
/** For so many steps its hair is a smear, before only the seeds are left. */
export const SMEARS = 4
/**
 * How its breath goes, in steps of its wind-up: it starts, folds its hair, throws it open
 * and holds it. In the last of these it shuts its eyes, and aims no more.
 */
export const BREATH = { folds: 9, opens: 36, holds: 48, shuts: 66, goes: 78 }
const STRIKE_STEPS = 16
/** Its hair grows again within this. */
export const SHED_STEPS = 92
export const BLOWN_STEPS = 118
/** So many tufts there are on its head, and so many seeds fly. */
export const SEEDS = 7
/** They set out so far from the middle of its head. */
const SEEDS_FROM = 76
const SEED_SPEED = 3.6
const SEED_SIZE = 36
const SEED_DAMAGE = 11
const SEED_STEPS = 150
/** What a blow sends off flies in a fan. */
const FLUFF = 6
const FLUFF_FAN = 0.9
const FLUFF_SPEED = 12.5
/** They come down, as most foes stand on the floor. */
const FLUFF_WEIGHT = 0.14
const FLUFF_STEPS = 46
/** What each does, as a part of a blow. */
const FLUFF_DAMAGE = 0.55

/** It has somebody to preen for. */
const isAdmired = ({ x }: Foe, { hero }: Run) => (x - hero.x) * hero.facing > 0

const middleOf = ({ y, height }: Foe) => y - height * 0.66

const announce = (foe: Foe, run: Run, what: string) =>
  run.events.push({
    type: "antic",
    foe: "dandelord",
    what,
    x: foe.x,
    y: middleOf(foe),
  })

/** One of its tufts points at the hero, from the middle of its head. */
const aim = (foe: Foe, { hero }: Run) => {
  const x = hero.x - foe.x
  const y = hero.y - hero.height / 2 - middleOf(foe)
  const far = Math.hypot(x, y) || 1
  foe.aimX = x / far
  foe.aimY = y / far
}

/** Whether its hair stands wide open now. It is still about its head as it goes. */
const isOpen = ({ mood, moodSteps, attack }: Foe): boolean =>
  (attack === "" || attack === SHED) &&
  ((mood === "windup" && moodSteps >= BREATH.opens) ||
    (mood === "strike" && moodSteps <= SMEARS))

const puff = (foe: Foe, run: Run) => {
  // Always one where the hero was, so that standing still is never the answer.
  const first = atan2Of(foe.aimY, foe.aimX)
  for (let i = 0; i < SEEDS; i += 1) {
    const way = first + (i / SEEDS) * Math.PI * 2
    launch(run, {
      look: "seed",
      size: SEED_SIZE,
      damage: SEED_DAMAGE,
      gravity: 0,
      x: foe.x + cosOf(way) * SEEDS_FROM,
      y: middleOf(foe) + SEED_SIZE / 2 + sinOf(way) * SEEDS_FROM,
      vx: cosOf(way) * SEED_SPEED,
      vy: sinOf(way) * SEED_SPEED,
      lasts: SEED_STEPS,
    })
  }
  announce(foe, run, "puffs")
}

/** All of its hair flies this way, into whoever is there, and no hero minds. */
export const loseHair = (foe: Foe, run: Run, direction: Direction) => {
  for (let i = 0; i < FLUFF; i += 1) {
    const way = (i / (FLUFF - 1) - 0.5) * FLUFF_FAN
    launch(run, {
      look: "fluff",
      size: 26,
      damage: run.stats.damage * FLUFF_DAMAGE,
      gravity: FLUFF_WEIGHT,
      x: foe.x + direction * 20,
      y: middleOf(foe) + 13,
      vx: direction * cosOf(way) * FLUFF_SPEED,
      vy: sinOf(way) * FLUFF_SPEED,
      isFriendly: true,
      struck: [foe.id],
      lasts: FLUFF_STEPS,
    })
  }
  announce(foe, run, "blown")
}

/**
 * A dandelion clock that is vain about its hair, and floats wherever the wind has it. It
 * folds its hair, throws it wide open and lets go: each tuft flies where it pointed, on a
 * slow parachute. They fly the way of any blow:
 * hit them back, or hit them while they are still on its head.
 */
export const dandelord: FoeKind = {
  name: "Dandelord",
  mark: "z",
  width: 180,
  height: 240,
  health: 28,
  weight: 0.9,
  touch: 9,
  flies: true,
  shies: 6,
  gold: 11,
  // Somebody to stand behind it.
  oneAtATime: true,
  goesWith: ["dingle", "rodomontade", "sockdolager"],
  // So much hair is easy to hit.
  parts(foe) {
    if (!isOpen(foe)) return []
    const y = middleOf(foe)
    const box = {
      left: foe.x - HAIR,
      right: foe.x + HAIR,
      top: y - HAIR,
      bottom: y + HAIR,
    }
    return [{ box, hurts: false }]
  },
  softness: ({ attack }) => (attack === "blown" ? 2 : 1),
  onHit(foe, run, direction) {
    if (foe.attack !== "" && foe.attack !== PREEN) return
    // Folded up tight, its hair holds.
    if (foe.mood === "windup" && !isOpen(foe) && !foe.bond) return
    foe.attack = "blown"
    loseHair(foe, run, direction)
  },
  act(foe, run) {
    if (foe.attack === "blown" && foe.mood !== "rest") setMood(foe, "rest")
    const way = wayToHero(foe, run)
    switch (foe.mood) {
      case "idle": {
        foe.attack = ""
        const bob = sinOf(foe.moodSteps / 17) * 24
        if (way.distance > NOTICES || !hasClearWay(foe, run)) {
          flyHome(foe, bob, DRIFT_SPEED, ACCELERATION)
          break
        }
        turnToHero(foe, run)
        const aside = way.x > 0 ? -ASIDE : ASIDE
        flyBy(foe, way.x + aside, way.y + bob, DRIFT_SPEED, ACCELERATION)
        if (way.distance >= PUFFS_FROM) break
        const isVain = isAdmired(foe, run)
        if (foe.moodSteps > IDLE_STEPS) setMood(foe, "windup")
        else if (isVain) foe.attack = PREEN
        break
      }
      case "windup":
        if (foe.moodSteps <= BREATH.shuts) aim(foe, run)
        foe.vx *= 0.9
        foe.vy = foe.vy * 0.9 - 0.06
        if (foe.moodSteps >= BREATH.goes) setMood(foe, "strike")
        break
      case "strike":
        foe.vx *= 0.9
        foe.vy *= 0.9
        if (foe.moodSteps === 1) {
          foe.attack = SHED
          puff(foe, run)
        }
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest": {
        // Without its hair it can hardly keep itself up.
        flyBy(foe, 0, Math.max(0, way.y) + 30, DRIFT_SPEED, ACCELERATION)
        const steps = foe.attack === "blown" ? BLOWN_STEPS : SHED_STEPS
        if (foe.moodSteps < steps) break
        foe.attack = ""
        setMood(foe, "idle")
        break
      }
    }
  },
}
