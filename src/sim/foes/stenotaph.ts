import { pick } from "@/src/sim/random"
import { spillCake } from "@/src/sim/loot"
import { ECHO_STEPS, foldOf, turnPage } from "@/src/sim/record"
import { opened, openingOf } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import { type Foe, FOE_GRAVITY, type FoeKind, setMood, turnToHero } from "./foe"
import { opensFor } from "./opening"
import { ATTACKS, isDangerous, partsOf } from "./stenotaphAttacks"
import { ownWay, remember } from "./stenotaphIdeas"
import {
  antic,
  caughtFor,
  clerkOf,
  floorUnder,
  isCaught,
  isLeaning,
  setClerk,
} from "./stenotaphMind"

/** How he is after each time that he has cracked. */
type Phase = Readonly<{
  /** With so much of his health left, this begins. */
  from: number
  /** His wind-ups and rests are this much of what they are at first. */
  pace: number
  idleSteps: number
  /** What comes first, one after the other. */
  fresh: readonly string[]
  /** Then come any of these. */
  attacks: readonly string[]
  /** What gets through his stone of a blow that isn't one of his own words. */
  yields: number
  isMirrored: boolean
  hasHis: boolean
}>

const HEALTH = 2300
/** So long he writes on without looking up, if nobody comes near. */
export const WAKE_STEPS = 170
/** Whoever has gone this far, or strikes, has seen enough. */
const SKIPS_AFTER = 330
export const CRACK_STEPS = 84
/** A page that is turned sooner than this is worth a cake. */
export const BRISK_STEPS = 1300
/** What gets through as he rocks. Even then he is stone. As he leans, all of it does. */
const ROCKING_YIELDS = 0.5
/** After that he stands fast until he hears what was struck as he stood up. */
const WARY_STEPS = ECHO_STEPS - 1

const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 1,
    idleSteps: 14,
    fresh: ["stamp", "cross", "blots"],
    attacks: ["stamp", "cross", "blots", "stamp"],
    yields: 0.02,
    isMirrored: false,
    hasHis: false,
  },
  {
    from: 0.76,
    pace: 0.88,
    idleSteps: 10,
    fresh: ["stamp", "rule", "rule", "stamp"],
    attacks: ["stamp", "cross", "rule", "stamp", "blots"],
    yields: 0.02,
    isMirrored: true,
    hasHis: false,
  },
  {
    from: 0.52,
    pace: 0.72,
    idleSteps: 6,
    // Whoever is near him as he crosses that out has it written where he still stands.
    fresh: ["cross", "blots", "stamp", "stamp"],
    attacks: ["stamp", "cross", "blots", "stamp", "cross"],
    yields: 0.02,
    isMirrored: false,
    hasHis: true,
  },
  {
    from: 0.27,
    pace: 0.8,
    idleSteps: 8,
    fresh: ["clapper", "bellows", "quilt", "stamp"],
    attacks: ["clapper", "bellows", "quilt", "stamp", "bellows", "cross"],
    yields: 0.02,
    isMirrored: false,
    hasHis: false,
  },
]

const keepSafe = (foe: Foe) => {
  foe.safeSteps = Math.max(foe.safeSteps, 2)
}

/** Stands, or comes down if something has stopped him in the air. */
const settle = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const left = floorUnder(grid, foe.x, foe.y - 1) - foe.y
  foe.vx = 0
  foe.vy = left < 1 ? left : Math.min(left, Math.max(0, foe.vy) + FOE_GRAVITY)
}

const wake = (foe: Foe, run: Run) => {
  keepSafe(foe)
  settle(foe, run)
  const { hero } = run
  const hasCome = Math.abs(hero.x - clerkOf(foe).came) > SKIPS_AFTER
  const isStruck = hero.move !== "free" && hero.move !== "dash"
  if ((hasCome || isStruck) && foe.moodSteps < WAKE_STEPS) {
    foe.moodSteps = WAKE_STEPS
  }
  if (foe.moodSteps < WAKE_STEPS) return
  turnToHero(foe, run)
  antic(foe, run, "looks up", { x: foe.x, y: foe.y - foe.height })
  foe.attack = "ready"
  setMood(foe, "idle")
}

