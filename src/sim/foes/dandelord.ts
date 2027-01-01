import { atan2Of, cosOf, sinOf } from "@/src/sim/angles"
import type { Direction } from "@/src/sim/body"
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

const DRIFT_SPEED = 3.8
const ACCELERATION = 0.05
/** It comes so near to the hero, and no nearer: it has its dignity. */
const ASIDE = 120
const NOTICES = 900
const PUFFS_FROM = 420
const IDLE_STEPS = 44
/** While the hero looks at it, it preens for so long before it does anything. */
const PREEN_STEPS = 130
const PREEN = "preen"
const WINDUP_STEPS = 50
const STRIKE_STEPS = 14
/** Its hair grows again within this. */
const SHED_STEPS = 84
const BLOWN_STEPS = 118
const SEEDS = 8
const SEED_SPEED = 6.4
const SEED_DAMAGE = 11
const SEED_STEPS = 78
/** What a blow sends off flies in a fan. */
const FLUFF = 6
const FLUFF_FAN = 0.9
const FLUFF_SPEED = 12.5
/** They come down, as most foes stand on the floor. */
const FLUFF_WEIGHT = 0.14
const FLUFF_STEPS = 46
/** What each does, as a part of a blow. */
const FLUFF_DAMAGE = 0.55

/** It can't bear not to be looked at. */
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

const puff = (foe: Foe, run: Run) => {
  // Always one straight at the hero, so that standing still is never the answer.
  const { x, y } = wayToHero(foe, run)
  const first = atan2Of(y, x)
  for (let i = 0; i < SEEDS; i += 1) {
    const way = first + (i / SEEDS) * Math.PI * 2
    launch(run, {
      look: "seed",
      size: 24,
      damage: SEED_DAMAGE,
      gravity: 0,
      x: foe.x + cosOf(way) * 26,
      y: middleOf(foe) + 12 + sinOf(way) * 26,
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
 * A dandelion that is vain about its hair. It floats up to the hero to be looked at,
 * and preens as long as somebody does. Turn your back on it, and it is offended: then
 * it blows its seeds all around. Hit it first, and they all fly the way of the blow,
 * into whoever is behind it.
 */
export const dandelord: FoeKind = {
  name: "Dandelord",
  mark: "z",
  width: 70,
  height: 92,
  health: 24,
  weight: 0.9,
  touch: 9,
  flies: true,
  gold: 11,
  // Somebody to stand behind it.
  goesWith: ["biter", "sloshpot", "omnibus"],
  isHarmless: ({ mood }) => mood === "rest",
  softness: ({ attack }) => (attack === "blown" ? 2 : 1),
  onHit(foe, run, direction) {
    if (foe.attack !== "" && foe.attack !== PREEN) return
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
        if (foe.moodSteps > (isVain ? PREEN_STEPS : IDLE_STEPS))
          setMood(foe, "windup")
        else if (isVain) foe.attack = PREEN
        break
      }
      case "windup":
        foe.vx *= 0.9
        foe.vy = foe.vy * 0.9 - 0.06
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx *= 0.9
        foe.vy *= 0.9
        if (foe.moodSteps === 1) {
          foe.attack = "shed"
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
