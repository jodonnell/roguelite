import { clamp } from "@/src/sim/between"
import type { Foe } from "@/src/sim/foes/foe"
import { leanOf, RIGHTING_STEPS, RIGHTS, WINDUP } from "@/src/sim/foes/pewter"
import type { FoeGlass } from "./figure"

/*
 * All of a Pewter that moves by itself: how it goes over, plods, turns round and rolls
 * back onto its feet, and the lamps that somebody lights in it.
 */

/** So large are its parts in a room. */
export const PEWTER_SCALE = 0.94

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>

/** For so many steps it turns round. */
const TURNS = 14
/** It is never flat, however it is turned. */
const THIN = 0.42
/** It is all but as thick as it is high: that is what one sees of it as it rolls over. */
const ROLLS = 0.74
/** Without a jolt, or it would seem to spin all the way round in one step. */
const SETTLES = 0.7
/** A figure makes itself so narrow in the first steps after a turn: not this one. */
const NARROWED = [0.5, 0.85]
const LAMPS = 6

/** What was seen of each last. */
type Seen = {
  turn: number
  mood: string
  facing: number
  since: number
  rolled: boolean
}
const seen = new WeakMap<Foe, Seen>()

const lookAt = (foe: Foe): Seen => {
  const { mood, facing } = foe
  const last = seen.get(foe) ?? {
    turn: 0,
    mood,
    facing,
    since: TURNS,
    rolled: true,
  }
  const isUpAgain = last.mood === "rest" && mood === "idle"
  const hasTurned = last.facing !== facing
  // A blow can stop it halfway over. Then it falls back onto its feet.
  const settling = isUpAgain ? 0 : last.turn * SETTLES
  const now = {
    turn: mood === "idle" ? settling : leanOf(foe).turn,
    mood,
    facing,
    since: hasTurned ? 0 : last.since + 1,
    // Whoever rolls over looks the other way already.
    rolled: hasTurned ? isUpAgain : last.rolled,
  }
  seen.set(foe, now)
  return now
}

const swing = (part: number) => part * part * (3 - 2 * part)
/** From 0 up to 1 and down again, between two steps of something that comes round. */
const during = (at: number, from: number, to: number) =>
  at <= from || at >= to
    ? 0
    : Math.min(1, 4 * Math.sin((Math.PI * (at - from)) / (to - from)) ** 2)

/** How wide or tall something flat is that turns from -1 to 1, with some depth to it. */
const turned = (part: number, thin = THIN) => {
  const way = -Math.cos(Math.PI * swing(part))
  return Math.abs(way) < thin ? thin * (way < 0 ? -1 : 1) : way
}

/** How wide it is as it turns round. */
const wideOf = ({ since, rolled }: Seen): number =>
  (rolled ? 1 : turned(clamp(since / TURNS, 0, 1))) / (NARROWED[since] ?? 1)

/** Somebody goes up its stairs with a light: a window after the other, to the top. */
const lampsOf = ({ mood, moodSteps }: Foe, time: number) => {
  const { gathers, towers, leans } = WINDUP
  const every = (towers + 4 - gathers) / LAMPS
  const lit = (i: number) => {
    if (mood === "windup") {
      const flares = moodSteps > leans ? 0.22 : 0
      return clamp((moodSteps - gathers - i * every) / 5, 0, 1) + flares
    }
    if (mood === "strike") return 1.15
    // They go out as it lands.
    return mood === "rest" ? clamp(1 - moodSteps / 8, 0, 1) : 0
  }
  return Object.fromEntries(
    Array.from({ length: LAMPS }, (_, i) => {
      const light = lit(i)
      const flicker = light * 0.06 * Math.sin(time * 0.5 + i * 2.1)
      const size = light + flicker - 1
      return [`lamp${i}`, { tall: size, wide: size }]
    }),
  )
}

const PAWS = [
  ["pawBack", 0],
  ["pawBackFar", Math.PI],
  ["pawMiddle", 4.4],
  ["pawMiddleFar", 4.4 + Math.PI],
  ["pawFront", 2.4],
  ["pawFrontFar", 2.4 + Math.PI],
] as const

const allPaws = (make: (phase: number, i: number) => Pose[string]) =>
  Object.fromEntries(PAWS.map(([name, phase], i) => [name, make(phase, i)]))

