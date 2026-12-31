import type { Foe, Part } from "./foe"

/** From the middle of its feet: how far ahead the middle of a claw is, and up. */
type Place = Readonly<{ ahead: number; up: number }>
/** The claw before it, and the one behind it. */
type Pose = readonly [Place, Place]

type Moves = Readonly<{
  windup: Pose
  strike: Pose
  rest: Pose
  /** From where the wind-up begins, if it isn't calm then. */
  from?: Pose
  /** For how many steps of the strike they hurt, if not in all of it. */
  hurtsFor?: number
}>

const WIDTH = 100
const HEIGHT = 74
/** So long they take to get to where a mood has them. */
const RAISE_STEPS = 16
const STRIKE_STEPS = 4
const BACK_STEPS = 10

/** Both do the same, one on each side. */
const both = (ahead: number, up: number): Pose => [
  { ahead, up },
  { ahead: -ahead, up },
]

const CALM = both(150, 50)
const ON_ROPE = both(45, 225)
const SPREAD = both(185, HEIGHT / 2)
const STRETCHED: Pose = [
  { ahead: 215, up: 42 },
  { ahead: -140, up: 45 },
]

/** One swings the clapper, and waits to catch it. */
const THROWING: Moves = {
  windup: [
    { ahead: -60, up: 200 },
    { ahead: -150, up: 50 },
  ],
  strike: STRETCHED,
  rest: SPREAD,
  hurtsFor: 0,
}

const RUNNING: Moves = {
  windup: [
    { ahead: 165, up: 90 },
    { ahead: -140, up: 45 },
  ],
  strike: STRETCHED,
  rest: STRETCHED,
}

/** It has nothing on, and would rather not be seen. */
const COVERED: Pose = [
  { ahead: 78, up: 62 },
  { ahead: -78, up: 62 },
]

const LEAPING: Moves = {
  windup: SPREAD,
  strike: both(130, 195),
  rest: SPREAD,
}

const MOVES: Readonly<Record<string, Moves>> = {
  /** They heave the bell up, and beat the floor along with it. */
  toll: { windup: both(130, 205), strike: SPREAD, rest: SPREAD, hurtsFor: 5 },
  /** One stays stuck in the wall. */
  scuttle: RUNNING,
  /** They throw the bell, and then run after it. */
  guest: {
    windup: both(130, 205),
    strike: both(150, 130),
    rest: SPREAD,
    hurtsFor: 0,
  },
  fetch: { windup: COVERED, strike: COVERED, rest: SPREAD, hurtsFor: 0 },
  rebound: { ...RUNNING, from: STRETCHED, rest: SPREAD },
  /** They toss the chips up, and sink down. */
  peal: {
    windup: both(150, 60),
    strike: both(110, 230),
    rest: SPREAD,
    hurtsFor: 0,
  },
  clapper: THROWING,
  clapperAgain: THROWING,
  hang: { windup: ON_ROPE, strike: ON_ROPE, rest: SPREAD, hurtsFor: 0 },
  /** It lands with them flat on the floor. */
  drop: { from: ON_ROPE, windup: SPREAD, strike: SPREAD, rest: SPREAD },
  nip: RUNNING,
  nipAgain: RUNNING,
  pounce: LEAPING,
  pounceAgain: LEAPING,
  /** It hauls at a rope. */
  pull: {
    windup: both(60, 215),
    strike: both(140, 70),
    rest: both(140, 70),
    hurtsFor: 0,
  },
  /** On its back, or seeing stars. */
  trip: { windup: CALM, strike: STRETCHED, rest: both(150, 120) },
  stars: { windup: CALM, strike: CALM, rest: both(130, 130) },
}

const between = (a: Place, b: Place, part: number): Place => ({
  ahead: a.ahead + (b.ahead - a.ahead) * part,
  up: a.up + (b.up - a.up) * part,
})

const poseOf = ({ mood, attack, moodSteps }: Foe): Pose => {
  const moves = MOVES[attack]
  if (!moves || mood === "idle") {
    // They come back from where the last attack left them.
    const last = moves?.rest ?? CALM
    return mix(last, CALM, moodSteps / BACK_STEPS)
  }
  if (mood === "windup") {
    return mix(moves.from ?? CALM, moves.windup, moodSteps / RAISE_STEPS)
  }
  if (mood === "strike") {
    return mix(moves.windup, moves.strike, moodSteps / STRIKE_STEPS)
  }
  return mix(moves.strike, moves.rest, moodSteps / BACK_STEPS)
}

const mix = ([a, b]: Pose, [c, d]: Pose, part: number): Pose => {
  const far = Math.min(1, part)
  return [between(a, c, far), between(b, d, far)]
}

/** How far ahead of its middle the claw gets that it runs with. */
export const CLAW_REACH = STRETCHED[0].ahead + WIDTH / 2

/**
 * Where its claws are now, the one before it first. The rules hit them there and
 * hurt with them there, so whoever draws them puts them in the same boxes.
 */
export const clawsOf = (foe: Foe): Part[] => {
  const moves = MOVES[foe.attack]
  const hurts =
    foe.mood === "strike" && foe.moodSteps <= (moves?.hurtsFor ?? Infinity)
  return poseOf(foe).map(({ ahead, up }) => {
    const x = foe.x + ahead * foe.facing
    const y = foe.y - up
    return {
      box: {
        left: x - WIDTH / 2,
        right: x + WIDTH / 2,
        top: y - HEIGHT / 2,
        bottom: y + HEIGHT / 2,
      },
      hurts,
    }
  })
}
