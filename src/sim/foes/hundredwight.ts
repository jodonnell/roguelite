import { boxOf } from "@/src/sim/body"
import { draw, pick } from "@/src/sim/random"
import { opened } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood, turnToHero } from "./foe"
import { opensFor } from "./opening"
import { isLacking, keepIdea, remember, turnsOf } from "./hundredwightAgain"
import {
  HANG_STEPS,
  ATTACKS,
  isFalling,
  isHanging,
  isInRing,
  isWhirling,
  partsOf,
} from "./hundredwightAttacks"
import { antic, fly, footOf, hug, sit, shake } from "./hundredwightFlights"
import {
  DISTRACTED,
  flip,
  heftOf,
  isDistracted,
  isDistraction,
  panX,
  scalesIn,
  setHeft,
  sideOf,
  OVER_STEPS,
  WAKE_STEPS,
} from "./hundredwightHeft"

/** How he is after each time that he has cracked. */
type Phase = Readonly<{
  /** With so much of his health left, this begins. */
  from: number
  /** His wind-ups are this much of what they are at first. */
  pace: number
  idleSteps: number
  /** What comes first, one after the other. */
  fresh: readonly string[]
  /** Then come any of these. */
  attacks: readonly string[]
  /** What gets through to him while he is on his feet. */
  yields: number
  /** He hits so many times as hard. */
  fury: number
  /** He has come down too often by now, and reels after each fall of his own. */
  isWorn?: boolean
}>

const HEALTH = 700
/** Whoever goes this far has seen enough. */
const SKIPS_AFTER = 110
const SKIPS_FROM = 24
const CRACK_STEPS = 56
/** What a plunge from high up does to him then: so much more for each pixel. */
const DEEP = 0.0032
const DEEPEST = 0.5
/** Half of the time, whoever stands near him gets the ring. */
const KEEPS_AWAY = 65

const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 1,
    idleSteps: 10,
    fresh: ["heave", "ounces", "whirl"],
    attacks: ["heave", "ounces", "heave"],
    yields: 0.1,
    fury: 1,
  },
  {
    from: 0.67,
    pace: 0.78,
    idleSteps: 7,
    fresh: ["leap", "ounces", "leap", "heave"],
    attacks: ["leap", "ounces", "heave", "leap"],
    yields: 0.1,
    fury: 1.2,
  },
  {
    from: 0.34,
    pace: 0.6,
    idleSteps: 5,
    fresh: ["leap", "leap", "hang", "leap"],
    attacks: ["leap", "leap", "leap", "hang", "ounces"],
    yields: 0.25,
    fury: 1.5,
    isWorn: true,
  },
]

/** What he falls far enough in for that. */
const COSTS_BALANCE: readonly string[] = ["leap", "hang"]

/** So fast he comes over the pan again that he falls into. */
const FALLS_ASIDE = 12

const isOpen = (foe: Foe) =>
  foe.attack === "thrown" ||
  foe.attack === "over" ||
  isDistracted(foe) ||
  isHanging(foe)

const keepSafe = (foe: Foe) => {
  foe.safeSteps = Math.max(foe.safeSteps, 2)
}

/** He takes his place, in the pan that is farther from the door. */
const takePlace = (foe: Foe, run: Run) => {
  const { hero } = run
  const side = flip(sideOf(hero.x))
  setHeft(foe, { side, came: hero.x, top: hero.y })
  const scales = scalesIn(run)
  if (scales) Object.assign(scales, { turn: side, wasTurn: side })
  remember(foe, run)
  foe.attack = "wake"
  Object.assign(foe, { x: panX(scales, side, foe), y: footOf(foe, run) })
}

/** The little ones in the other pan try to lift him, as they do every day. */
const wake = (foe: Foe, run: Run) => {
  keepSafe(foe)
  // Nor does he harm anybody.
  sit(foe, run)
  const { came } = heftOf(foe)
  const isSeen = Math.abs(run.hero.x - came) > SKIPS_AFTER
  if (isSeen && foe.moodSteps > SKIPS_FROM) foe.moodSteps = WAKE_STEPS
  if (foe.moodSteps < WAKE_STEPS) return
  antic(foe, run, "rises")
  foe.attack = "ready"
  setMood(foe, "idle")
}

const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.turns = 0
  foe.attack = "crack"
  setMood(foe, "idle")
  // Plumb stays, as nobody else could lift it.
  run.shots = run.shots.filter(
    ({ isFriendly, look }) => isFriendly || look === "plumb",
  )
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height / 2 })
}

const chooseAttack = (foe: Foe, run: Run, phase: Phase) => {
  const { fresh, attacks } = turnsOf(foe) ?? phase
  const next = opened(foe, run, fresh)[foe.turns] ?? pick(run, attacks)
  foe.turns += 1
  const isTooNear =
    foe.cracks < 2 && foe.turns > 1 && isInRing(foe, run) && !heftOf(foe).isUp
  const attack = isTooNear && draw(run, 100) < KEEPS_AWAY ? "whirl" : next
  return isLacking(attack, run) ? "heave" : attack
}