/** An old dog: it plods, its tail end comes after the rest, and now and then it sighs. */
const stands = (time: number, walked: number, ahead: number): Pose => {
  const pace = walked / 9
  const goes = clamp(Math.abs(ahead) * 2, 0, 1)
  const breath = Math.sin(time * 0.055)
  const late = Math.sin(time * 0.055 - 0.9)
  const last = Math.sin(time * 0.055 - 1.8)
  const at = time % 560
  const sniffs = during(at, 60, 150)
  const wags = during(at, 190, 290)
  const sighs = during(at, 330, 400)
  const scratches = during(at, 430, 510) * (1 - goes)
  const snuffle = sniffs * Math.sin(time * 0.7)
  const itch = scratches * Math.sin(time * 0.95)
  return {
    middle: {
      y: goes * Math.sin(pace * 2 + 1) * 2 - sighs * 1,
      turn: goes * Math.sin(pace) * 0.025,
    },
    back: {
      turn:
        late * 0.02 +
        goes * Math.sin(pace - 1.2) * 0.07 +
        wags * Math.sin(time * 0.3) * 0.045 -
        scratches * 0.07,
    },
    front: {
      turn:
        breath * 0.015 + goes * Math.sin(pace + 1.2) * 0.055 + sniffs * 0.03,
    },
    face: {
      x: sniffs * 3 + goes * Math.sin(pace * 2) * 2,
      y:
        breath * 2 +
        goes * Math.sin(pace * 2 + 2) * 4 +
        sniffs * 4 +
        snuffle * 1.5 -
        sighs * 1,
      turn: breath * 0.03 + sniffs * 0.1 - sighs * 0.05 + itch * 0.05,
    },
    nose: { y: snuffle * 1.6, wide: snuffle * 0.1 },
    maw: { tall: sighs * 0.62, wide: sighs * 0.3 },
    chin: { y: sighs * 7 },
    browNear: { y: -sighs * 6 - sniffs * 2, turn: -sighs * 0.2 },
    browFar: { y: -sighs * 6 - sniffs * 2, turn: sighs * 0.2 },
    cushionFront: { tall: breath * 0.09 + sighs * 0.3 },
    cushion: { tall: late * 0.09 + sighs * 0.3 },
    cushionBack: { tall: last * 0.09 + sighs * 0.2 },
    tail: {
      turn:
        wags * (0.5 + 0.5 * Math.sin(time * 0.3)) * 0.5 +
        Math.sin(time * 0.04) * 0.12,
    },
    ...allPaws((phase, i) => ({
      turn: goes * Math.sin(pace + phase) * 0.36 + (i === 0 ? itch * 0.5 : 0),
      y:
        -goes * Math.max(0, Math.cos(pace + phase)) * 7 -
        (i === 0 ? scratches * 5 : 0),
    })),
  }
}

/** It totters on its front end, more and more. */
const towers = ({ moodSteps }: Foe): Pose => {
  const { heaves, towers: from, leans } = WINDUP
  const isUp = clamp((moodSteps - heaves) / (from - heaves), 0, 1)
  const held = clamp((moodSteps - from) / (leans - from), 0, 1)
  const sway = Math.sin(moodSteps * 0.5) * held
  const strains = Math.sin(moodSteps * 1.7) * isUp
  return {
    back: { turn: sway * 0.07 },
    front: { turn: -sway * 0.03 },
    face: { turn: sway * 0.03, tall: strains * 0.012 },
    jowlNear: { turn: strains * 0.05 },
    jowlFar: { turn: -strains * 0.05 },
    ...allPaws((phase, i) => ({
      turn:
        i > 3
          ? strains * 0.03
          : Math.sin(moodSteps * 0.35 + phase) * 0.16 * isUp,
    })),
  }
}

