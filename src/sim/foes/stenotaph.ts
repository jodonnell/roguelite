import { pick } from "@/src/sim/random"
import { spillCake } from "@/src/sim/loot"
import { bookIn, foldOf, hasBlows, turnPage } from "@/src/sim/record"
import { opened, openingOf } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  FOE_GRAVITY,
  type FoeKind,
  keepSafe,
  setMood,
  turnToHero,
} from "./foe"
import { opensFor } from "./opening"
import {
  ATTACKS,
  FLAT_STEPS,
  isLying,
  LIES,
  HOPS_AFTER,
  isDangerous,
  LEAPS_APART,
  MEMOIR_AFTER,
  partsOf,
  READ_AFTER,
  WRITES_STEPS,
} from "./stenotaphAttacks"
import { ownWay, remember } from "./stenotaphIdeas"
import {
  antic,
  clerkOf,
  floorUnder,
  isCaught,
  isWriting,
  setClerk,
  CAUGHT_STEPS,
} from "./stenotaphMind"

/** What he does one after the other, before he has to catch his breath. */
type Row = readonly string[]

/** How he is on each of his pages. */
type Phase = Readonly<{
  /** With so much of his health left, this begins. */
  from: number
  /** His rests are this much of what they are at first. */
  pace: number
  /** What comes first, one after the other. */
  shows: readonly Row[]
  /** Then come any of these. */
  rows: readonly Row[]
  /** So long he pants after a row. */
  breath: number
  /** So many steps later, all that he has written is done again. */
  after: number
  /** He only writes of himself: his first leap of each row. */
  isMemoir?: boolean
}>

const HEALTH = 2100
/** So long he writes on without looking up, if nobody comes near. */
export const WAKE_STEPS = 170
/** Whoever has gone this far, or strikes, has seen enough. */
const SKIPS_AFTER = 330
export const CRACK_STEPS = 84
/** A page that is turned sooner than this is worth a cake. */
export const BRISK_STEPS = 1800
/** As he leans over, a blow does him so much more. */
const CAUGHT_SOFT = 2
/** He writes of nobody who is farther off than this, but goes there first. */
const WRITES_WITHIN = 400
/** Between two things of one row. */
const LINK_STEPS = 6
/** So many blows from one spot, whatever he did, and he falls over on whoever that was. */
const STAYS_FOR = 4
/** At his feet is who is as near as this. */
const AT_HIS_FEET = 250
const HEIGHT = 308

const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 1,
    shows: [
      ["stamp", "notes", "reads"],
      ["cross", "notes", "reads"],
    ],
    rows: [
      ["stamp", "notes", "reads"],
      ["cross", "notes", "reads"],
      ["rule", "notes", "reads"],
    ],
    breath: 80,
    after: READ_AFTER,
  },
  {
    from: 0.67,
    pace: 1,
    shows: [["rule", "notes", "stamp"]],
    rows: [
      ["rule", "notes", "stamp"],
      ["cross", "notes", "stamp"],
    ],
    breath: 95,
    after: HOPS_AFTER,
  },
  {
    from: 0.34,
    pace: 0.9,
    shows: [["cross", "stamp", "rule", "stamp"]],
    rows: [
      ["cross", "stamp", "rule", "stamp"],
      ["rule", "stamp", "cross", "stamp"],
    ],
    breath: 105,
    after: MEMOIR_AFTER,
    isMemoir: true,
  },
]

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
  turnPage(run, PHASES[foe.cracks].after)
  antic(foe, run, `page ${foe.cracks}`, { x: foe.x, y: foe.y - foe.height })
  // Whoever lies awake here is glad if it goes on, and has nothing for one who dawdles.
  if (clerkOf(foe).paged < BRISK_STEPS)
    spillCake(run, foldOf(run), foe.y - foe.height)
  setClerk(foe, { paged: 0, row: [], did: "", isOfHim: false, stays: 0 })
}

