import { sinOf } from "@/src/sim/angles"
import { clamp } from "@/src/sim/between"
import { pick, draw } from "@/src/sim/random"
import { opened } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import { ATTACKS, dropButtons, flyTo } from "./eiderdowagerAttacks"
import { type Air, airOf, headOf, PLUMP, SIZES } from "./eiderdowagerCourses"
import { fallInto, isFallen } from "./eiderdowagerFalls"
import { attacksOf, goesOnWith, nextOf, think } from "./eiderdowagerIdeas"
import { isFedUp } from "./fedUp"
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
  /** What is new. It comes first, and by itself. */
  fresh: readonly string[]
  /** Then come any of these, and more than one thing at once. */
  attacks: readonly string[]
  /** How she moves between two attacks. */
  move: (foe: Foe, run: Run, air: Air) => void
}>

const HEALTH = 980
/** Brought down by a good answer, she feels each blow so much more. */
const FALLEN_SOFT = 1.5
/** From when the hero comes in until she is up in the air, and awake. */
export const WAKE_STEPS = 150
const RISES_AT = 62
const HONKS_AT = 112
export const SEAM_STEPS = 62
const SLIP_SPEED = 30

/** So much of the way to another size she goes in each step. */
const SWELLS = 0.7
const SHRINKS = 0.12

/** Whichever side of the hero there is more room on. */
const roomyWay = ({ hero }: Run, { middle }: Air) => (hero.x > middle ? -1 : 1)

const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 1,
    fury: 1,
    idleSteps: 18,
    fresh: ["swoop", "pillows", "quills", "tuck"],
    attacks: ["swoop", "pillows", "quills", "tuck"],
    /** She glides about, as a dowager does. */
    move(foe, run, air) {
      const x = run.hero.x + roomyWay(run, air) * 270
      const sway = sinOf(run.step / 24)
      flyTo(foe, x + sway * 60, air.floor - 190 + sway * 40, 16)
    },
  },
  {
    from: 0.67,
    pace: 0.9,
    fury: 1.05,
    idleSteps: 12,
    fresh: ["hem", "honk"],
    attacks: ["hem", "honk", "quills", "tuck", "pillows"],
    /** She flits from one place to the next. */
    move(foe, run, air) {
      if (foe.moodSteps % 24 === 1) {
        const way = roomyWay(run, air)
        const aside = 170 + draw(run, 200)
        foe.aimX = clamp(run.hero.x + way * aside, air.left, air.right)
        foe.aimY = air.floor - 60 - draw(run, 190)
      }
      flyTo(foe, foe.aimX, foe.aimY, 30)
    },
  },
  {
    from: 0.34,
    pace: 0.82,
    fury: 1.13,
    idleSteps: 10,
    fresh: ["leak", "moult"],
    attacks: ["leak", "moult", "honk", "hem", "tuck"],
    /** There is so little in her that she only hops, and the floor throws her. */
    move(foe, run, air) {
      if (foe.moodSteps === 1) foe.aimX = roomyWay(run, air)
      const hop = Math.abs(sinOf(foe.moodSteps / 7.4)) * 190
      foe.vx += (foe.aimX * 9 - foe.vx) * 0.2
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

/** A seam bursts: all she has thrown is gone, and she gets out of the way. */
const burstSeam = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.turns = 0
  foe.attack = "seam"
  setMood(foe, "idle")
  run.shots = run.shots.filter(({ isFriendly }) => isFriendly)
  run.events.push({ type: "seam", x: foe.x, y: foe.y - foe.height / 2 })
}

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

/** Nothing is left in her at last, and a blow sends her off, if she lets it. */
const LIGHT_FROM = 2
const LIGHT_SPEED = 15
/** In these she comes at the hero. */
const FLIGHTS = ["swoop", "hem", "leak", "recoil"]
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
  } else if (foe.cracks >= LIGHT_FROM && foe.mood !== "strike") {
    foe.vx = direction * LIGHT_SPEED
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
 * hundred geese once. She bursts a seam twice as she is beaten, and moves otherwise
 * and knows other things each time. She harms only as she strikes.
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
    const attack = ATTACKS[foe.attack]
    const isSlipping = isFedUp(foe)
    if (isSlipping) {
      keepSafe(foe)
      if (foe.mood === "rest") setMood(foe, "idle")
    }
    // Whoever was dazed as she woke or burst a seam begins that again.
    if (!attack && foe.mood !== "idle") setMood(foe, "idle")
    if (foe.mood !== "strike") dropButtons(run)
    switch (foe.mood) {
      case "idle": {
        if (foe.attack === "wake") {
          wake(foe, run, air)
          if (foe.moodSteps < WAKE_STEPS) break
        } else if (foe.attack === "seam") {
          keepSafe(foe)
          turnToHero(foe, run)
          flyTo(foe, air.middle, air.floor - 330, 18)
          if (foe.moodSteps < SEAM_STEPS) break
        } else {
          turnToHero(foe, run)
          phase.move(foe, run, air)
          if (isSlipping) foe.vx = roomyWay(run, air) * SLIP_SPEED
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
        if (foe.moodSteps >= attack.restSteps) setMood(foe, "idle")
        break
    }
    reshape(foe, air)
  },
}