/** On its back it paddles and rocks, sinks back, pants, and tries once more. */
const lies = ({ moodSteps }: Foe): Pose => {
  const tries = during(moodSteps, 18, 52) + during(moodSteps, 66, RIGHTS + 2)
  const pants = Math.sin(moodSteps * 0.26)
  const rocks = Math.sin(moodSteps * 0.23) * tries
  const part = clamp((moodSteps - RIGHTS) / RIGHTING_STEPS, 0, 1)
  const gives = pants * 0.05 * (1 - tries)
  // It rolls over as dogs do: its head first, bent like a bow, and its tail end last.
  const rolls = Math.sin(Math.PI * part)
  const side = part < 0.5 ? 1 : -1
  const late = Math.sin(Math.PI * clamp(part * 1.5 - 0.5, 0, 1))
  return {
    all: {
      turn: rocks * 0.035,
      tall: -turned(part, ROLLS) - 1,
      y: -rolls * 20,
    },
    middle: { tall: gives },
    back: { turn: rocks * 0.06 - late * side * 0.3 },
    front: { turn: -rocks * 0.05 + rolls * side * 0.24 },
    face: {
      turn: pants * 0.06 - rocks * 0.16 + rolls * side * 0.4,
      y: pants * 1.5,
    },
    maw: { tall: pants * 0.12 },
    tongue: { tall: pants * 0.16, turn: rocks * 0.4 },
    tail: { turn: rocks * 0.5 },
    ...allPaws((phase, i) => ({
      turn:
        Math.sin(moodSteps * 0.55 + phase) * 0.85 * tries +
        Math.sin(moodSteps * 0.13 + i * 1.7) * 0.16,
      tall: -0.2 + Math.cos(moodSteps * 0.55 + phase) * 0.16 * tries,
    })),
  }
}

const merge = (...poses: readonly Pose[]): Pose => {
  const sum: Record<string, Record<string, number>> = {}
  for (const pose of poses) {
    for (const [part, place] of Object.entries(pose)) {
      const own = (sum[part] ??= {})
      for (const [name, value] of Object.entries(place)) {
        own[name] = (own[name] ?? 0) + value
      }
    }
  }
  return sum
}

const acting = (
  foe: Foe,
  time: number,
  walked: number,
  ahead: number,
): Pose => {
  if (foe.isAsleep) return {}
  switch (foe.mood) {
    case "idle":
      return stands(time, walked, ahead)
    case "windup":
      return towers(foe)
    case "strike":
      return {}
    case "rest":
      return lies(foe)
  }
}

export const stirPewter: Stirs = ({ foe, time, walked, ahead }) => {
  const last = lookAt(foe)
  const { turn, since, rolled } = last
  const wide = wideOf(last)
  const turning = rolled ? 0 : during(since, 0, TURNS)
  const tucked = 0.7 * (1 - clamp((since - 8) / 14, 0, 1))
  return merge(
    {
      all: {
        turn,
        x: leanOf(foe, turn).aside / PEWTER_SCALE,
        y: -turning * 3,
        wide: wide - 1,
      },
      // Its head is round first, and its tail end last.
      face: { y: -turning * 2, turn: -turning * 0.12 },
      back: { turn: turning * 0.1 },
      // It is drawn in until it has swung round too.
      tail: { wide: -tucked, tall: -tucked },
    },
    acting(foe, time, walked, ahead),
    lampsOf(foe, time),
  )
}

/**
 * It is a long way through it: its head is driven in, its back buckles, and its other end
 * only hears of it. Its ears and jowls fly on.
 */
export const wincePewter: NonNullable<FoeGlass["winces"]> = ({
  much,
  away,
}) => ({
  front: { x: away * much * 6, turn: -much * 0.17 },
  middle: { y: -much * 5 },
  back: { turn: much * 0.17 },
  face: {
    x: away * much * 13,
    y: -much * 4,
    turn: away * much * 0.34,
    tall: -much * 0.1,
    wide: much * 0.07,
  },
  maw: { tall: much * 0.7, wide: much * 0.15 },
  chin: { y: much * 9 },
  browNear: { y: much * 5, turn: much * 0.5 },
  browFar: { y: much * 5, turn: -much * 0.5 },
  nearEar: { turn: -away * much * 2 },
  farEar: { turn: -away * much * 1.6 },
  jowlNear: { turn: -away * much * 1.1 },
  jowlFar: { turn: -away * much * 1.1 },
  cushion: { tall: much * 0.5 },
  cushionBack: { tall: much * 0.4 },
  cushionFront: { tall: much * 0.5 },
  tail: { turn: much * 1.1 },
  pawFront: { turn: -much * 0.5 },
  pawFrontFar: { turn: -much * 0.3 },
  pawBack: { turn: much * 0.4 },
})