/** What he does next: at first what is new, then any of it, but nothing twice. */
const choose = (foe: Foe, run: Run): Row => {
  const { shows, rows } = PHASES[foe.cracks]
  const names = opened(
    foe,
    run,
    shows.map(([name]) => name),
  )
  const name = names[foe.turns]
  if (name) return shows.find(([one]) => one === name) ?? [name]
  const { did } = clerkOf(foe)
  const others = rows.filter(([first]) => first !== did)
  return pick(run, others.length > 0 ? others : rows)
}

/** What he has got to read out is nothing if nobody has struck anything. */
const isBlank = (run: Run) => {
  const book = bookIn(run)
  return !book || !hasBlows(book)
}

/** Nobody gets to see the same thing three times in a row. */
const sparing = (foe: Foe, next: string) => {
  const { last, before } = clerkOf(foe)
  if (next !== last || next !== before) return next
  return next === "rule" ? "cross" : "rule"
}

const isAtHisFeet = (foe: Foe, { hero }: Run) =>
  Math.abs(hero.x - foe.x) < AT_HIS_FEET

/** He has had enough of whoever stays there, unless he is between two leaps for his book. */
const isStoodBy = (foe: Foe, run: Run) => {
  const { stays, row, last } = clerkOf(foe)
  const isBetween = PHASES[foe.cracks].isMemoir && row.length > 0
  const isNew = last !== "flop"
  return isNew && !isBetween && stays >= STAYS_FOR && isAtHisFeet(foe, run)
}

const begin = (foe: Foe, run: Run) => {
  if (isStoodBy(foe, run)) {
    turnToHero(foe, run)
    setClerk(foe, { stays: 0, last: "flop", before: clerkOf(foe).last })
    foe.attack = "flop"
    setMood(foe, "windup")
    return
  }
  const before = clerkOf(foe).row
  const isNew = before.length === 0
  const now = isNew ? choose(foe, run) : before
  const isFar =
    Math.abs(run.hero.x - foe.x) > WRITES_WITHIN &&
    clerkOf(foe).last !== "stamp"
  const [name, ...row] =
    now[0] === "notes" && isFar ? (["stamp", ...now] as const) : now
  const own = openingOf(foe, run)
  if (isNew) {
    foe.turns += 1
    setClerk(foe, { did: name })
  }
  turnToHero(foe, run)
  // His first leap is the one that he is proud of. The second ends the row.
  const isOfHim =
    !!PHASES[foe.cracks].isMemoir && name === "stamp" && row.length > 0
  setClerk(foe, { row, isOfHim, ...(isOfHim && { since: 0 }) })
  if (name === "notes") {
    foe.attack = name
    setMood(foe, "idle")
    antic(foe, run, "writes", { x: foe.x, y: foe.y - foe.height })
    return
  }
  if (isWriting(foe) && name === "stamp" && !isBlank(run))
    antic(foe, run, "goes off", { x: foe.x, y: foe.y - foe.height })
  // There is nothing to read out, so he draws a line under it.
  const next = name === "reads" && isBlank(run) ? "rule" : name
  foe.attack = own ?? sparing(foe, ownWay(foe, next))
  setClerk(foe, { last: foe.attack, before: clerkOf(foe).last })
  setMood(foe, "windup")
}

/** He is through with an attack. He goes on with his row, or has to breathe. */
const finish = (foe: Foe) => {
  // He has lain there long enough after that.
  const isOver = foe.attack !== "flop" && clerkOf(foe).row.length === 0
  foe.attack = isOver ? "tired" : "ready"
  setMood(foe, isOver ? "rest" : "idle")
}

/** He lies on his face, and nobody is under him. */
const isFlat = (foe: Foe) =>
  foe.attack === "flop" && foe.mood === "rest" && clerkOf(foe).hasMissed

/** Counts the blows of whoever doesn't mind what he does. All else is theirs to take. */
const feel = (foe: Foe, run: Run) => {
  const { was, stays } = clerkOf(foe)
  const isHit = foe.health < was
  const isTheirs =
    isCaught(foe) || isWriting(foe) || isLying(foe) || foe.attack === "tired"
  const isNear = isAtHisFeet(foe, run)
  const now = isNear ? stays + (isHit && !isTheirs ? 1 : 0) : 0
  setClerk(foe, { was: foe.health, stays: now })
}

