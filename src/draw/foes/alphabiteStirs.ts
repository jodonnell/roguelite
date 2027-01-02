import { clamp } from "@/src/sim/between"
import { letterOf, REST, WINDUP } from "@/src/sim/foes/alphabite"
import type { Foe } from "@/src/sim/foes/foe"
import { LOOKS_STEPS } from "@/src/sim/sight"
import type { FoeGlass } from "./figure"
import { flinchOf, SLACK } from "./flinch"
import { together } from "./together"

/*
 * All of an Alphabite that moves by itself: how it waddles, turns round, chews, and tugs at
 * the floor that its teeth are in.
 */

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>
type Moment = Parameters<Stirs>[0]

const TUG_EVERY = 14
const TUG_STEPS = 9
/** How far it is in a tug, from 0 to 1, or -1 if it gathers strength for the next. */
const tugOf = (steps: number) => {
  const since = steps - REST.tugs
  if (since < 0 || steps >= REST.pops) return -1
  const at = since % TUG_EVERY
  return at < TUG_STEPS ? at / TUG_STEPS : -1
}
export const isTugging = (steps: number) => tugOf(steps) >= 0

/** From 0 up to 1 and down again, between two steps of something that comes round. */
const during = (at: number, from: number, to: number) =>
  at <= from || at >= to
    ? 0
    : Math.min(1, 1.6 * Math.sin((Math.PI * (at - from)) / (to - from)))
const arc = (at: number, from: number, to: number) =>
  at <= from || at >= to ? 0 : Math.sin((Math.PI * (at - from)) / (to - from))

/** For so many steps it turns round, and it is never flat. */
const TURNS = 9
const THIN = 0.4
/** A figure makes itself so narrow in the first steps after a turn: not this one. */
const NARROWED = [0.5, 0.85]
const turns = new WeakMap<Foe, { facing: number; since: number }>()

const turnsRound = (foe: Foe): Pose => {
  const last = turns.get(foe) ?? { facing: foe.facing, since: TURNS }
  const since = last.facing === foe.facing ? last.since + 1 : 0
  turns.set(foe, { facing: foe.facing, since })
  if (since >= TURNS) return {}
  const part = since / TURNS
  const way = -Math.cos(Math.PI * part)
  const wide = Math.abs(way) < THIN ? THIN * (way < 0 ? -1 : 1) : way
  return {
    all: {
      wide: wide / (NARROWED[since] ?? 1) - 1,
      y: -Math.sin(Math.PI * part) * 8,
    },
  }
}

/** What each letter does when nothing happens. */
const HABITS: Readonly<
  Record<ReturnType<typeof letterOf>, (at: number) => Pose>
> = {
  // It yawns, as wide as a book.
  a(at) {
    const yawn = during(at, 90, 150)
    return {
      upper: { turn: -yawn * 0.6 },
      maw: { tall: yawn * 0.5, turn: -yawn * 0.28 },
      tongue: { wide: yawn * 0.5, tall: yawn },
      letter: { turn: -yawn * 0.16, tall: yawn * 0.06 },
    }
  },
  // It chews on something that it has read.
  b(at) {
    const chews = during(at, 60, 160)
    const bite = Math.max(0, Math.sin(at * 0.42)) * chews
    return {
      upper: { turn: -bite * 0.17, y: -bite * 3 },
      lower: { x: bite * 2 },
      maw: { tall: bite * 0.16 },
      letter: { tall: -bite * 0.05 },
    }
  },
  // It throws its dot into the air, and catches it.
  i(at) {
    const ducks = arc(at, 80, 92) + arc(at, 124, 136)
    return {
      dot: { y: -arc(at, 90, 126) * 30, turn: 0 },
      letter: { tall: -ducks * 0.16, y: ducks * 2, wide: ducks * 0.08 },
    }
  },
}
const HABIT_EVERY = 250

/** And all of them: a foot that taps four times, and a flourish that stretches. */
const taps = (at: number): Pose => {
  const waits = during(at, 178, 236)
  const tap = Math.max(0, Math.sin((at - 178) * 0.43)) * waits
  return {
    letter: { turn: -waits * 0.09, y: -waits },
    nearFoot: { turn: -tap * 0.6, y: -tap * 2 },
    flourish: { turn: -waits * 0.3 },
    curl: { turn: -waits * 0.8 },
    dot: { x: -waits * 3 },
  }
}

