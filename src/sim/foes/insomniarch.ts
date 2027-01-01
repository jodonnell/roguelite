import { type Box, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { isPlunging } from "@/src/sim/hero"
import { pick } from "@/src/sim/random"
import { opened } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import { plungeBox, swingBox } from "@/src/sim/strike"
import { opensFor } from "./opening"
import { type Felt, type Foe, type FoeKind, setMood } from "./foe"
import { antic, ATTACKS, partsOf, walkTo } from "./insomniarchAttacks"
import {
  AWAKE,
  EAR_FAR,
  earBox,
  earOf,
  loudIn,
  setVigil,
  sideOf,
  TREADS,
  treadsBy,
  vigilOf,
} from "./insomniarchEars"

/** How he is after each time that he has cracked. */
type Phase = Readonly<{
  from: number
  pace: number
  /** What he does one after the other. "hears" goes by what he has heard last. */
  course: readonly string[]
  fury: number
}>

const HEALTH = 1120
export const PHASES: readonly Phase[] = [
  { from: 1, pace: 1, course: ["hears"], fury: 1 },
  { from: 0.72, pace: 0.88, course: ["sheep", "hears", "hears"], fury: 1.1 },
  {
    from: 0.42,
    pace: 0.78,
    course: ["clocks", "hears", "sheep", "hears"],
    fury: 1.2,
  },
]
export const WAKE_STEPS = 80
const SKIPS_AFTER = 130
const SKIPS_FROM = 20
const CRACK_STEPS = 44
/** He stands there for a moment before he does anything, with his ears up. */
const PRICKS_STEPS = 18
/** He bends down, and comes up again, by so much in a step. */
const BENDS = 1 / 34
const RISES = 1 / 9
/** He goes about quickly, and slowly once his ear is near somebody. */
const GOES = 10
const GROPES = 4.4
const NEARLY = 2.6 * CELL
/** So near his ear hears one breathe. */
const BREATH = 90
/** It stops right before whoever breathes there, so that it is seen. */
const BEFORE = 50
/** He listens there for so long, and then believes that there is nobody. */
export const LISTENS = 66
/** Nobody has been found for so long: then he gives up as well. */
const GIVES_UP = 260
export const DEAF_STEPS = 112
const DOZE_STEPS = 128
const SHRUG_STEPS = 46
/** A blow that was begun while he wonders still gets into his ear. */
const WONDERS = 8
/** So much of his rest is left to him if it is loud. */
const STIRRED = 0.6
const NEAR = 4.6 * CELL
/** Blows do so much while he is up, has his ear at one, hangs on his pole, or lies open. */
const SOFT = { up: 0.45, ear: 1.1, rest: 1, open: 2 }
/** A bang in the ear is as bad from a light hand as from a heavy one. */
const EAR_HURTS = 160
const AFAR = 0.3
/** Right at his feet he rather takes the crook. */
const AT_HIS_FEET = 3.2 * CELL

const phaseOf = ({ cracks }: Foe) => PHASES[cracks]
/** He hears nothing at all: stars, or sheep. */
export const isOpen = ({ attack, mood }: Foe) =>
  mood === "rest" && (attack === "deaf" || attack === "doze")
export const isListening = ({ attack, mood }: Foe) =>
  attack === "listen" && mood === "idle"

const hear = (foe: Foe, run: Run) => {
  const { quiet } = vigilOf(foe)
  const isNear = Math.abs(foe.x - run.hero.x) < NEAR
  const heard = isOpen(foe) || foe.attack === "wake" ? null : loudIn(run)
  if (heard === null) setVigil(foe, { quiet: quiet + 1, isNear })
  else setVigil(foe, { quiet: 0, heard, isNear })
}

const bend = (foe: Foe, to: 0 | 1) => {
  const { lean } = vigilOf(foe)
  if (lean === to) return
  const next = to > lean ? lean + BENDS : lean - RISES
  setVigil(foe, { lean: Math.max(0, Math.min(1, next)) })
}

const prick = (foe: Foe) => {
  foe.attack = ""
  setMood(foe, "idle")
  foe.vx = 0
}

const begin = (foe: Foe, run: Run, attack: string) => {
  const { heard } = vigilOf(foe)
  foe.attack = attack
  foe.aimX = heard ?? run.hero.x
  setMood(foe, "windup")
  setVigil(foe, { heard: null, cone: null, sent: 0, at: 0, doubt: 0 })
  setVigil(foe, { last: attack })
  foe.facing = sideOf(foe, foe.aimX)
}

const listen = (foe: Foe) => {
  foe.attack = "listen"
  setMood(foe, "idle")
  setVigil(foe, { at: 0, doubt: 0, trodden: 0, last: "listen" })
}

/** He strikes where it was loud. Otherwise he comes to listen. */
const goByEar = (foe: Foe, run: Run) => {
  const { heard, last } = vigilOf(foe)
  if (heard === null) {
    listen(foe)
    return
  }
  const isAtHisFeet = Math.abs(heard - foe.x) < AT_HIS_FEET
  const mayCrook = isAtHisFeet && last !== "crook"
  begin(foe, run, mayCrook ? pick(run, ["snuff", "crook"]) : "snuff")
}

const next = (foe: Foe, run: Run) => {
  const { course } = phaseOf(foe)
  const isFirst = foe.cracks === 0 && foe.turns === 0
  const [opening] = opened(foe, run, course)
  const what = isFirst ? opening : course[foe.turns % course.length]
  foe.turns += 1
  if (what === "hears") goByEar(foe, run)
  else begin(foe, run, what)
}

const fallOpen = (foe: Foe, run: Run, how: "deaf" | "doze") => {
  foe.attack = how
  setMood(foe, "rest")
  setVigil(foe, { heard: null, at: 0, doubt: 0, cone: null })
  foe.vx = 0
  antic(foe, run, how === "deaf" ? "deafened" : "dozes")
}

/** He bends down, and feels his way to whoever breathes there. */
const goOnListening = (foe: Foe, run: Run) => {
  const { hero, stats } = run
  const { heard, lean, at, doubt, trodden } = vigilOf(foe)
  if (doubt > 0) {
    // Was that something?
    foe.vx = 0
    setVigil(foe, { doubt: doubt - 1 })
    if (doubt === 1) begin(foe, run, "snuff")
    return
  }
  const isTrodden = trodden >= TREADS
  if (heard !== null || isTrodden) {
    setVigil(foe, { heard: heard ?? hero.x })
    if (at > 0) {
      setVigil(foe, { doubt: stats.windup + stats.active + WONDERS })
      antic(foe, run, "wonders", earOf(foe).x)
    } else begin(foe, run, "snuff")
    return
  }
  const ear = earOf(foe)
  const far = Math.abs(ear.x - hero.x)
  if (far > EAR_FAR * 1.2) foe.facing = sideOf(foe, hero.x)
  const wanted = hero.x - foe.facing * (EAR_FAR + BEFORE)
  const isThere = far < BREATH && lean === 1
  const speed = far < NEARLY ? GROPES : GOES
  walkTo(foe, run, wanted, (isThere ? 1 : speed) / phaseOf(foe).pace)
  bend(foe, far < 5 * CELL ? 1 : 0)
  setVigil(foe, { trodden: trodden + treadsBy(foe, run) })
  if (isThere) {
    if (at === 0) antic(foe, run, "listens", ear.x)
    setVigil(foe, { at: at + 1 })
  }
  const isNobody = at > LISTENS * phaseOf(foe).pace
  if (!isNobody && foe.moodSteps < GIVES_UP) return
  foe.attack = "shrug"
  setMood(foe, "rest")
  setVigil(foe, { at: 0 })
  foe.vx = 0
  antic(foe, run, "shrugs")
}

const attack = (foe: Foe, run: Run) => {
  const { windupSteps, warn, strike, restSteps } = ATTACKS[foe.attack]
  const { pace } = phaseOf(foe)
  if (foe.mood === "windup") {
    bend(foe, 0)
    const steps = windupSteps * pace
    warn(foe, run, foe.moodSteps / steps)
    if (foe.moodSteps >= steps) setMood(foe, "strike")
  } else if (foe.mood === "strike") {
    if (!strike(foe, run)) return
    const { heard, sent } = vigilOf(foe)
    if (foe.attack === "sheep" && heard === null && sent > 0) {
      fallOpen(foe, run, "doze")
      return
    }
    if (foe.attack === "sheep") antic(foe, run, "loses")
    setMood(foe, "rest")
  } else {
    foe.vx = 0
    // Whoever is loud meanwhile has him up again sooner.
    const isStirred = vigilOf(foe).heard !== null
    if (foe.moodSteps < restSteps * pace * (isStirred ? STIRRED : 1)) return
    setVigil(foe, { cone: null })
    prick(foe)
  }
}

const wake = (foe: Foe, run: Run) => {
  foe.safeSteps = 2
  foe.vx = 0
  foe.vy = 0
  if (foe.moodSteps <= 1) {
    foe.aimX = run.hero.x
    foe.facing = sideOf(foe, run.hero.x)
  }
  const isPastDoor = Math.abs(run.hero.x - foe.aimX) > SKIPS_AFTER
  if (isPastDoor && foe.moodSteps > SKIPS_FROM) foe.moodSteps = WAKE_STEPS
  if (foe.moodSteps < WAKE_STEPS) return
  antic(foe, run, "wakes")
  prick(foe)
}

const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.turns = 0
  foe.attack = "crack"
  setMood(foe, "rest")
  foe.vx = 0
  setVigil(foe, { heard: null, cone: null, at: 0, doubt: 0 })
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height * 0.9 })
  antic(foe, run, "cracks")
}