const begin = (foe: Foe, run: Run, attack: string) => {
  foe.attack = attack
  setMood(foe, "windup")
  setHeft(foe, { left: ATTACKS[attack].times?.[foe.cracks] ?? 1 })
  turnToHero(foe, run)
}

/** Something may have stopped him between two attacks: he has nothing to rest from. */
const restOf = (attack: string, pace: number) => {
  // What he owes to somebody's skill lasts as long in the end as at first.
  if (attack === "over") return OVER_STEPS
  if (isDistraction(attack)) return DISTRACTED[attack]
  return attack in ATTACKS ? ATTACKS[attack].restSteps * pace : 0
}

const act = (foe: Foe, run: Run) => {
  if (!foe.attack) takePlace(foe, run)
  if (foe.attack === "wake") {
    wake(foe, run)
    return
  }
  const phase = PHASES[foe.cracks]
  const { isUp, side } = heftOf(foe)
  const next = PHASES.at(foe.cracks + 1)
  if (next && foe.health <= next.from * HEALTH && !isUp) crack(foe, run)
  if (foe.attack === "thrown") {
    foe.vx = 0
    fly(foe, run)
    return
  }
  if (isUp && foe.mood !== "strike") {
    // Something has stopped him up there, and now he falls.
    const far = panX(scalesIn(run), side, foe) - foe.x
    foe.vx = Math.max(-FALLS_ASIDE, Math.min(FALLS_ASIDE, far))
    fly(foe, run)
    return
  }
  switch (foe.mood) {
    case "idle":
      sit(foe, run)
      turnToHero(foe, run)
      if (foe.attack === "crack") {
        keepSafe(foe)
        if (foe.moodSteps < CRACK_STEPS) break
      } else if (foe.moodSteps < phase.idleSteps) break
      begin(foe, run, chooseAttack(foe, run, phase))
      break
    case "windup":
      sit(foe, run)
      if (foe.moodSteps < ATTACKS[foe.attack].windupSteps * phase.pace) break
      setMood(foe, "strike")
      break
    case "strike":
      if (!ATTACKS[foe.attack].strike(foe, run)) break
      // Something may have been the end of it, or of him.
      if (foe.attack === "thrown") break
      setMood(foe, "rest")
      if (phase.isWorn && COSTS_BALANCE.includes(foe.attack)) {
        foe.attack = "reels"
        antic(foe, run, "reels")
      }
      break
    case "rest": {
      sit(foe, run)
      if (foe.moodSteps < restOf(foe.attack, phase.pace)) break
      if (foe.attack === "over") {
        // Who is still there had better go now.
        antic(foe, run, "rises")
        begin(foe, run, "heave")
        break
      }
      foe.attack = "ready"
      setMood(foe, "idle")
      break
    }
  }
}

/**
 * A boss: the counterweight of the moon, which fell from its hook long ago. He sits in
 * the scales of the weigh house, too heavy for all that was ever put in the other pan.
 * On his feet he is iron. Whoever comes down hard in that pan throws him up, and then
 * nothing hurts him like his own weight. And if somebody sends one of his little ones
 * home to him, he hugs it, and has no thought for anything else.
 */
export const hundredwight: FoeKind = {
  name: "Hundredwight",
  mark: "W",
  width: 180,
  height: 190,
  health: HEALTH,
  fury: ({ cracks }) => PHASES[cracks].fury,
  weight: 100,
  touch: 38,
  gold: 240,
  isBoss: true,
  flies: true,
  parts: partsOf,
  isHarmless: (foe) => !isFalling(foe) && !isWhirling(foe),
  yields(foe, kind) {
    if (kind === "find") return 1
    if (!isOpen(foe)) return PHASES[foe.cracks].yields
    if (kind !== "plunge") return 1
    const deep = Math.max(0, boxOf(foe).top - heftOf(foe).top)
    return 1 + Math.min(DEEPEST, deep * DEEP)
  },
  opening(foe) {
    if (!isOpen(foe)) return null
    if (isHanging(foe)) return opensFor(HANG_STEPS - foe.moodSteps, HANG_STEPS)
    // All of it is still to come until he has come down.
    if (foe.attack === "thrown") return opensFor(OVER_STEPS, OVER_STEPS)
    const steps = restOf(foe.attack, 1)
    return opensFor(steps - foe.moodSteps, steps)
  },
  feels(foe, run, { look }) {
    if (look === "ounce") hug(foe, run)
  },
  act(foe, run) {
    const { isUp: wasUp, vx, vy } = heftOf(foe)
    if (wasUp) Object.assign(foe, { vx, vy })
    act(foe, run)
    keepIdea(foe, run)
    shake(foe, run)
    if (heftOf(foe).isUp) setHeft(foe, { vx: foe.vx, vy: foe.vy })
  },
}