/** Who ran away looks over its shoulder: its eye first, then its head, and its flourish last. */
const glances = (at: number): Pose => {
  const eye = during(at, 6, 52)
  const head = during(at, 13, 58)
  const tail = during(at, 20, 66)
  // And once more, as it can't believe that nobody is there.
  const again = arc(at, 60, 76)
  const look = { x: -eye * 6 - again * 5, y: -again * 2 }
  return {
    eyes: look,
    lowEye: look,
    dotEye: look,
    upper: { turn: -head * 0.09 },
    dot: { x: -head * 7 - again * 3, y: -head * 2 },
    letter: { turn: -head * 0.1, tall: head * 0.05, wide: -head * 0.03 },
    flourish: { turn: tail * 0.3 },
    curl: { turn: tail * 0.5 },
  }
}

/**
 * It has just seen somebody, and nearly jumps out of its ink: it shrinks, goes up with its
 * head far ahead of the rest, and comes down flat.
 */
const starts = (seen: number): Pose => {
  const shrinks = arc(seen, 0, 5)
  const up = arc(seen, 3, 15)
  const late = arc(seen, 6, 19)
  const lands = arc(seen, 14, 22)
  const flat = shrinks + lands
  const wide = Math.min(1, up + late) * 0.22
  const eye = { wide, tall: wide }
  return {
    letter: {
      y: -up * 14 + flat * 2,
      tall: up * 0.2 - flat * 0.2,
      wide: flat * 0.14 - up * 0.1,
    },
    upper: { turn: -late * 0.3 },
    maw: { tall: late * 0.25 },
    dot: { y: -late * 24 + flat * 3 },
    eyes: eye,
    lowEye: eye,
    dotEye: eye,
    farFoot: { y: -up * 10, turn: up * 0.7 },
    nearFoot: { y: -late * 9, turn: -late * 0.7 },
    flourish: { turn: up * 0.7 - lands * 0.3 },
    curl: { turn: -late * 1.1 + lands * 0.4 },
  }
}

/**
 * It goes as one walks a heavy chest: over one corner, and over the other. Each of its
 * steps has its teeth clack.
 */
const waddles = (walked: number, goes: number): Pose => {
  const pace = walked / 11
  const side = Math.sin(pace)
  const up = Math.abs(Math.cos(pace))
  return {
    letter: { turn: goes * (side * 0.17 + 0.07), y: -goes * up * 8 },
    upper: { turn: -goes * up * 0.16 },
    maw: { tall: goes * up * 0.16 },
    flourish: { turn: -goes * side * 0.35 + goes * 0.3 },
    farFoot: {
      turn: goes * side * 0.6,
      y: -goes * Math.max(0, Math.cos(pace)) * 10,
    },
    nearFoot: {
      turn: -goes * side * 0.6,
      y: -goes * Math.max(0, -Math.cos(pace)) * 10,
    },
  }
}

const stands: Stirs = ({ foe, time, walked, ahead }) => {
  const goes = clamp(Math.abs(ahead) * 0.8, 0, 1)
  const breath = Math.sin(time * 0.075)
  if (foe.attack === "ducks") return {}
  if (foe.attack === "leans") {
    // They can hardly wait: a foot drums, and their teeth chatter.
    const drums = Math.sin(time * 0.6)
    return {
      nearFoot: { turn: Math.min(0, drums) * 0.4 },
      upper: { turn: -Math.max(0, drums) * 0.1 },
      maw: { tall: Math.max(0, drums) * 0.1 },
      flourish: { turn: Math.sin(time * 0.3) * 0.2 },
    }
  }
  const seen = foe.looks > 0 ? LOOKS_STEPS - foe.looks : 0
  const at = time % HABIT_EVERY
  const isCalm = goes === 0 && seen === 0
  const habits = isCalm
    ? [glances(at), HABITS[letterOf(foe)](at), taps(at)]
    : []
  return together(waddles(walked, goes), ...habits, starts(seen), {
    letter: {
      turn: (1 - goes) * Math.sin(time * 0.05) * 0.045,
      tall: breath * 0.02,
    },
    dot: { y: -(1 + breath) * 1.5 },
    flourish: { turn: Math.sin(time * 0.047) * 0.14 },
    curl: { turn: Math.sin(time * 0.047 - 1.1) * 0.2 },
  })
}

