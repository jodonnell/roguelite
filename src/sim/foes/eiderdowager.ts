import { sinOf } from "@/src/sim/angles"
import { clamp } from "@/src/sim/between"
import { pick } from "@/src/sim/random"
import { opened } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import { ATTACKS, flyTo } from "./eiderdowagerAttacks"
import { type Air, airOf, headOf, PLUMP, SIZES } from "./eiderdowagerCourses"
import { fallInto, isFallen } from "./eiderdowagerFalls"
import { attacksOf, goesOnWith, nextOf, think } from "./eiderdowagerIdeas"
import {
  type Felt,
  type Foe,
  type FoeKind,
  keepSafe,
  setMood,
  turnToHero,
} from "./foe"
import { opensFor } from "./opening"

/** How she is after each seam that bursts. */
type Phase = Readonly<{
  /** A seam bursts, and this begins, with so much of her health left. */
  from: number
  /** Her wind-ups are this much of what they are at first. */
  pace: number
  /** All hurts so many times as much. */
  fury: number
  idleSteps: number
  /** What is new. It comes first, each by itself. */
  fresh: readonly string[]
  /** Then come any of these. */
  attacks: readonly string[]
  /** After so many of them she is worn out. */
  row: number
  /** So much of all her health, lost to blows in a row, beats the down out of her. */
  holds: number
  /** How she moves between two attacks. */
  move: (foe: Foe, run: Run, air: Air) => void
}>

const HEALTH = 1330
/** Brought down by a good answer, she feels each blow so much more. */
const FALLEN_SOFT = 1.5
/** From when the hero comes in until she is up in the air, and awake. */
export const WAKE_STEPS = 150
const RISES_AT = 62
const HONKS_AT = 112
export const SEAM_STEPS = 62
/** So much of the way to another size she goes in each step. */
const SWELLS = 0.7
const SHRINKS = 0.12

/** Whichever side of the hero there is more room on. */
const roomyWay = ({ hero }: Run, { middle }: Air) => (hero.x > middle ? -1 : 1)

/** So far beside the hero she is between two attacks: a step, and a blow reaches her. */
const BESIDE = 230

const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 1,
    fury: 1,
    idleSteps: 16,
    fresh: ["swoop", "pillows", "tuck"],
    attacks: ["swoop", "pillows", "tuck"],
    row: 3,
    holds: 0.115,
    /** She glides about, as a dowager does, just over the floor. */
    move(foe, run, air) {
      const x = run.hero.x + roomyWay(run, air) * BESIDE
      const sway = sinOf(run.step / 24)
      flyTo(foe, x + sway * 40, air.floor - 110 + sway * 30, 16)
    },
  },
  {
    from: 0.67,
    pace: 0.92,
    fury: 1.05,
    idleSteps: 14,
    fresh: ["peck", "honk"],
    attacks: ["peck", "honk", "swoop"],
    row: 3,
    holds: 0.105,
    /** Too cross to sail about, she waddles after the hero, as any goose. */
    move(foe, run, air) {
      const x = run.hero.x + roomyWay(run, air) * BESIDE
      flyTo(foe, x, air.floor, 14)
    },
  },
  {
    from: 0.34,
    pace: 0.86,
    fury: 1.13,
    idleSteps: 12,
    fresh: ["leak", "tuck"],
    attacks: ["leak", "tuck", "honk"],
    row: 2,
    holds: 0.09,
    /** There is so little in her that she only hops, and the floor throws her. */
    move(foe, run, air) {
      const x = run.hero.x + roomyWay(run, air) * BESIDE
      const hop = Math.abs(sinOf(foe.moodSteps / 7.4)) * 110
      foe.vx += (clamp(x - foe.x, -12, 12) - foe.vx) * 0.2
      foe.vy = clamp(air.floor - hop - foe.y, -24, 24)
    },
  },
]

const paceOf = ({ cracks }: Foe) => PHASES[cracks].pace
const furyOf = ({ cracks }: Foe) => PHASES[cracks].fury

