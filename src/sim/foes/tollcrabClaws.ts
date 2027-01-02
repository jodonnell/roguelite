import { cosOf, sinOf } from "@/src/sim/angles"
import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Foe, Part } from "./foe"
import { type Beat, beatsOf, partOf } from "./tollcrabBeats"

/** From the middle of its feet: how far ahead the middle of a claw is, and up. */
export type Place = Readonly<{ ahead: number; up: number }>
/** The claw before it, and the one behind it. */
export type Pose = readonly [Place, Place]

type Moves = Readonly<{
  /** Where they go in each beat of a wind-up. Two of them come one after the other. */
  windup: Readonly<Partial<Record<Beat, Pose | readonly [Pose, Pose]>>>
  /** They come past here as they strike, so that they go in an arc. */
  through?: Pose
  strike: Pose
  rest: Pose
  /** For how many steps of the strike they hurt, if not in all of it. */
  hurtsFor?: number
  /** It strikes as it goes to rest already, so its claws go the same way then. */
  throws?: boolean
  /** It raises its bell, or itself, so much higher than it stands. */
  raises?: number
  /** And so much higher for as long as it strikes. */
  bursts?: number
  /** In its wind-up and its strike it makes itself as low as this. */
  ducks?: readonly [windup: number, strike: number]
}>

const WIDTH = 118
const HEIGHT = 88
/** So long they take to get to where a mood has them. */
const START_STEPS = 6
const LAST_STEPS = 8
const ARC_STEPS = 2
const STRIKE_STEPS = 4
const BACK_STEPS = 14

/** Both do the same, one on each side. */
const both = (ahead: number, up: number): Pose => [
  { ahead, up },
  { ahead: -ahead, up },
]
/** Each has a place of its own: that of the one behind it is told from there. */
const each = (
  ahead: number,
  up: number,
  behind: number,
  over: number,
): Pose => [
  { ahead, up },
  { ahead: -behind, up: over },
]

/** So far out it beats the floor on both sides of whoever stands at its bell. */
export const CLAPS_AT = 190

const FLAT = HEIGHT / 2
const CALM = both(172, 64)
/** Something has caught its eye. */
const STARTLED = both(158, 112)
const ON_ROPE = each(38, 282, 34, 246)
const SPREAD = both(200, FLAT)
/** It gallops with one claw out like a lance, and the other against its side. */
const STRETCHED = each(214, FLAT + 4, 128, 62)

/** One whirls the clapper over its head, and throws it. */
const THROWING: Moves = {
  windup: {
    starts: each(100, 62, 170, 62),
    gathers: [each(92, 48, 172, 62), each(104, 262, 176, 54)],
    holds: each(76, 280, 176, 54),
    last: each(34, 288, 186, 50),
  },
  through: each(120, 246, 150, 90),
  strike: STRETCHED,
  // It waits to catch it.
  rest: each(206, 98, 150, 56),
  hurtsFor: 0,
  raises: 86,
  throws: true,
}

/** It rears up like a horse, with its claw drawn back. */
const RUNNING: Moves = {
  windup: {
    starts: each(178, 96, 160, 56),
    gathers: [each(196, FLAT, 166, 56), each(124, 270, 186, 50)],
    holds: each(102, 292, 194, 48),
    last: each(36, 304, 200, 46),
  },
  through: each(190, 170, 160, 50),
  strike: STRETCHED,
  rest: STRETCHED,
  raises: 92,
  ducks: [0, 186],
}

/** Without its bell it is small, and cocks its claw over its head, as a mantis does. */
const DARTING: Moves = {
  windup: {
    starts: each(150, 110, 150, 84),
    gathers: [each(190, 70, 158, 50), each(112, 190, 176, 50)],
    holds: each(92, 216, 184, 48),
    last: each(58, 232, 190, 46),
  },
  through: each(130, 130, 160, 50),
  strike: STRETCHED,
  rest: STRETCHED,
  raises: 74,
  ducks: [0, 156],
}

/** It comes down with its claws on its bell, and only takes them off to look around. */
const SHUT = both(104, 52)
const LOOKS_AT = 40
/** It has nothing on, and would rather not be seen. */
const COVERED = both(84, 70)

