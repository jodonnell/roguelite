import { AGAIN_STEPS } from "@/src/sim/champions/buttress"
import type { Foe } from "@/src/sim/foes/foe"
import {
  LANDS,
  LAST_SIGN,
  stoodFor,
  WINDUP_STEPS,
} from "@/src/sim/foes/buttress"
import { clamp01, smoothFrom } from "../between"
import {
  along,
  alongLines,
  between,
  line,
  round,
  spot,
  wash,
} from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { creep, type Ease, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { flinchOf, rattle, STIFF, winceOf } from "./flinch"
import { together } from "./together"
import { lamps } from "./lamps"

const STONE = "#8ea4dc"
const STONE_DEEP = "#3a2c82"
const STONE_HIGH = "#e2f0ff"
const HORN = "#c8cce8"
const HORN_DEEP = "#5a4a96"
const HORN_HIGH = "#ffffff"
const MOSS = "#7cc05a"
const MOSS_DEEP = "#1e5a62"
const MOSS_HIGH = "#e4f88a"
const NIGHT = "#1a1040"
const JOINT = "#3c3484"
const TONGUE = "#a878d8"

const stone = { deep: STONE_DEEP, high: STONE_HIGH }
const moss = { deep: MOSS_DEEP, high: MOSS_HIGH }

/* Its bones. It turns about its hips as it rears, and its forelegs hang from its chest. */
const HIP = [-79, -87] as const
const SHOULDER = [122, 2] as const
const THIGH = 44
const SHIN = 36
/** A hoof stays level on the floor, and is so high. */
const HOOF = 14

type Leg = "nearHind" | "farHind" | "nearFront" | "farFront"
/** Where each of them hangs, from its hips. */
const HANGS: Readonly<Record<Leg, readonly [number, number]>> = {
  nearHind: [-8, 0],
  farHind: [20, 0],
  nearFront: SHOULDER,
  farFront: [SHOULDER[0] - 26, SHOULDER[1]],
}
/** Where each of them stands, if nothing else is said. */
const STANDS: Readonly<Record<Leg, number>> = {
  nearHind: -90,
  farHind: -57,
  nearFront: 46,
  farFront: 15,
}
const LEGS = Object.keys(HANGS) as Leg[]

type Trunk = Readonly<{ x?: number; y?: number; turn?: number }>
type Spot = readonly [x: number, y: number]
type Bends = Record<string, { turn: number }>

/**
 * How a leg bends so that its hoof is there, however its trunk is held: knees go
 * forward, and hocks back. So its hooves stay where they stand.
 */
const reachWith = (
  leg: Leg,
  { x = 0, y = 0, turn = 0 }: Trunk,
  [footX, footY]: Spot,
): Bends => {
  const [aside, down] = HANGS[leg]
  const hipX = HIP[0] + x + Math.cos(turn) * aside - Math.sin(turn) * down
  const hipY = HIP[1] + y + Math.sin(turn) * aside + Math.cos(turn) * down
  const ankleY = footY - HOOF
  const far = Math.min(
    THIGH + SHIN - 0.5,
    Math.max(22, Math.hypot(footX - hipX, ankleY - hipY)),
  )
  const way = Math.atan2(hipX - footX, ankleY - hipY)
  const inner = (one: number, other: number) =>
    Math.acos((one ** 2 + far ** 2 - other ** 2) / (2 * one * far))
  const knee = leg.endsWith("Front") ? -1 : 1
  const thigh = way + knee * inner(THIGH, SHIN)
  const shin = way - knee * inner(SHIN, THIGH)
  return {
    [leg]: { turn: thigh - turn },
    [`${leg}Shin`]: { turn: shin - thigh },
    [`${leg}Hoof`]: { turn: -shin },
  }
}

/** How far a hoof hangs down from a leg in the air. */
const DANGLES = 0.45

/** A leg that is in the air: the ways that its two halves point in the room, 0 is down. */
const liftWith = (
  leg: Leg,
  { turn = 0 }: Trunk,
  thigh: number,
  shin: number,
): Bends => ({
  [leg]: { turn: thigh - turn },
  [`${leg}Shin`]: { turn: shin - thigh },
  [`${leg}Hoof`]: { turn: DANGLES },
})

/** All four of its legs, standing where they usually do unless it is said. */
export const stand = (
  trunk: Trunk,
  feet: Partial<Record<Leg, number | Spot>> = {},
) => ({
  trunk,
  ...Object.assign(
    {},
    ...LEGS.map((leg) => {
      const at = feet[leg] ?? STANDS[leg]
      return reachWith(leg, trunk, typeof at === "number" ? [at, 0] : at)
    }),
  ),
})

const JOINTS = LEGS.flatMap((leg) => [leg, `${leg}Shin`, `${leg}Hoof`])

/** How its legs move from a pose that it is in, for its trunk and hooves to be there. */
const legsTo = (
  from: ReturnType<typeof stand>,
  trunk: Trunk,
  feet?: Parameters<typeof stand>[1],
): Bends => {
  const to = stand(trunk, feet)
  return Object.fromEntries(
    JOINTS.map((name) => [name, { turn: to[name].turn - from[name].turn }]),
  )
}

/* Its glass. */

/** The upper half of a leg: a drum of a column, and round where it hangs. */
const thigh = (wide: number, light: number): Glass => [
  {
    points: [
      -wide - 4,
      -6,
      -wide + 2,
      -20,
      0,
      -25,
      wide - 2,
      -20,
      wide + 4,
      -6,
      wide + 1,
      20,
      wide - 3,
      44,
      0,
      52,
      -wide + 3,
      44,
      -wide - 1,
      20,
    ],
    colors: [STONE],
    light,
    outer: 6,
    painted: {
      ...stone,
      round: 15,
      strokes: [
        wash([-wide, -2, 0, 4, wide, -2], 15, 0.4),
        line([-wide + 1, 30, 0, 34, wide - 1, 30], 3, {
          paint: JOINT,
          width: [3],
          strength: 0.6,
        }),
      ],
    },
  },
]

/** The lower one: a fluted shaft. */
const shin = (wide: number, light: number): Glass => [
  {
    points: [
      -wide - 1,
      -2,
      -wide * 0.5,
      -12,
      wide * 0.5,
      -12,
      wide + 1,
      -2,
      wide - 2,
      8,
      wide - 2,
      30,
      wide * 0.5,
      40,
      -wide * 0.5,
      40,
      -wide + 2,
      30,
      -wide + 2,
      8,
    ],
    colors: [STONE],
    light,
    outer: 6,
    painted: {
      ...stone,
      round: 12,
      strokes: [
        line([-wide, 4, 0, 8, wide, 4], 3, {
          paint: JOINT,
          width: [3],
          strength: 0.6,
        }),
        ...[-0.42, 0.06, 0.5].map((part) =>
          line([part * wide, 11, part * wide * 0.9, 34], 3, {
            paint: JOINT,
            strength: 0.6,
          }),
        ),
      ],
    },
  },
]

/** The foot of a column, with two rings, and split as hooves are. */
const hoof = (wide: number, light: number): Glass => [
  {
    points: [
      -wide + 1,
      -8,
      wide - 1,
      -8,
      wide + 2,
      0,
      wide + 7,
      HOOF,
      -wide - 5,
      HOOF,
      -wide - 2,
      0,
    ],
    colors: [STONE, "#6a72c4"],
    isSharp: true,
    light,
    outer: 6,
    inner: 3.4,
    cut: (_, y) => (y > 0 ? 1 : 0),
    painted: {
      ...stone,
      round: 9,
      strokes: [line([wide * 0.3, 1, wide * 0.42, 15], 3.4, { width: [2, 4] })],
    },
  },
]

/** The two behind have no edge of light: so one sees which are in front. */
const isFar = (leg: Leg) => leg.startsWith("far")

/** All of a leg. */
const legParts = (
  leg: Leg,
  wide: number,
  light: number,
): FoeGlass["parts"] => ({
  [leg]: {
    on: "trunk",
    at: HANGS[leg],
    isInner: isFar(leg),
    glass: thigh(wide, light),
  },
  [`${leg}Shin`]: {
    on: leg,
    at: [0, THIGH],
    isInner: true,
    glass: shin(wide - 3, light),
  },
  [`${leg}Hoof`]: {
    on: `${leg}Shin`,
    at: [0, SHIN],
    isInner: true,
    glass: hoof(wide - 1, light),
  },
})

/** Up, and far back over its shoulders, with air under it. */
const CURL = [4, 6, 1, -25, -19, -49, -56, -61, -92, -51, -115, -24]
const HALF = [20, 20, 18.5, 16, 11.5, 4]
const horn = (light: number): Glass => [
  {
    points: limb(CURL, HALF),
    colors: [HORN],
    light,
    outer: 7,
    painted: {
      deep: HORN_DEEP,
      high: HORN_HIGH,
      round: 17,
      // Rings, one for each hundred years.
      strokes: along(CURL, 10, (x, y, way, i) => {
        const half = 20 - i * 1.45
        const [right, down] = [-Math.sin(way) * half, Math.cos(way) * half]
        return line(
          [
            x - right,
            y - down,
            x + Math.cos(way) * 5,
            y + Math.sin(way) * 5,
            x + right,
            y + down,
          ],
          4.4,
          { paint: HORN_DEEP, strength: 0.75 },
        )
      }),
    },
  },
]

/** What the horns draw after them as they come down: their own glass, in an arc. */
const SWEEPS = { x: 8, y: -70, wide: 158, high: 250 }
const sweepAt = (way: number, part: number) => [
  SWEEPS.x + Math.cos(way) * SWEEPS.wide * part,
  SWEEPS.y + Math.sin(way) * SWEEPS.high * part,
]
const smear = (from: number, to: number): Glass => {
  const ways = Array.from({ length: 9 }, (_, i) => from + ((to - from) * i) / 8)
  const inner = (part: number) => 1 - 0.34 * part ** 0.8
  return [
    {
      points: [
        ...ways.flatMap((way) => sweepAt(way, 1)),
        ...ways
          .toReversed()
          .flatMap((way, i) => sweepAt(way, inner(1 - i / 8))),
      ],
      colors: ["#a9a6ee"],
      light: 1.2,
      outer: 0,
      painted: {
        deep: "#7a78d0",
        high: HORN_HIGH,
        round: 16,
        strokes: [0.95, 0.86, 0.77].map((part, i) =>
          line(
            ways.slice(1 + i * 2).flatMap((way) => sweepAt(way, part)),
            5,
            { paint: "#eef0ff", strength: 0.75 },
          ),
        ),
      },
    },
  ]
}

const EYES = {
  at: [
    [-5, 2],
    [26, 7],
  ],
  size: 13,
  color: "#ffc63a",
  high: "#fffbd0",
  dark: NIGHT,
} as const
const eyes = (look: Look) => lamps(EYES, look)

/** Slates that its horns have broken through, and that lie over them now. */
const slate = (points: readonly number[], light: number): Shape => ({
  points,
  colors: ["#4c50a8"],
  isSharp: true,
  light,
  outer: 4.5,
  painted: { deep: "#221858", high: "#a8b4f4", round: 7 },
})
const rubble: Glass = [
  slate([-62, 0, -58, -22, -34, -30, -22, 0], 0.9),
  slate([20, 0, 34, -44, 52, -34, 50, 0], 0.95),
  slate([-40, 0, -30, -46, -8, -38, 2, 0], 1.1),
  slate([-12, 0, 2, -30, 30, -22, 38, 0], 1.2),
]

/** What it breathes out through its nose, as a kiln does. */
const puff: Glass = [
  {
    points: [
      0, 0, 10, -9, 24, -14, 38, -8, 50, -10, 56, 2, 48, 12, 34, 11, 22, 15, 9,
      8,
    ],
    colors: ["#cfe0ff"],
    light: 1.3,
    outer: 0,
    painted: { deep: "#8a9ae8", high: "#ffffff", round: 9 },
  },
]

/* When it does what. */

/** It has seen its chance: for so long it only starts, before it gathers. */
const STARTS = 10
/** It sinks onto its haunches first, and heaves itself up from there. */
const HEAVES = 24
const IS_UP = 50
const SIGNS_AT = WINDUP_STEPS - LAST_SIGN
/** A crowned one is still at it, and goes up again at once. */
const IS_UP_AGAIN = 24
const SIGNS_AGAIN_AT = AGAIN_STEPS - LAST_SIGN
const isAgain = ({ attack, reign }: Foe) => attack !== "" && !!reign?.beat
export const whenOf = (foe: Foe) =>
  isAgain(foe)
    ? { heaves: 0, isUp: IS_UP_AGAIN, signs: SIGNS_AGAIN_AT }
    : { heaves: HEAVES, isUp: IS_UP, signs: SIGNS_AT }
/** Its hind end flies up after its horns have hit, and comes down again. */
const TIPS_OVER = 15
const DROPS = 27
/** It pulls so often, and each time for so long. */
const TUGS_FROM = 42
const TUG = 20
/** And so long after its horns were stuck they are free. */
export const FREE = 104

/** It goes up in two heaves, as it is heavy. */
const heaves: Ease = (part) =>
  part < 0.45
    ? 0.5 * easeOut(part / 0.45)
    : 0.5 + 0.5 * easeOut((part - 0.45) / 0.55)

/** What its face says now. */
type Face = "idle" | "starts" | "strains" | "ducks" | "lets" | "dazed" | "spent"
const faceOf = (foe: Foe): Face => {
  const { mood, moodSteps } = foe
  const winced = winceOf(foe)
  if (winced) return winced === "shut" ? "ducks" : "starts"
  if (mood === "windup") {
    const when = whenOf(foe)
    if (moodSteps < when.heaves) return "starts"
    return moodSteps < when.signs ? "strains" : "ducks"
  }
  if (mood === "strike") return "lets"
  if (mood === "rest") return moodSteps < TUGS_FROM ? "dazed" : "spent"
  return "idle"
}

const trunks = {
  low: { x: -14, y: 20, turn: 0.1 },
  up: { x: 52, y: -2, turn: -1.16 },
  further: { x: 58, y: -3, turn: -1.42 },
  signs: { x: 60, y: -4, turn: -1.34 },
  lands: { x: -5, y: 2, turn: 0.2 },
  over: { x: 6, y: -58, turn: 0.52 },
  stuck: { x: -10, y: 4, turn: 0.22 },
} as const

/** All of that weight, up on two legs. */
const RISEN = {
  ...stand(trunks.up, { nearHind: -36, farHind: 4 }),
  ...liftWith("nearFront", trunks.up, -1.2, 0.2),
  ...liftWith("farFront", trunks.up, -1.7, -0.9),
  neck: { turn: 0.5 },
  head: { turn: 0.5 },
  brow: { y: 3, turn: 0.12 },
  nearEar: { turn: 0.5 },
}

/** It holds its breath, as far back as it can. */
const HOLDS = {
  ...stand(trunks.further, { nearHind: -36, farHind: 4 }),
  ...liftWith("nearFront", trunks.further, -1.05, 0.35),
  ...liftWith("farFront", trunks.further, -1.65, -1.35),
  neck: { turn: 0.36 },
  head: { turn: 0.4 },
  brow: { y: 4, turn: 0.14 },
  nearEar: { turn: 0.6 },
}

/** The last sign: it snorts, shuts its eyes, and its horns go over. */
const SIGNS = {
  ...stand(trunks.signs, { nearHind: -36, farHind: 4 }),
  ...liftWith("nearFront", trunks.signs, -0.35, 1.3),
  ...liftWith("farFront", trunks.signs, -0.8, 1.1),
  neck: { turn: 0.45 },
  head: { turn: 1.75 },
  brow: { y: 7 },
  nearEar: { turn: -0.3 },
}

/** Where it stands while it pulls. */
const stuckFeet = {
  nearHind: -104,
  farHind: -66,
  nearFront: 56,
  farFront: 12,
}
const stuckPose = stand(trunks.stuck, stuckFeet)

type Stirs = NonNullable<FoeGlass["stirs"]>

/** So far it gets with four steps, in pixels, and its glass is drawn so much larger. */
const STRIDE = 84
const SCALE = 1.17
/** So much of its way each hoof stands, and when in it each of them is lifted. */
const STANDING = 0.76
const ORDER: Readonly<Record<Leg, number>> = {
  nearHind: 0,
  nearFront: 0.25,
  farHind: 0.5,
  farFront: 0.75,
}

/** So long its snort hangs in the air. */
const SNORTS = 11

const idlePose = stand({})

/**
 * It walks as one moves a wardrobe: one pillar at a time goes up, over, and down with all
 * of its weight, and the rest of it follows.
 */
const walks: Stirs = ({ foe, time, walked, ahead }) => {
  const isOff = ahead > 0.05
  const at = (((walked / STRIDE) % 1) + 1) % 1
  const beat = (at * 4) % 1
  // Each hoof lands as a quarter of the way is over.
  const thud = isOff ? Math.exp(-beat * 7) : 0
  const lean = Math.sin(at * Math.PI * 2)
  // Standing, it chews, sways, and looks up now and then whether the sky still holds.
  const since = isOff ? 999 : stoodFor(foe)
  const looksUp = smoothFrom(0, 26, since) * (1 - smoothFrom(86, 104, since))
  const sighs = Math.sin(clamp01((since - 92) / 40) * Math.PI)
  // Then it lifts a hoof and sets it down, to hear whether the roof is sound.
  const tries = since < 200 || since > 270 ? 0 : 1
  const lifts = tries * smoothFrom(200, 226, since) * (since < 236 ? 1 : 0)
  const sets = tries * (since < 236 ? 0 : Math.exp((236 - since) * 0.16))
  const breath = Math.sin(time * 0.045)
  const back = smoothFrom(8, 20, foe.behindSteps)
  const trunk = {
    x: isOff ? lean * 2 : breath * 1.2,
    y:
      3 +
      thud * 5 +
      (isOff ? 0 : breath * 1.4) -
      looksUp * 4 +
      sighs * 7 +
      sets * 5,
    turn: isOff ? Math.sin(at * Math.PI * 4) * 0.022 : -looksUp * 0.045,
  }
  const feet = Object.fromEntries(
    LEGS.map((leg) => {
      const own = (at - ORDER[leg] + 1) % 1
      const swing = clamp01((own - STANDING) / (1 - STANDING))
      const reach = (STRIDE * STANDING) / SCALE
      const part = swing > 0 ? smoothFrom(0.1, 0.8, swing) : 1 - own / STANDING
      const up = isOff
        ? Math.sin(Math.min(1, swing * 1.02) * Math.PI) ** 0.7
        : 0
      if (!isOff && leg === "nearFront") {
        return [leg, [STANDS[leg] + lifts * 10, -lifts * 26]]
      }
      return [leg, [STANDS[leg] + reach * (part - 0.5), -up * 17]]
    }),
  ) as Partial<Record<Leg, Spot>>
  const chews = looksUp > 0.05 || back > 0 ? 0 : 1
  const flick = Math.max(0, Math.sin(time * 0.043)) ** 16
  return {
    ...legsTo(idlePose, trunk, feet),
    trunk,
    body: { tall: breath * 0.014 + sighs * -0.03 },
    neck: {
      turn:
        thud * 0.07 -
        looksUp * 0.3 +
        sighs * 0.16 +
        breath * 0.02 +
        lifts * 0.12 +
        sets * 0.06,
    },
    head: {
      turn:
        -looksUp * 0.22 +
        sighs * 0.12 +
        lean * 0.03 +
        Math.sin(time * 0.03) * 0.04,
      // It looks over its shoulder before all of it turns.
      wide: back < 0.5 ? -back : -0.8 - back * 0.8,
      x: -back * 26,
      y: back * 12,
    },
    jaw: {
      // Round and round, as they chew who have all day.
      turn: chews * (0.11 + Math.sin(time * 0.16) * 0.13),
      x: chews * Math.cos(time * 0.16) * 5,
    },
    brow: { y: -looksUp * 5 + sighs * 3 - back * 3 - sets * 5 },
    nearEar: { turn: flick * 0.7 * Math.sin(time * 0.9) },
    tail: { turn: Math.sin(time * 0.5) * flick * 0.9 },
  }
}

/** It stands up there on two legs that are not made for that, and sways. */
const strains: Stirs = ({ foe }) => {
  const { moodSteps } = foe
  const when = whenOf(foe)
  const isUp = smoothFrom(when.isUp - 8, when.isUp, moodSteps)
  const sway = Math.sin(moodSteps * 0.33) * isUp
  const shake = Math.sin(moodSteps * 1.7) * isUp * 0.012
  const swells = smoothFrom(when.isUp, when.signs, moodSteps) * 0.09
  const blown = smoothFrom(0, SNORTS, moodSteps - when.signs)
  // So much stone, and it jumps with fright, with all four hooves off the roof.
  const isStarting = !isAgain(foe) && moodSteps < STARTS
  const hops = isStarting ? Math.sin((moodSteps / STARTS) * Math.PI) : 0
  return {
    all: { y: -hops * 17 },
    body: { wide: swells * 0.4, tall: swells },
    trunk: { turn: shake },
    nearFront: { turn: sway * 0.13 },
    farFront: { turn: -sway * 0.13 },
    nearFrontShin: { turn: Math.sin(moodSteps * 0.33 - 0.9) * isUp * 0.22 },
    farFrontShin: { turn: -Math.sin(moodSteps * 0.33 - 0.9) * isUp * 0.22 },
    head: { turn: -shake * 2 },
    snort: {
      turn: 0.76,
      x: blown * 20,
      wide: blown * 0.5,
      tall: blown * 0.3,
    },
  }
}

/** It pulls with all its weight, rests, and pulls again, until it is free. */
const pulls: Stirs = ({ foe: { moodSteps } }): ReturnType<Stirs> => {
  const since = moodSteps - TUGS_FROM
  if (since < 0) {
    const rings = Math.exp(-moodSteps * 0.12) * Math.sin(moodSteps * 1.9)
    return { neck: { turn: rings * 0.05 }, horn: { turn: rings * 0.05 } }
  }
  const part = (since % TUG) / TUG
  if (moodSteps >= FREE) {
    // It shakes the dust off.
    const shakes = Math.sin((moodSteps - FREE) * 1.1) * 0.1
    return { head: { turn: shakes }, neck: { turn: shakes * 0.5 } }
  }
  const tug = part < 0.5 ? Math.sin((part / 0.5) * Math.PI) ** 0.6 : 0
  const pant = part >= 0.5 ? Math.sin(((part - 0.5) / 0.5) * Math.PI * 4) : 0
  const shiver = tug * Math.sin(moodSteps * 1.6)
  const trunk = { x: -tug * 24 + shiver, y: tug * 13, turn: -tug * 0.05 }
  const { x, y, turn } = trunks.stuck
  const pulled = { x: x + trunk.x, y: y + trunk.y, turn: turn + trunk.turn }
  return {
    ...legsTo(stuckPose, pulled, stuckFeet),
    trunk,
    neck: { turn: -tug * 0.14, x: tug * 9 },
    head: { turn: tug * 0.16, x: tug * 7 },
    body: { tall: pant * 0.03 - tug * 0.03 },
    jaw: { turn: pant * 0.12 - tug * 0.2 },
    tongue: { tall: pant * 0.1 },
    brow: { y: tug * 4 },
    tail: { turn: tug * 0.7 },
  }
}

const still: Stirs = () => ({})
const STIRS: Readonly<Record<Foe["mood"], Stirs>> = {
  idle: walks,
  windup: strains,
  strike: still,
  rest: pulls,
}

/** Stone doesn't give way, but its head does: back it goes, and it can't believe it. */
const isHurt = ({ foe, time }: Parameters<Stirs>[0]): ReturnType<Stirs> => {
  const flinch = flinchOf(foe, time, STIFF)
  if (!flinch) return {}
  const isStuck = foe.mood === "rest" && foe.moodSteps < FREE
  const { much } = flinch
  const rattles = rattle(flinch, 1.5)
  // With its horns in the roof only the rest of it can jump.
  const head = isStuck ? much * 0.12 : much
  return {
    all: { x: -much * 5, turn: isStuck ? 0 : -much * 0.035 },
    body: { tall: rattles * 0.03 },
    neck: { turn: -head * 0.3 },
    head: { turn: -head * 0.36 },
    jaw: { turn: Math.max(0, much) * 0.25 + rattles * 0.2 },
    brow: { y: -much * 7 },
    nearEar: { turn: much * 1.1 },
    farEar: { turn: -much * 0.9 },
    tail: { turn: much * 0.9 },
  }
}

/** It pants between two tugs. */
const isPanting = ({ mood, moodSteps }: Foe) => {
  const since = moodSteps - TUGS_FROM
  return mood === "rest" && since > 0 && since % TUG > TUG * 0.6
}

/** It snorts as the last sign. */
const isSnorting = (foe: Foe) =>
  faceOf(foe) === "ducks" && foe.moodSteps < whenOf(foe).signs + SNORTS

/** As its horns come down, and for the time that they are in the roof. */
const isBreaking = ({ mood, moodSteps }: Foe) =>
  mood === "rest" ? moodSteps < FREE : mood === "strike" && moodSteps >= LANDS

/** A goat of the same stone as the wall that it held up. */
export const buttress: FoeGlass = {
  scale: SCALE,
  tells: true,
  trick: ["beard"],
  // It is of stone.
  gives: 0.3,
  parts: {
    smear: {
      isInner: true,
      isLost: true,
      looks: {
        idle: smear(-1.75, -0.8),
        high: smear(-1.25, -0.3),
        low: smear(-0.66, 0.12),
      },
      wears({ mood, moodSteps }) {
        if (mood !== "strike" || moodSteps < LANDS - 6) return undefined
        if (moodSteps < LANDS - 3) return "idle"
        if (moodSteps < LANDS - 1) return "high"
        return moodSteps < LANDS ? "low" : undefined
      },
    },
    trunk: { at: HIP },
    ...legParts("farHind", 17, 0.8),
    ...legParts("farFront", 17, 0.8),
    tail: {
      isInner: true,
      on: "trunk",
      at: [-34, -48],
      late: 0.4,
      points: -2.4,
      glass: [
        {
          points: [10, 12, -8, 8, -14, -9, -14, -22, -6, -17, 6, -16, 14, -4],
          colors: [STONE],
          painted: {
            ...stone,
            round: 8,
            strokes: [line([2, 0, -10, -8, -20, -22], 3, { paint: JOINT })],
          },
        },
      ],
    },
    body: {
      on: "trunk",
      glass: [
        {
          // High at the shoulder, and under its belly the arch that it was.
          points: [
            -30, 16, -42, -12, -38, -44, -10, -60, 36, -62, 78, -76, 112, -84,
            140, -66, 146, -32, 138, 2, 118, 20, 94, 18, 80, -4, 62, -21, 40,
            -22, 22, -6, 10, 18,
          ],
          colors: [STONE],
          light: 1.1,
          outer: 7.5,
          inner: 3.6,
          cut: alongLines([50, -110, 44, -70, 60, -36, 52, 20]),
          painted: {
            ...stone,
            round: 40,
            hatch: 0.1,
            strokes: [
              // It was built in rows, as walls are, and the arch has its own stones.
              line([-40, -22, -8, -30, 14, -40, 38, -46], 3.4, {
                paint: JOINT,
                strength: 0.6,
              }),
              line([64, -50, 100, -52, 142, -44], 3.4, {
                paint: JOINT,
                strength: 0.6,
              }),
              line([-8, -30, -4, -58], 3, { paint: JOINT, strength: 0.5 }),
              line([104, -52, 102, -14], 3, { paint: JOINT, strength: 0.5 }),
              line([8, 2, -6, -6], 3.2, { paint: JOINT, strength: 0.7 }),
              line([22, -8, 12, -22], 3.2, { paint: JOINT, strength: 0.7 }),
              line([76, -10, 86, -24], 3.2, { paint: JOINT, strength: 0.7 }),
              line([86, 6, 100, -4], 3.2, { paint: JOINT, strength: 0.7 }),
              wash([112, -70, 128, -44, 128, -12], 24, 0.4),
              wash([-24, -40, 0, -50, 30, -52], 10, 0.35, "light"),
            ],
          },
        },
      ],
    },
    ...legParts("nearHind", 21, 1.02),
    ...legParts("nearFront", 21, 1.06),
    neck: {
      isInner: true,
      on: "trunk",
      at: [116, -46],
      glass: [
        {
          points: [
            -28, -24, 0, -40, 34, -50, 54, -34, 50, -6, 34, 14, 8, 28, -18, 24,
            -32, 2,
          ],
          colors: [STONE],
          light: 1.14,
          outer: 6.5,
          painted: {
            ...stone,
            round: 24,
            strokes: [
              line([-6, -32, 2, -4, -2, 24], 3.2, {
                paint: JOINT,
                strength: 0.6,
              }),
              wash([30, -44, 40, -22, 32, 6], 20, 0.5),
            ],
          },
        },
      ],
    },
    moss: {
      isInner: true,
      on: "body",
      glass: [
        {
          points: [
            -40, -42, -8, -62, 36, -66, 76, -80, 110, -90, 130, -80, 134, -58,
            124, -46, 118, -62, 108, -66, 102, -40, 92, -34, 86, -60, 74, -62,
            66, -42, 56, -56, 44, -52, 36, -26, 27, -24, 22, -46, 8, -46, 0,
            -34, -10, -46, -22, -40, -30, -20, -40, -24,
          ],
          colors: [MOSS],
          light: 1.1,
          outer: 5,
          painted: {
            ...moss,
            round: 13,
            strokes: [
              ...[
                [98, -74],
                [31, -52],
                [-22, -46],
              ].map(([x, y]) =>
                spot(round(x, y, 4.4, 4), "#fbffe0", { strength: 0.95 }),
              ),
              line([110, -84, 106, -66, 97, -44], 3, {
                paint: MOSS_DEEP,
                strength: 0.6,
              }),
              line([44, -60, 36, -48, 32, -32], 3, {
                paint: MOSS_DEEP,
                strength: 0.6,
              }),
            ],
          },
        },
      ],
    },
    head: { nods: 0.05, on: "neck", at: [29, -26], late: 0.06, points: 0 },
    farHorn: { on: "head", at: [20, -22], isInner: true, glass: horn(0.86) },
    puff: {
      on: "head",
      at: [60, 34],
      isLost: true,
      light: "#a8c0ff",
      shine: 0.4,
      looks: { idle: puff },
      wears: (foe) => (isPanting(foe) ? "idle" : undefined),
    },
    // This hangs in the air where its nose was, while its head goes on.
    snort: {
      on: "trunk",
      at: [172, 6],
      isLost: true,
      light: "#a8c0ff",
      shine: 0.4,
      looks: { idle: puff },
      wears: (foe) => (isSnorting(foe) ? "idle" : undefined),
    },
    farEar: {
      on: "head",
      isInner: true,
      at: [36, -24],
      late: 0.35,
      points: 0,
      glass: [
        {
          points: [-6, -6, 10, -12, 26, -6, 34, 4, 18, 8, 0, 8],
          colors: [STONE],
          light: 0.95,
          outer: 5,
          painted: stone,
        },
      ],
    },
    jaw: {
      isInner: true,
      on: "head",
      at: [2, 30],
      glass: [
        {
          points: [-2, -18, 46, -8, 46, 16, 14, 14, -4, 4],
          colors: [NIGHT],
          light: 0.4,
          outer: 2,
          painted: {},
        },
        {
          points: [
            -14, -8, 8, 0, 48, 12, 52, 21, 42, 31, 20, 30, -4, 18, -16, 4,
          ],
          colors: [STONE],
          light: 1.1,
          outer: 6,
          painted: { ...stone, round: 13 },
        },
      ],
    },
    beard: {
      isInner: true,
      on: "jaw",
      at: [26, 24],
      late: 0.6,
      hangs: true,
      isBehind: true,
      glass: [
        {
          points: [
            -18, -8, 16, -8, 16, 8, 8, 20, 6, 34, -3, 46, -8, 32, -15, 22, -19,
            6,
          ],
          colors: [MOSS],
          outer: 5,
          painted: {
            ...moss,
            strokes: between(
              [-12, -6, -10, 14, -5, 36],
              [11, -6, 8, 14, 0, 36],
              4,
              (points) => line(points, 2.8, { paint: MOSS_DEEP }),
            ),
          },
        },
      ],
    },
    tongue: {
      isInner: true,
      on: "head",
      at: [34, 44],
      late: 0.4,
      hangs: true,
      looks: {
        idle: [
          {
            points: [-9, -8, 9, -8, 11, 12, 6, 27, 0, 31, -7, 26, -10, 12],
            colors: [TONGUE],
            light: 1.2,
            outer: 3.4,
            painted: {
              deep: "#5a2c9a",
              high: "#f0d0ff",
              round: 8,
              strokes: [line([0, -4, 1, 10, 0, 22], 2.8, { strength: 0.5 })],
            },
          },
        ],
      },
      wears: ({ mood, moodSteps, isAsleep }) =>
        mood === "rest" && !isAsleep && moodSteps > DROPS ? "idle" : undefined,
    },
    skull: {
      on: "head",
      glass: [
        {
          points: [
            -28, -24, -6, -38, 22, -38, 42, -22, 50, 8, 62, 30, 62, 44, 48, 50,
            28, 48, 8, 38, -14, 26, -28, 8,
          ],
          colors: [STONE],
          light: 1.24,
          outer: 7,
          painted: {
            ...stone,
            round: 25,
            strokes: [
              spot(round(54, 30, 3.4, 4.4), JOINT),
              spot(round(43, 34, 2.8, 3.8), JOINT),
              wash([-22, 2, -6, 22, 14, 36], 14, 0.35),
              line([30, 22, 36, 16, 46, 18], 2.6, {
                paint: JOINT,
                strength: 0.5,
              }),
            ],
          },
        },
      ],
    },
    eyes: {
      isInner: true,
      on: "head",
      blinks: true,
      wears: faceOf,
      looks: {
        idle: eyes("tired"),
        starts: eyes("wide"),
        strains: eyes("angry"),
        ducks: eyes("shut"),
        lets: eyes("angry"),
        dazed: eyes("dazed"),
        spent: eyes("tired"),
      },
    },
    brow: {
      isInner: true,
      on: "head",
      at: [10, -14],
      glass: [
        {
          points: [
            -36, 2, -30, -12, -8, -15, 12, -11, 32, -9, 42, 2, 40, 9, 26, 2, 12,
            6, 2, 3, -14, 1, -28, 9,
          ],
          colors: [STONE],
          light: 1.3,
          outer: 5,
          painted: { ...stone, round: 8 },
        },
      ],
    },
    nearEar: {
      isInner: true,
      on: "head",
      at: [-22, -12],
      late: 0.35,
      points: Math.PI,
      glass: [
        {
          points: [8, -9, -12, -12, -32, -4, -44, 10, -26, 13, -6, 11, 8, 6],
          colors: [STONE],
          light: 1.15,
          outer: 5.5,
          painted: {
            ...stone,
            round: 8,
            strokes: [
              line([0, 0, -16, 0, -34, 6], 5, { paint: JOINT, strength: 0.55 }),
            ],
          },
        },
      ],
    },
    horn: {
      on: "head",
      at: [-2, -26],
      // All of its strength goes into them, and is seen there.
      looks: { idle: horn(1.25), lit: horn(1.62) },
      wears: (foe) =>
        faceOf(foe) === "ducks" ||
        (foe.mood === "strike" && foe.moodSteps <= LANDS)
          ? "lit"
          : "idle",
    },
    rubble: {
      at: [106, 0],
      isLost: true,
      looks: { idle: rubble },
      wears: (foe) => (isBreaking(foe) ? "idle" : undefined),
    },
  },
  poses: {
    idle: { pose: idlePose, steps: 16 },
    // Up goes its head: there is somebody.
    windup: {
      pose: {
        ...stand({ x: -4, y: -5, turn: -0.07 }),
        neck: { turn: -0.32 },
        head: { turn: -0.12 },
        brow: { y: -9 },
        jaw: { turn: 0.25 },
        nearEar: { turn: 0.9 },
        farEar: { turn: -0.8 },
      },
      steps: 6,
      next: [
        // It sinks back onto its haunches, with its head drawn in.
        {
          after: STARTS,
          pose: {
            ...stand(trunks.low, { nearHind: -70, farHind: -36 }),
            neck: { turn: 0.42, x: -14 },
            head: { turn: 0.3 },
            brow: { y: 3, turn: 0.1 },
            nearEar: { turn: -0.2 },
          },
          steps: HEAVES - STARTS,
          ease: easeOut,
        },
        { after: HEAVES, pose: RISEN, steps: IS_UP - HEAVES, ease: heaves },
        { after: IS_UP, pose: HOLDS, steps: SIGNS_AT - IS_UP, ease: creep },
        { after: SIGNS_AT, pose: SIGNS, steps: 8, ease: easeOut },
      ],
    },
    "windup again": {
      pose: RISEN,
      steps: IS_UP_AGAIN,
      ease: heaves,
      next: [
        {
          after: IS_UP_AGAIN,
          pose: HOLDS,
          steps: SIGNS_AGAIN_AT - IS_UP_AGAIN,
          ease: creep,
        },
        { after: SIGNS_AGAIN_AT, pose: SIGNS, steps: 8, ease: easeOut },
      ],
    },
    strike: {
      pose: {
        ...stand(trunks.lands, { nearFront: 54, farFront: 12 }),
        neck: { turn: 0.95, x: -6, y: 8 },
        head: { turn: 0.95 },
        jaw: { turn: 0.5 },
        brow: { y: 5, turn: 0.1 },
        nearEar: { turn: 1 },
      },
      steps: LANDS,
      ease: (part) => part ** 1.7,
      next: [
        // It goes too far: its hind end flies up behind it.
        {
          after: LANDS + 1,
          pose: {
            ...stand(trunks.over, { nearFront: 54, farFront: 16 }),
            ...liftWith("nearHind", trunks.over, 1.1, 1.9),
            ...liftWith("farHind", trunks.over, 0.7, 1.5),
            neck: { turn: 0.7, x: -6, y: 8 },
            head: { turn: 0.82 },
            jaw: { turn: 0.3 },
            brow: { y: -6 },
            nearEar: { turn: 1 },
          },
          steps: TIPS_OVER,
          ease: easeOut,
        },
      ],
    },
    rest: {
      pose: {
        ...stand(trunks.over, { nearFront: 54, farFront: 16 }),
        ...liftWith("nearHind", trunks.over, 1.1, 1.9),
        ...liftWith("farHind", trunks.over, 0.7, 1.5),
        neck: { turn: 0.7, x: -6, y: 8 },
        head: { turn: 0.82 },
        brow: { y: -8 },
      },
      steps: 8,
      next: [
        // Down it comes again, and there it is, with its horns in the slates.
        {
          after: 12,
          pose: {
            ...stuckPose,
            neck: { turn: 0.95, x: -6, y: 8 },
            head: { turn: 0.9 },
            jaw: { turn: 0.3 },
            nearEar: { turn: -0.5 },
          },
          steps: 11,
          ease: (part) => part * part,
        },
        // They are out, and it sits down with the jolt.
        {
          after: FREE,
          pose: {
            ...stand(trunks.low, { nearHind: -74, farHind: -40 }),
            neck: { turn: -0.34 },
            head: { turn: -0.1 },
            brow: { y: -7 },
            jaw: { turn: 0.3 },
            nearEar: { turn: 0.8 },
          },
          steps: 9,
          ease: easeOut,
        },
      ],
    },
  },
  acts: (foe) => (isAgain(foe) ? "again" : foe.attack),
  stirs: (moment) => together(STIRS[moment.foe.mood](moment), isHurt(moment)),
  splinters: [STONE, STONE_HIGH, HORN, MOSS, JOINT],
}