const LASTS: Readonly<Record<string, number>> = {
  deaf: DEAF_STEPS,
  doze: DOZE_STEPS,
  shrug: SHRUG_STEPS,
  crack: CRACK_STEPS,
}

const act = (foe: Foe, run: Run) => {
  if (!foe.vigil) {
    foe.vigil = AWAKE
    if (foe.mood === "idle") foe.attack = "wake"
  }
  foe.vy = 0
  hear(foe, run)
  if (foe.attack === "wake") {
    wake(foe, run)
    return
  }
  const after = PHASES.at(foe.cracks + 1)
  const mayCrack = foe.mood !== "strike" && !isOpen(foe)
  if (after && foe.health <= after.from * HEALTH && mayCrack) crack(foe, run)
  if (isListening(foe)) goOnListening(foe, run)
  else if (foe.mood === "rest" && foe.attack in LASTS) {
    foe.vx = 0
    if (foe.attack !== "deaf") bend(foe, 0)
    if (foe.moodSteps < LASTS[foe.attack]) return
    // Nobody is there, and yet he makes sure of it.
    if (foe.attack === "shrug") begin(foe, run, "crook")
    else prick(foe)
  } else if (foe.attack in ATTACKS && foe.mood !== "idle") attack(foe, run)
  else if (foe.mood === "idle") {
    bend(foe, 0)
    foe.vx = 0
    const { heard } = vigilOf(foe)
    foe.facing = sideOf(foe, heard ?? run.hero.x)
    if (foe.moodSteps >= PRICKS_STEPS * phaseOf(foe).pace) next(foe, run)
  } else prick(foe)
}