/** It lies in wait like a cat with its claws before it, and leaps. */
const LEAPING: Moves = {
  windup: {
    starts: both(160, 118),
    gathers: each(200, FLAT, 152, FLAT + 4),
    holds: each(208, FLAT, 156, FLAT + 4),
    last: each(214, FLAT, 168, FLAT),
  },
  strike: both(150, 226),
  bursts: 90,
  rest: SPREAD,
  raises: 76,
  // It is what it sits down with that hurts.
  hurtsFor: 0,
}

const HAULED: Moves = {
  windup: {
    starts: STARTLED,
    gathers: ON_ROPE,
    holds: ON_ROPE,
    last: ON_ROPE,
  },
  strike: ON_ROPE,
  rest: ON_ROPE,
  hurtsFor: 0,
}

const MOVES: Readonly<Record<string, Moves>> = {
  /** They take its bell by the rim, heave that up over it, and beat the floor with it. */
  toll: {
    windup: {
      starts: STARTLED,
      gathers: [both(124, 60), both(112, 212)],
      holds: both(108, 226),
      last: both(104, 246),
    },
    through: both(150, 150),
    strike: SPREAD,
    rest: SPREAD,
    hurtsFor: 5,
    raises: 180,
  },
  /** They open as wide as they can, and clap together at its bell. */
  clap: {
    windup: {
      starts: both(168, 96),
      gathers: [both(112, 80), both(214, 222)],
      holds: both(220, 238),
      last: both(226, 262),
    },
    through: both(180, 84),
    strike: both(96, 96),
    rest: both(108, 100),
    hurtsFor: 0,
    raises: 74,
  },
  scuttle: RUNNING,
  /** They throw the bell, and then run after it. */
  guest: {
    windup: {
      starts: STARTLED,
      gathers: [both(124, 60), each(70, 236, 150, 150)],
      holds: each(50, 250, 156, 150),
      last: each(20, 250, 168, 126),
    },
    through: both(120, 250),
    strike: both(168, 160),
    rest: both(150, 130),
    hurtsFor: 0,
    raises: 130,
  },
  fetch: {
    windup: { starts: COVERED },
    strike: COVERED,
    rest: SPREAD,
    hurtsFor: 0,
  },
  /** They pull the bell down over all of it, until that jumps, with its splinters. */
  peal: {
    windup: {
      starts: STARTLED,
      gathers: [both(96, 226), both(66, 158)],
      holds: both(64, 150),
      last: both(70, 118),
    },
    strike: both(132, 272),
    bursts: 130,
    rest: SPREAD,
    hurtsFor: 0,
    ducks: [176, 240],
  },
  clapper: THROWING,
  clapperAgain: THROWING,
  hang: HAULED,
  /** It holds on to its rope. */
  swing: { ...HAULED, ducks: [190, 190] },
  /** They lie on the floor, as it pants. */
  tired: { windup: {}, strike: SPREAD, rest: both(192, FLAT) },
  /** It lets go with one of them, and then with both. */
  drop: {
    windup: {
      starts: ON_ROPE,
      gathers: ON_ROPE,
      holds: ON_ROPE,
      last: each(168, 196, 20, 262),
    },
    strike: both(160, 190),
    rest: SPREAD,
    hurtsFor: 0,
  },
  nip: DARTING,
  nipAgain: DARTING,
  pounce: LEAPING,
  pounceAgain: LEAPING,
  /** It hauls at a rope, and leans back. */
  pull: {
    windup: {
      starts: STARTLED,
      gathers: [each(64, 246, -20, 214), each(20, 206, 54, 176)],
      holds: each(4, 192, 72, 164),
      last: each(-16, 178, 90, 150),
    },
    // It flings them open as it lets go.
    strike: both(178, 206),
    rest: both(168, 84),
    hurtsFor: 0,
    raises: 56,
  },
  /** It sees them. */
  stars: { windup: {}, strike: CALM, rest: both(150, 118) },
  /** It holds together what is left of its bell. */
  crack: { windup: {}, strike: CALM, rest: both(112, 112) },
}

const mixed = (a: number, b: number, part: number) => a + (b - a) * part
const between = (a: Place, b: Place, part: number): Place => ({
  ahead: mixed(a.ahead, b.ahead, part),
  up: mixed(a.up, b.up, part),
})
/** They set off slowly, as they are heavy, and come to a stop slowly. */
const mix = ([a, b]: Pose, [c, d]: Pose, part: number): Pose => {
  const far = Math.max(0, Math.min(1, part))
  const eased = far * far * (3 - 2 * far)
  return [between(a, c, eased), between(b, d, eased)]
}
const isPair = (
  one: Pose | readonly [Pose, Pose],
): one is readonly [Pose, Pose] => Array.isArray(one[0])