/** She lies folded, stirs, puffs up, rises, and says who she is. */
const wake = (foe: Foe, run: Run, air: Air) => {
  foe.attack = "wake"
  keepSafe(foe)
  turnToHero(foe, run)
  const { moodSteps: steps } = foe
  if (steps < RISES_AT) {
    foe.vx = 0
    foe.vy = 0.5
  } else flyTo(foe, foe.homeX, air.floor - 300, 9)
  if (steps === HONKS_AT) {
    run.events.push({ type: "honk", x: foe.x, y: foe.y - foe.height })
  }
}

/** A seam bursts: all she has thrown is gone, and for a moment she only minds that. */
const burstSeam = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.turns = 0
  foe.attack = "seam"
  setMood(foe, "idle")
  run.shots = run.shots.filter(({ isFriendly }) => isFriendly)
  run.events.push({ type: "seam", x: foe.x, y: foe.y - foe.height / 2 })
}

/** In so many steps she has forgotten as much as she holds. */
const FORGETS_IN = 1000

/** Enough blows in a row beat all the down out of her, whatever she does. */
const feelBlows = (foe: Foe, run: Run) => {
  const { lost, was } = foe.felt ?? { lost: 0, was: foe.health }
  const most = PHASES[foe.cracks].holds * HEALTH
  const now = lost + Math.max(0, was - foe.health) - most / FORGETS_IN
  const isOut = isFallen(foe) || foe.attack === "seam"
  const isTooMuch = !isOut && now >= most
  foe.felt = {
    lost: isOut || isTooMuch ? 0 : Math.max(0, now),
    was: foe.health,
  }
  if (isTooMuch) fallInto(foe, run, "beaten")
}

/** How much of her down is out, from 0 to 1. At 1 she drops, as flat as a cover. */
export const thinnessOf = ({ felt, cracks }: Foe): number =>
  Math.min(1, (felt?.lost ?? 0) / (PHASES[cracks].holds * HEALTH))

/** She has to catch her breath after a few things in a row, or once all air is out of her. */
const isWornOut = (foe: Foe) =>
  foe.attack !== "worn" &&
  (foe.attack === "leak" ||
    (foe.turns > 0 && foe.turns % PHASES[foe.cracks].row === 0))

const chooseAttack = (foe: Foe, run: Run, phase: Phase) => {
  const { fresh: usual, attacks } = attacksOf(foe, phase)
  const fresh = opened(foe, run, usual)
  const others = attacks.filter((name) => name !== foe.solo)
  const forced = fresh[foe.turns] ? null : nextOf(foe, run)
  const next = forced ?? fresh[foe.turns] ?? pick(run, others)
  foe.turns += 1
  foe.solo = next
  return next
}

/** In these she comes at the hero. */
const FLIGHTS = ["swoop", "leak", "recoil"]
const BATTED_SPEED = 20

const feel = (foe: Foe, run: Run, { kind, direction, look }: Felt) => {
  const isHers = look === "pillow" || look === "honk"
  if (isHers && !isFallen(foe)) {
    fallInto(foe, run, "stuffed")
    return
  }
  if (kind === "shot" || kind === "find") return
  // Whoever dares to meet her head on knocks her out of the air. The blow has
  // already changed how fast she is, but not where she came from.
  const isMet =
    FLIGHTS.includes(foe.attack) && direction * (foe.x - foe.wasX) < 0
  if (foe.mood === "strike" && isMet && kind !== "plunge") {
    fallInto(foe, run, "batted")
    foe.vx = direction * BATTED_SPEED
    foe.vy = -4
  }
}

const begin = (foe: Foe, run: Run, air: Air, attack: string) => {
  foe.attack = attack
  setMood(foe, "windup")
  ATTACKS[attack].choose?.(foe, run, air)
  if (!ATTACKS[attack].choose) turnToHero(foe, run)
}

const sizeFor = ({ mood, attack }: Foe) => {
  const { striking, resting } = SIZES[attack] ?? {}
  if (mood === "strike" && striking) return striking
  return mood === "rest" && resting ? resting : PLUMP
}