/** The whole of a wind-up, which is the same on each page: one learns it once. */
const windupOf = ({ attack }: Foe) => ATTACKS[attack]?.windupSteps ?? 0

/** In how many steps he lets go of what he winds up for. */
export const stepsToStrike = (foe: Foe): number =>
  foe.mood === "windup" ? Math.max(0, windupOf(foe) - foe.moodSteps) : Infinity

/** In how many steps he makes his full stop, if he has begun to. */
export const stepsToStop = (foe: Foe): number | null =>
  foe.attack === "stop" && foe.mood === "windup"
    ? Math.max(1, Math.ceil(windupOf(foe) - foe.moodSteps) + 1)
    : null

const idle = (foe: Foe, run: Run) => {
  turnToHero(foe, run)
  const { row, since } = clerkOf(foe)
  if (foe.attack === "crack") {
    if (foe.moodSteps < CRACK_STEPS) return
  } else if (isWriting(foe)) {
    if (foe.moodSteps < WRITES_STEPS) return
  } else if (foe.moodSteps < LINK_STEPS) return
  // What he has written of himself is done again on the heels of his last leap.
  const isLast = PHASES[foe.cracks].isMemoir && row.length === 1
  if (isLast && since < LEAPS_APART) return
  begin(foe, run)
}

const act = (foe: Foe, run: Run) => {
  if (!foe.attack) {
    setClerk(foe, { came: run.hero.x, was: foe.health })
    turnPage(run, PHASES[0].after)
    remember(foe, run)
    foe.attack = "wake"
  }
  if (foe.attack === "wake") {
    wake(foe, run)
    return
  }
  const { deaf, paged, since } = clerkOf(foe)
  setClerk(foe, {
    deaf: Math.max(0, deaf - 1),
    paged: paged + 1,
    since: since + 1,
  })
  feel(foe, run)
  foe.height = isLying(foe) ? LIES.high : HEIGHT
  const next = PHASES.at(foe.cracks + 1)
  const isInAir = foe.mood === "strike" && foe.attack === "stamp"
  if (next && foe.health <= next.from * HEALTH && !isInAir) crack(foe, run)
  const { pace, breath } = PHASES[foe.cracks]
  if (!isInAir) settle(foe, run)
  const attack = ATTACKS[foe.attack]
  switch (foe.mood) {
    case "idle":
      idle(foe, run)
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
    case "rest":
      if (isCaught(foe)) {
        if (foe.moodSteps < CAUGHT_STEPS) break
        antic(foe, run, "stands")
      } else if (attack) {
        const rests = isFlat(foe) ? FLAT_STEPS : attack.restSteps * pace
        if (foe.moodSteps >= rests) finish(foe)
        break
      } else if (foe.moodSteps < breath) break
      foe.attack = "ready"
      setMood(foe, "idle")
      break
  }
}

/**
 * A boss: a gravestone that is a clerk. He does a few things in a row, and then takes
 * down all that is done to him. What is written is done again, to whoever stands there:
 * an echo of the hero gives him the same blows once more. On his second page he goes off
 * before that, and has to be drawn back to it. On his last one he writes of nobody but
 * himself, and can be had to leap right under his own echo. Whatever of it catches him has
 * him lean right over, and then every blow counts for more. On whoever stays at his feet he
 * falls flat, and lies there if they step away.
 */
export const stenotaph: FoeKind = {
  name: "Stenotaph",
  mark: "S",
  width: 244,
  height: HEIGHT,
  health: HEALTH,
  weight: 100,
  touch: 10,
  gold: 240,
  isBoss: true,
  flies: true,
  parts: partsOf,
  isHarmless: (foe) => !isDangerous(foe),
  isBodyHarmless: ({ attack }) => attack !== "stamp",
  softness: (foe) => (isCaught(foe) || isFlat(foe) ? CAUGHT_SOFT : 1),
  opening(foe) {
    const steps = isCaught(foe) ? CAUGHT_STEPS : isFlat(foe) ? FLAT_STEPS : 0
    return opensFor(steps - foe.moodSteps, steps)
  },
  act,
}