/** Through each beat of a wind-up, from where they were. */
const warningPose = (foe: Foe, windup: Moves["windup"], from: Pose): Pose => {
  const { moodSteps } = foe
  const beats = beatsOf(foe)
  const gathers = beats.holds - beats.gathers
  const keys: (readonly [at: number, to: Pose, steps: number])[] = []
  for (const beat of ["starts", "gathers", "holds", "last"] as const) {
    const to = windup[beat]
    const at = beats[beat]
    if (!to) continue
    if (isPair(to)) {
      const first = gathers * 0.38
      keys.push([at, to[0], first * 0.9], [at + first, to[1], gathers * 0.5])
    } else {
      const steps = {
        starts: START_STEPS,
        gathers: gathers * 0.8,
        holds: beats.last - beats.holds,
        last: LAST_STEPS,
      }
      keys.push([at, to, steps[beat]])
    }
  }
  let pose = from
  for (const [i, [at, to, steps]] of keys.entries()) {
    if (moodSteps < at) break
    const until = Math.min(moodSteps, keys[i + 1]?.[0] ?? Infinity)
    pose = mix(pose, to, (until - at) / steps)
  }
  return pose
}

/** Its claw is in the wall for so long, and then it has it out. */
export const STUCK_STEPS = 64
const isStuck = ({ attack, mood, moodSteps, mind }: Foe) =>
  attack === "stars" &&
  mood === "rest" &&
  mind?.by === "wall" &&
  moodSteps < STUCK_STEPS

const poseOf = (foe: Foe): Pose => {
  const { mood, attack, moodSteps, mind } = foe
  const moves = MOVES[attack]
  const from = mind?.held ?? CALM
  if (!attack) return mix(SHUT, CALM, (moodSteps - LOOKS_AT) / BACK_STEPS)
  if (!moves || mood === "idle") return mix(from, CALM, moodSteps / BACK_STEPS)
  const { windup, through, strike, rest, throws } = moves
  if (mood === "windup") return warningPose(foe, windup, from)
  const struck = through ? ARC_STEPS + STRIKE_STEPS - 1 : STRIKE_STEPS
  if (mood === "strike" || (throws && moodSteps <= struck)) {
    if (through && moodSteps <= ARC_STEPS)
      return mix(from, through, moodSteps / ARC_STEPS)
    const since = through ? moodSteps - ARC_STEPS : moodSteps
    return mix(through ?? from, strike, since / (STRIKE_STEPS - 1))
  }
  if (isStuck(foe)) return from
  if (throws) return mix(strike, rest, (moodSteps - struck) / BACK_STEPS)
  const since = attack === "stars" && mind?.by === "wall" ? STUCK_STEPS : 0
  return mix(from, rest, (moodSteps - since) / BACK_STEPS)
}

/** How far ahead of its middle the claw gets that it runs with. */
export const CLAW_REACH = STRETCHED[0].ahead + WIDTH / 2

/** How high it is, with its bell on, and once it has lost that. */
const TALL = 240
const BARE_TALL = 194
const BARE = 2
export const statureOf = (foe: Foe): number => {
  const { cracks, mood, attack } = foe
  const tall = cracks >= BARE ? BARE_TALL : TALL
  const ducks = MOVES[attack]?.ducks
  if (!ducks || (mood !== "windup" && mood !== "strike")) return tall
  const low = mood === "windup" ? ducks[0] : ducks[1]
  if (!low) return tall
  const part = mood === "windup" ? 2 * partOf(foe, "gathers") - 1 : 1
  return mixed(tall, low, Math.max(0, part))
}

const RAISED_WIDTH = 210
const FALLS_IN = 4
/** What it raises over its head can be hit there, and hurts nobody. */
const raisedOf = (foe: Foe): Box | null => {
  const { mood, moodSteps, attack, x, y } = foe
  const { raises = 0, bursts = 0 } = MOVES[attack] ?? {}
  const up = {
    idle: 0,
    // First it crouches, and then it goes up fast.
    windup: raises * Math.min(1, partOf(foe, "gathers") * 4 - 1),
    strike: Math.max(bursts, raises * (1 - moodSteps / FALLS_IN)),
    rest: 0,
  }[mood]
  if (up <= 0) return null
  const tall = foe.cracks >= BARE ? BARE_TALL : TALL
  return {
    left: x - RAISED_WIDTH / 2,
    right: x + RAISED_WIDTH / 2,
    top: y - tall - up,
    bottom: y - foe.height,
  }
}