const towards = (from: number, to: number, part: number) =>
  Math.abs(to - from) < 5 ? to : Math.round(from + (to - from) * part)

/** Gets to the size that she has now, and stays between the walls with it. */
const reshape = (foe: Foe, { left, right, top }: Air) => {
  const { width, height } = sizeFor(foe)
  foe.width = towards(foe.width, width, SWELLS)
  foe.height = towards(
    foe.height,
    height,
    height > foe.height ? SWELLS : SHRINKS,
  )
  foe.x = clamp(foe.x, left + foe.width / 2, right - foe.width / 2)
  foe.y = Math.max(foe.y, top + foe.height)
}

/**
 * A boss: the best quilt of the castle, which has remembered that it was four
 * hundred geese once. At first she sails about just over the floor. With a seam burst she
 * is a cross goose on foot, and with another hardly more than an empty cover. Blows in a
 * row beat the down out of her, and the hall's own washing wraps her up. She harms only
 * as she strikes, and every blow counts at any time but while she wakes.
 */
export const eiderdowager: FoeKind = {
  name: "Eiderdowager",
  mark: "Q",
  ...PLUMP,
  health: HEALTH,
  weight: 40,
  touch: 29,
  gold: 220,
  isBoss: true,
  flies: true,
  pace: paceOf,
  fury: furyOf,
  parts: headOf,
  isHarmless: ({ mood }) => mood !== "strike",
  // She pecks with her beak alone: whoever gets past that is safe.
  isBodyHarmless: ({ attack }) => attack === "peck",
  feels: feel,
  softness: (foe) => (isFallen(foe) ? FALLEN_SOFT : 1),
  // She is as soft at any time, but only keeps still while she rests.
  opening({ mood, attack, moodSteps }) {
    const steps = mood === "rest" ? (ATTACKS[attack]?.restSteps ?? 0) : 0
    return opensFor(steps - moodSteps, steps)
  },
  act(foe, run) {
    const air = airOf(run.rooms[run.at].grid)
    if (!foe.attack) {
      foe.attack = "wake"
      think(foe, run)
    }
    const next = PHASES.at(foe.cracks + 1)
    if (next && foe.health <= next.from * HEALTH) burstSeam(foe, run)
    const phase = PHASES[foe.cracks]
    feelBlows(foe, run)
    const attack = ATTACKS[foe.attack]
    // Whoever was dazed as she woke or burst a seam begins that again.
    if (!attack && foe.mood !== "idle") setMood(foe, "idle")
    switch (foe.mood) {
      case "idle": {
        if (foe.attack === "wake") {
          wake(foe, run, air)
          if (foe.moodSteps < WAKE_STEPS) break
        } else if (foe.attack === "seam") {
          turnToHero(foe, run)
          flyTo(foe, run.hero.x + roomyWay(run, air) * BESIDE, air.floor, 12)
          if (foe.moodSteps < SEAM_STEPS) break
        } else {
          turnToHero(foe, run)
          phase.move(foe, run, air)
          if (foe.moodSteps < phase.idleSteps) break
        }
        begin(foe, run, air, chooseAttack(foe, run, phase))
        break
      }
      case "windup": {
        const left =
          attack.windupSteps * phase.pace - attack.settledSteps - foe.moodSteps
        if (left > 0) attack.gather(foe, run, air, Math.ceil(left))
        else {
          foe.vx = 0
          foe.vy = 0
        }
        if (foe.moodSteps >= attack.windupSteps * phase.pace) {
          setMood(foe, "strike")
        }
        break
      }
      case "strike":
        if (!attack.strike(foe, run, air)) break
        if (goesOnWith(foe)) begin(foe, run, air, goesOnWith(foe) ?? "")
        else setMood(foe, "rest")
        break
      case "rest":
        attack.rest(foe, run, air)
        if (foe.moodSteps < attack.restSteps) break
        if (isWornOut(foe)) {
          foe.attack = "worn"
          setMood(foe, "rest")
        } else setMood(foe, "idle")
        break
    }
    reshape(foe, air)
  },
}