const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.turns = 0
  foe.attack = "crack"
  setMood(foe, "idle")
  run.shots = run.shots.filter(({ isFriendly }) => isFriendly)
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height / 2 })
  turnPage(run, PHASES[foe.cracks])
  antic(foe, run, `page ${foe.cracks}`, { x: foe.x, y: foe.y - foe.height })
  // Whoever lies awake here is glad if it goes on, and has nothing for one who dawdles.
  if (clerkOf(foe).paged < BRISK_STEPS)
    spillCake(run, foldOf(run), foe.y - foe.height)
  setClerk(foe, { paged: 0 })
}

const begin = (foe: Foe, run: Run, { fresh, attacks }: Phase) => {
  const next = opened(foe, run, fresh)[foe.turns] ?? pick(run, attacks)
  foe.attack = openingOf(foe, run) ?? ownWay(foe, run, next)
  foe.turns += 1
  setMood(foe, "windup")
  turnToHero(foe, run)
}

/** The whole of a wind-up, as long as it is on this page. */
const windupOf = ({ attack, cracks }: Foe) => {
  const { windupSteps, isSteady } = ATTACKS[attack]
  return windupSteps * (isSteady ? 1 : PHASES[cracks].pace)
}

/** In how many steps he makes his full stop, if he has begun to. */
export const stepsToStop = (foe: Foe): number | null =>
  foe.attack === "stop" && foe.mood === "windup"
    ? Math.max(1, Math.ceil(windupOf(foe) - foe.moodSteps) + 1)
    : null

const act = (foe: Foe, run: Run) => {
  if (!foe.attack) {
    setClerk(foe, { came: run.hero.x })
    remember(foe, run)
    foe.attack = "wake"
  }
  if (foe.attack === "wake") {
    wake(foe, run)
    return
  }
  const { deaf, wary, paged } = clerkOf(foe)
  setClerk(foe, {
    deaf: Math.max(0, deaf - 1),
    wary: Math.max(0, wary - 1),
    paged: paged + 1,
  })
  const next = PHASES.at(foe.cracks + 1)
  const isInAir = foe.mood === "strike" && foe.attack === "stamp"
  if (next && foe.health <= next.from * HEALTH && !isInAir) crack(foe, run)
  const phase = PHASES[foe.cracks]
  if (!isInAir) settle(foe, run)
  const attack = ATTACKS[foe.attack]
  switch (foe.mood) {
    case "idle":
      turnToHero(foe, run)
      if (foe.attack === "crack") {
        keepSafe(foe)
        if (foe.moodSteps < CRACK_STEPS) break
      } else if (foe.moodSteps < phase.idleSteps) break
      begin(foe, run, phase)
      break
    case "windup": {
      const stepsLeft = windupOf(foe) - foe.moodSteps
      attack.aim?.(foe, run, stepsLeft)
      if (stepsLeft > 0) break
      setMood(foe, "strike")
      break
    }
    case "strike":
      if (attack.strike(foe, run) && foe.mood === "strike") setMood(foe, "rest")
      break
    case "rest": {
      const isRocking = isCaught(foe)
      // Something may have stopped him between two attacks.
      const rests = foe.attack in ATTACKS ? attack.restSteps * phase.pace : 0
      const steps = isRocking ? caughtFor(foe) : rests
      if (foe.moodSteps < steps) break
      if (isRocking) {
        antic(foe, run, "stands")
        setClerk(foe, { wary: WARY_STEPS })
      }
      foe.attack = "ready"
      setMood(foe, "idle")
      break
    }
  }
}

/**
 * A boss: a gravestone that is a clerk. He takes down all that is done in his hall, and
 * a little later all of it is done once more by an echo. No blow gets through his stone
 * but one that he has written down himself: strike where he is going to be, and be gone
 * by then, or it is the hero that is struck.
 */
export const stenotaph: FoeKind = {
  name: "Stenotaph",
  mark: "S",
  width: 208,
  height: 262,
  health: HEALTH,
  weight: 100,
  touch: 13,
  gold: 240,
  isBoss: true,
  flies: true,
  parts: partsOf,
  isHarmless: (foe) => !isDangerous(foe),
  isBodyHarmless: ({ attack }) => attack !== "stamp",
  isStone: true,
  yields(foe) {
    if (clerkOf(foe).isTold) return 1
    if (isLeaning(foe)) return 1
    return isCaught(foe) ? ROCKING_YIELDS : PHASES[foe.cracks].yields
  },
  opening(foe) {
    if (!isCaught(foe)) return null
    const steps = caughtFor(foe)
    return opensFor(steps - foe.moodSteps, steps)
  },
  act,
}