/** How far the clapper is from the claw that whirls it. */
const CHAIN = 132
const WHIRLS = 2.5
const CLAPPER = 54
const isThrower = (attack: string) =>
  attack === "clapper" || attack === "clapperAgain"

/**
 * Where its clapper is as it whirls that: first in its bell, then round and round over its
 * claw, and then behind it. Not there if it doesn't.
 */
export const whirledOf = (foe: Foe): Place | null => {
  if (foe.mood !== "windup" || !isThrower(foe.attack)) return null
  const { gathers, holds, last } = beatsOf(foe)
  // It has it in its claw by then.
  const from = gathers + (holds - gathers) * 0.38
  const part = (foe.moodSteps - from) / (last - from)
  if (part <= 0) return null
  const [{ ahead, up }] = poseOf(foe)
  const turned = Math.min(1, part) ** 1.5 * WHIRLS
  // It ends as far back as it goes.
  const way = (turned - WHIRLS) * 2 * Math.PI + Math.PI
  const long = CHAIN * Math.min(1, part * 5)
  return { ahead: ahead + cosOf(way) * long, up: up + 8 - sinOf(way) * long }
}

/** The middle of it is so far over its feet: it turns about that. */
export const MIDDLE = 95
const TILT_STEPS = 24
/** It is heavy, so it leans no further than this part of what its rope does. */
const HEAVY = 0.45

/** How far it leans as it swings on its rope: the sine and the cosine of that. */
export const leanOf = ({ attack, mood, moodSteps, x, y, mind }: Foe) => {
  const isOnRope = mood === "windup" || mood === "strike"
  if (attack !== "swing" || !isOnRope || mind?.hook === undefined) return null
  const tilted = mood === "windup" ? Math.min(1, moodSteps / TILT_STEPS) : 1
  const aside = (x - mind.hook) * tilted * HEAVY
  const down = y - MIDDLE - CELL
  const long = Math.hypot(aside, down) || 1
  return { sin: aside / long, cos: down / long }
}

/** Its claws before it leans, which is how it holds them. */
export const placesOf = (foe: Foe): Pose => poseOf(foe)

/** They lean with all of it. */
const leaning = (foe: Foe, { ahead, up }: Place): Place => {
  const lean = leanOf(foe)
  if (!lean) return { ahead, up }
  const over = up - MIDDLE
  const sin = -lean.sin * foe.facing
  return {
    ahead: ahead * lean.cos + over * sin,
    up: MIDDLE + over * lean.cos - ahead * sin,
  }
}

/** So far up they are held upright. */
const UPRIGHT = 145
/** And so there is more of them, as they turn up. */
const LONG = 172

/** A box about the middle of what it holds there, as it faces. */
const boxAt = (foe: Foe, place: Place, width: number, height: number): Box => {
  const { ahead, up } = leaning(foe, place)
  const x = foe.x + ahead * foe.facing
  const y = foe.y - up
  return {
    left: x - width / 2,
    right: x + width / 2,
    top: y - height / 2,
    bottom: y + height / 2,
  }
}

/**
 * Where its claws are now, the one before it first. The rules hit them there and
 * hurt with them there, so whoever draws them puts them in the same boxes.
 */
export const clawsOf = (foe: Foe): Part[] => {
  const moves = MOVES[foe.attack]
  const hurts =
    foe.mood === "strike" && foe.moodSteps <= (moves?.hurtsFor ?? Infinity)
  return poseOf(foe).map((place) => {
    const [width, height] =
      place.up > UPRIGHT ? [HEIGHT, LONG] : [WIDTH, HEIGHT]
    return { box: boxAt(foe, place, width, height), hurts }
  })
}

/** All that it has beside its body: its claws, and what it raises with them. */
export const partsOf = (foe: Foe): Part[] => {
  const raised = raisedOf(foe)
  const whirled = whirledOf(foe)
  return [
    ...clawsOf(foe),
    ...(raised ? [{ box: raised, hurts: false }] : []),
    ...(whirled
      ? [{ box: boxAt(foe, whirled, CLAPPER, CLAPPER), hurts: false }]
      : []),
  ]
}