/** With its mouth open it shakes more and more, and its tongue and its flourish lash. */
const holds: Stirs = ({ foe: { moodSteps }, time }) => {
  const { gathers, holds: from, rings } = WINDUP
  const open = clamp((moodSteps - gathers) / (from - gathers), 0, 1)
  const held = clamp((moodSteps - from) / (rings - from), 0, 1)
  const isRinging = moodSteps >= rings
  const shakes = isRinging ? 0 : Math.sin(time * 1.5) * (0.2 + held) * open
  return {
    letter: { x: shakes * 1.4 },
    upper: { turn: shakes * 0.05 },
    lower: { turn: -shakes * 0.03 },
    tongue: { turn: Math.sin(time * 0.33) * 0.12 * open - 0.06 * open },
    curl: { turn: Math.sin(time * 0.4 - 1.2) * 0.4 * held },
    flourish: { turn: Math.sin(time * 0.4) * 0.3 * held * (isRinging ? 0 : 1) },
    swallowed: { tall: Math.sin(time * 0.5) * 0.08 * open },
    dot: { y: shakes * 2 },
  }
}

/** Its teeth are stuck. It paddles, tugs, and sinks back, until it comes off. */
const isStuck = ({ foe: { moodSteps }, time }: Moment): Pose => {
  if (moodSteps >= REST.pops) {
    const up = arc(moodSteps, REST.pops, REST.pops + 11)
    return { all: { y: -up * 20 }, dot: { y: -up * 16 } }
  }
  const tug = tugOf(moodSteps)
  const pull = tug < 0 ? 0 : Math.sin(Math.PI * tug)
  const paddle = Math.sin(time * (tug < 0 ? 0.3 : 1.1))
  const thuds = Math.exp(-moodSteps / 5) * Math.sin(moodSteps * 1.1)
  const pants = tug < 0 ? Math.sin(time * 0.28) : 0
  return {
    letter: {
      y: -pull * 17,
      turn: -pull * 0.34 + thuds * 0.16,
      tall: pants * 0.05 + pull * 0.05,
      wide: pull * 0.16,
    },
    upper: { turn: pull * 0.08 },
    flourish: { turn: pull * 0.5 + pants * 0.12 + thuds * 0.8, y: -pull * 10 },
    curl: { turn: -pull * 0.9 },
    farFoot: { turn: paddle * 0.55, y: -pull * 14 },
    nearFoot: { turn: -paddle * 0.55, y: -pull * 14 },
    dot: { x: pants * 1.5 },
  }
}

/** A blow throws its mouth open, and its flourish straightens out like a spring. */
const isStruck = ({ foe, time }: Moment): Pose => {
  const flinch = flinchOf(foe, time, SLACK)
  if (!flinch) return {}
  const { much, muchLater, left } = flinch
  const [late, last] = [3, 6].map(muchLater)
  const open = Math.max(0, late)
  const rings = Math.sin(time * 1.1) * left
  return {
    letter: {
      turn: -much * 0.34,
      y: -Math.max(0, much) * 12,
      tall: much * 0.12,
      wide: -much * 0.08,
    },
    upper: { turn: -open * 0.75 },
    lower: { turn: open * 0.12 },
    maw: { wide: open, tall: open * 0.75, turn: -open * 0.3 },
    tongue: { wide: open * 0.9, tall: open * 0.9, turn: -last * 0.5 },
    flourish: { turn: much * 0.8 + rings * 0.12, wide: much * 0.2 },
    curl: { turn: late * 1.3 + rings * 0.35 },
    dot: { x: -late * 12, y: -open * 26 },
    farFoot: { turn: -much * 0.9, y: -Math.max(0, much) * 7, x: -much * 5 },
    nearFoot: { turn: -late * 1.1, y: -open * 11, x: much * 7 },
  }
}

const stirsIn = {
  idle: stands,
  windup: holds,
  strike: () => ({}),
  rest: isStuck,
}

export const stirAlphabite: Stirs = (moment) => {
  const { foe, time } = moment
  const turning = turnsRound(foe)
  // It snores, and its flourish goes up and down with that.
  if (foe.isAsleep)
    return together(turning, {
      flourish: { turn: Math.sin(time * 0.05) * 0.15 },
    })
  return together(turning, stirsIn[foe.mood](moment), isStruck(moment))
}