/** Whether what has hit him has gone into his ear. */
const hasMetEar = (ear: Box, { hero, stats }: Run): boolean => {
  const blow = isPlunging(hero) ? plungeBox(hero) : swingBox(hero, stats)
  if (blow) return overlaps(blow, ear)
  // What else hits him comes from as near as this.
  return Math.abs(hero.x - (ear.left + ear.right) / 2) < 2.5 * CELL
}

const deafen = (foe: Foe, run: Run) => {
  foe.health = Math.max(1, foe.health - EAR_HURTS)
  fallOpen(foe, run, "deaf")
}

/** His own clock goes off in his ear, or somebody is loud right into it. */
const feels = (foe: Foe, run: Run, { kind, look }: Felt) => {
  if (!foe.vigil || isOpen(foe) || foe.attack === "wake") return
  if (look === "alarm") {
    deafen(foe, run)
    return
  }
  const ear = earBox(foe)
  const isLate = !isListening(foe) || vigilOf(foe).at === 0
  if (!ear || isLate || kind === "find") return
  if (hasMetEar(ear, run)) deafen(foe, run)
}

/** Through so much flannel a blow from afar is hardly felt. */
const softness = (foe: Foe): number =>
  softnessNear(foe) * (vigilOf(foe).isNear ? 1 : AFAR)

const softnessNear = (foe: Foe): number => {
  if (isOpen(foe)) return SOFT.open
  if (isListening(foe) && vigilOf(foe).at > 0) return SOFT.ear
  // While he counts he minds nothing else. But who strikes then is heard, and he won't doze.
  const isCounting = foe.attack === "sheep" && foe.mood === "strike"
  return foe.mood === "rest" || isCounting ? SOFT.rest : SOFT.up
}

/**
 * A boss: the first king of the castle, who asked for a little quiet three hundred years
 * ago, and hasn't slept since. He has a mask over his eyes, and goes by what he hears: he
 * strikes where it was loud last. If it is quiet he bends down to listen, and whoever has
 * held still until then may shout into his ear.
 */
export const insomniarch: FoeKind = {
  name: "Insomniarch",
  mark: "M",
  width: 150,
  height: 330,
  health: HEALTH,
  fury: ({ cracks }) => PHASES[cracks].fury,
  weight: 100,
  touch: 32,
  gold: 220,
  isBoss: true,
  flies: true,
  parts: partsOf,
  isHarmless: ({ mood }) => mood !== "strike",
  isBodyHarmless: () => true,
  softness,
  opening(foe) {
    if (!isOpen(foe)) return null
    const steps = LASTS[foe.attack]
    return opensFor(steps - foe.moodSteps, steps)
  },
  feels,
  act,
}
