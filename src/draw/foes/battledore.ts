import { ARM, LAST_SIGN, MEETS, WINDUP_STEPS } from "@/src/sim/foes/battledore"
import type { Foe } from "@/src/sim/foes/foe"
import { clamp01, mix, smoothFrom } from "../between"
import {
  along,
  between,
  line,
  ring,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { creep, type Ease, easeIn, easeOut, overshoot } from "../pose"
import { chick } from "./chick"
import type { FoeGlass } from "./figure"
import { type Flinch, flinchOf, isWincing, recoil, toss } from "./flinch"
import { together } from "./together"

const LACQUER = "#e2702a"
const LACQUER_LIGHT = "#ffd070"
const LACQUER_DEEP = "#6a1e44"
const WOOD = "#d8742a"
const WOOD_LIGHT = "#ffd070"
const VELLUM = "#f0c474"
const VELLUM_LIGHT = "#fffbd8"
const VELLUM_DEEP = "#8a2c5c"
const TEAL = "#17839a"
const TEAL_LIGHT = "#a8f4e0"
const TEAL_DEEP = "#1c2c7c"
const BLUSH = "#f08a5a"
const STRING = "#8a3a34"
const NIGHT = "#1a0a2c"
const TONGUE = "#d8607a"

const lacquer = { deep: LACQUER_DEEP, high: LACQUER_LIGHT }
const teal = { deep: TEAL_DEEP, high: TEAL_LIGHT }

/** Its parts are drawn so much larger in a room. */
const SCALE = 1.06
/** A chick in its hand is as large as one that flies. */
const CHICK = 0.8 / SCALE

/** It has seen its chance: for so long it only starts, before it gathers. */
const STARTS = 9
/** It is bent back all the way by then. */
const IS_BENT = 42
/** It throws up its chick, and can't look. */
const THROWS_AT = WINDUP_STEPS - LAST_SIGN

/*
 * What it is made of.
 */

/** One wing, from its shoulder: long feathers, and short ones over them. */
const wing = (from: number, to: number): Glass => {
  const fan = (count: number, long: number, wide: number, light: number) =>
    Array.from({ length: count }, (_, i): Shape => {
      const way = from + ((to - from) * i) / (count - 1)
      const far = long * (1 - 0.1 * i)
      const at = (part: number) => [
        Math.cos(way) * far * part,
        Math.sin(way) * far * part,
      ]
      return {
        points: limb(
          [...at(0), ...at(0.5), ...at(0.86), ...at(1)],
          [wide * 0.4, wide * 0.9, wide, wide * 0.5],
        ),
        colors: [TEAL],
        light,
        outer: 4.6,
        painted: {
          ...teal,
          round: 9,
          grain: way,
          strokes: [
            line([...at(0.25), ...at(0.6), ...at(0.94)], 2.8, {
              strength: 0.8,
            }),
          ],
        },
      }
    })
  return [...fan(5, 69, 14, 1.15), ...fan(4, 40, 13, 1.45)]
}

const NET = 43
const NET_HIGH = 49
/** Its strings, from edge to edge. */
const strings: Stroke[] = [
  ...between([-32, -48, -32, 48], [32, -48, 32, 48], 5, (points) =>
    line(points, 2.4, { width: [2.4], paint: STRING, strength: 0.6 }),
  ),
  ...between([-NET, -36, NET, -36], [-NET, 40, NET, 40], 6, (points) =>
    line(points, 2.4, { width: [2.4], paint: STRING, strength: 0.6 }),
  ),
]

const net = (more: readonly Stroke[] = []): Glass => [
  {
    points: ellipse(0, 0, NET, NET_HIGH, 24),
    colors: [VELLUM],
    outer: 4.4,
    light: 1.36,
    painted: {
      deep: VELLUM_DEEP,
      high: VELLUM_LIGHT,
      round: 30,
      strokes: [
        ...strings,
        wash(ring(0, 0, NET - 2, NET_HIGH - 2, 2.6, 5), 9, 0.45),
        // It blushes, as this is all rather embarrassing.
        wash([-29, 14, -23, 15], 10, 0.55, BLUSH),
        wash([29, 14, 34, 13], 9, 0.55, BLUSH),
        ...more,
      ],
    },
  },
]

/** What a chick leaves on a face: a round body, and three feathers. */
const print: Stroke[] = [
  spot(round(4, -35, 9, 8), BLUSH, { strength: 0.85 }),
  ...[-0.5, 0, 0.5].map((turn) =>
    line([-6, -35 + turn * 8, -12, -36 + turn * 12, -19, -36 + turn * 18], 5, {
      paint: BLUSH,
      strength: 0.85,
    }),
  ),
]

/** Two of its strings have snapped, and curl up. */
const snapped: Stroke[] = [
  [6, -34, 15, -42, 23, -36, 19, -28, 13, -32],
  [-16, 36, -8, 43, 2, 39, -1, 31, -7, 34],
].map((points) => line(points, 4, { width: [4], paint: "#6a1e44" }))

const EYES = [
  [-17, -9],
  [19, -9],
] as const

/** Each of its eyes says something of its own. */
const eyes = (left: Look, right: Look = left): Glass =>
  ([left, right] as const).flatMap((look, i) => {
    const [x, y] = EYES[i]
    return lampEye(
      {
        x,
        y,
        size: 13,
        color: "#ffb42a",
        high: "#fff8b8",
        dark: NIGHT,
        inward: i === 0 ? 1 : -1,
      },
      look,
    )
  })

/** Its brows, higher in the middle: it always expects the worst. */
const worries: Glass = [
  [-35, -23, -26, -32, -13, -38, -9, -34, -20, -27, -31, -20],
  [37, -23, 28, -32, 15, -38, 11, -34, 22, -27, 33, -20],
].map((points) => ({
  points,
  colors: [LACQUER_DEEP],
  light: 0.8,
  outer: 1.2,
  painted: {},
}))

/** Shut in peace: two lashes that hang. */
const lids: Glass = EYES.map(([x, y]) => ({
  points: [-13, -2, -6, 4, 5, 5, 13, -2, 9, 8, 0, 12, -9, 8].map((by, i) =>
    i % 2 ? y + by : x + by,
  ),
  colors: [NIGHT],
  light: 0.5,
  outer: 1.6,
  painted: {},
}))

const hole = (points: readonly number[], outer = 2.4): Shape => ({
  points,
  colors: [NIGHT],
  light: 0.5,
  outer,
  painted: { strokes: [spot(points, NIGHT)] },
})
/** Lips pressed together: it knows what its face is about to do. */
const wince = hole(
  [-16, -4, -8, 2, 0, -5, 8, 2, 17, -4, 17, 3, 8, 9, 0, 2, -8, 9, -16, 3],
  1.6,
)
/** Full of air. */
const cheeks: Glass = [-25, 26].map((x) => ({
  points: round(x, -1, 12, 11),
  colors: ["#ffb070"],
  light: 1.3,
  outer: 2.6,
  painted: { deep: "#d8604a", high: "#fff0c0", round: 10 },
}))
/** Its teeth are clenched, from ear to ear. */
const teeth: Glass = [
  {
    points: [-25, -9, 0, -6, 26, -9, 24, 5, 13, 12, 0, 13, -13, 12, -23, 5],
    colors: ["#fff2c8"],
    light: 1.5,
    outer: 3.4,
    painted: {
      deep: "#c88a5a",
      high: "#fffdf0",
      strokes: [
        line([-24, 1, 0, 3, 25, 1], 2.6, { width: [2.6] }),
        ...[-13, -1, 12].map((x) =>
          line([x, -8, x, 12], 2.4, { width: [2.4] }),
        ),
      ],
    },
  },
]
const tongue: Shape = {
  points: [-8, 4, 0, 1, 8, 4, 9, 16, 5, 26, -2, 27, -8, 18],
  colors: [TONGUE],
  light: 1.3,
  outer: 3,
  painted: {
    deep: "#7a1e5a",
    high: "#ffb0b0",
    round: 7,
    strokes: [line([0, 5, 1, 13, 0, 20], 2.4, { strength: 0.6 })],
  },
}

/** What it draws through the air as it comes over, around the end of its handle. */
const smear: Glass = [
  { from: -1.2, to: 0.85, out: 178, in: 86, color: LACQUER, by: lacquer },
  {
    from: -0.85,
    to: 0.8,
    out: 158,
    in: 100,
    color: VELLUM,
    by: { deep: "#c8603a", high: VELLUM_LIGHT },
  },
].map(({ from, to, out, in: inner, color, by }): Shape => {
  const middle = (out + inner) / 2
  const count = 12
  const edge = (side: number) =>
    Array.from({ length: count }, (_, i) => {
      const part = i / (count - 1)
      const turn = mix(from, to, part)
      // It begins as a point, and is as wide as its face in the end.
      const far = middle + (side * (out - inner) * part ** 0.7) / 2
      return [Math.sin(turn) * far, -Math.cos(turn) * far]
    })
  return {
    points: [...edge(1), ...edge(-1).toReversed()].flat(),
    colors: [color],
    light: 1.35,
    outer: 3.4,
    painted: {
      ...by,
      round: 16,
      strokes: [0.25, 0.5, 0.78].map((side) =>
        line(
          Array.from({ length: 9 }, (_, i) => {
            const part = 0.15 + (i / 8) * 0.8
            const turn = mix(from, to, part)
            const wide = (out - inner) * part ** 0.7
            const far = middle + (side - 0.5) * wide
            return [Math.sin(turn) * far, -Math.cos(turn) * far]
          }).flat(),
          4,
          { paint: "light" },
        ),
      ),
    },
  }
})

/** The same glass, somewhere else. */
const moved = (glass: Glass, x: number, y: number): Glass => {
  const at = (points: readonly number[]) =>
    points.map((value, i) => value + (i % 2 ? y : x))
  return glass.map(({ points, painted = {}, ...rest }) => ({
    ...rest,
    points: at(points),
    painted: {
      ...painted,
      strokes: painted.strokes?.map((stroke) => ({
        ...stroke,
        points: at(stroke.points),
      })),
    },
  }))
}

/** The same glass, so many times as large. */
const sized = (glass: Glass, by: number): Glass =>
  glass.map(({ points, outer = 0, painted = {}, ...rest }) => ({
    ...rest,
    points: points.map((value) => value * by),
    outer: outer * by,
    painted: {
      ...painted,
      round: (painted.round ?? 8) * by,
      strokes: painted.strokes?.map((stroke) => ({
        ...stroke,
        points: stroke.points.map((value) => value * by),
        width: stroke.width.map((value) => value * by),
      })),
    },
  }))

/*
 * What it is up to.
 */

/** What it does, by name, while it still feels a blow and has nothing else to do. */
const HURT = "hurt"

/** Of two that play with each other, one serves, and the other one waits for that. */
const isServing = ({ attack, bond }: Foe) =>
  bond ? bond.isLead && bond.beat < 2 : !attack || attack === HURT

/** Whether it has its chick now, held out or thrown up. */
const hasChick = (foe: Foe) => {
  const { mood, moodSteps, bond, isAsleep } = foe
  if (isAsleep || !isServing(foe)) return false
  return (
    mood === "idle" ||
    mood === "windup" ||
    (mood === "strike" && moodSteps < MEETS && !bond)
  )
}

/** What it does now and then, while there is nobody to hit: from when, and for how long. */
const HABITS = { every: 330, practises: 50, strokes: 185, lasts: 80 }
/** How far it is in a habit, from 0 to 1, or 0 if it does something else. */
const inHabit = (foe: Foe, from: number) => {
  if (!hasChick(foe)) return 0
  const since = (foe.moodSteps % HABITS.every) - from
  return since > 0 && since < HABITS.lasts ? since / HABITS.lasts : 0
}

type Face =
  | "idle"
  | "fond"
  | "starts"
  | "aims"
  | "dreads"
  | "braces"
  | "hits"
  | "spent"
  | "alarmed"
  | "dazed"
  | "sorry"
  | "asleep"
  | "hurt"

const mouths: Readonly<Record<Face, Glass>> = {
  idle: [hole([-13, 4, -7, -2, 0, 2, 7, -2, 13, 3, 8, 3, 0, 7, -7, 3], 1.8)],
  fond: [hole([-12, -5, -5, 0, 4, 0, 12, -6, 8, 5, 0, 8, -8, 5], 2)],
  starts: [hole(round(0, 1, 8, 10))],
  aims: [wince],
  dreads: [wince],
  braces: [...cheeks, hole(round(0, 0, 6, 5), 2)],
  hits: teeth,
  spent: [hole(round(0, 0, 11, 7)), tongue],
  alarmed: [hole([-15, -7, 0, -10, 15, -7, 17, 7, 8, 14, -8, 14, -17, 7])],
  dazed: [hole(round(0, 1, 14, 11)), tongue],
  sorry: [hole([-11, 6, -5, -1, 5, -2, 11, 4, 5, 4, -5, 5], 1.8)],
  asleep: [hole(round(0, 1, 6, 5), 2)],
  hurt: teeth,
}

/** Where its mouth is on its strings. */
const MOUTH = [2, 24] as const

/** Its strings with each mouth that it makes, and with what its chick has done to them. */
const faces = Object.fromEntries(
  Object.entries(mouths).map(([face, mouth]) => [
    face,
    [
      ...net(
        face === "dazed"
          ? [...print, ...snapped]
          : face === "spent"
            ? print
            : [],
      ),
      ...moved(mouth, ...MOUTH),
    ],
  ]),
)

/** So long after a hit it gets ready for the next, if it plays with another. */
const PLAYED = 14

const faceOf = (foe: Foe): Face => {
  const { mood, moodSteps, attack, bond, isAsleep } = foe
  if (isAsleep) return "asleep"
  if (attack === HURT) return "hurt"
  if (mood === "windup") {
    if (!isServing(foe)) return "alarmed"
    if (moodSteps < STARTS + 4) return "starts"
    if (moodSteps < IS_BENT) return "aims"
    return moodSteps < THROWS_AT ? "dreads" : "braces"
  }
  // Between two hits it only waits for the next.
  if (mood === "strike") return bond && moodSteps > PLAYED ? "starts" : "hits"
  if (mood === "rest") {
    if (attack === "missed") return "dazed"
    return attack === "fetch" ? "sorry" : "spent"
  }
  if (inHabit(foe, HABITS.practises) > 0) return "dreads"
  return inHabit(foe, HABITS.strokes) > 0 ? "fond" : "idle"
}

/** Two of them play with each other: see `pairs/doubles.ts`. */
const playing = (foe: Foe) => {
  const { bond, mood, attack } = foe
  if (!bond && !attack && mood === "idle" && isWincing(foe)) return HURT
  if (!bond || mood === "rest" || mood === "idle") return attack
  if (isServing(foe)) return ""
  // The other one waits while the first one serves.
  return !bond.isLead && bond.beat <= 2 ? "waits" : "court"
}

/** Where its chick is, from the middle of its feet: held, or thrown up. */
const chickPlace = ({ mood, moodSteps }: Foe, time: number) => {
  const sways = { x: 54, y: -58 + Math.sin(time * 0.23) * 2.5, turn: 0 }
  const held = { x: 96, y: -96, turn: -0.35 }
  const met = { x: ARM / SCALE + 6, y: -96, turn: 0 }
  if (mood === "idle") return sways
  const part = smoothFrom(STARTS, IS_BENT, moodSteps)
  if (mood === "windup" && moodSteps < THROWS_AT) {
    return {
      x: mix(sways.x, held.x, part),
      y: mix(sways.y, held.y, part),
      turn: mix(0, held.turn, part),
    }
  }
  const since =
    mood === "strike" ? LAST_SIGN + moodSteps : moodSteps - THROWS_AT
  const flown = clamp01(since / (LAST_SIGN + MEETS))
  return {
    x: mix(held.x, met.x, flown),
    y: mix(held.y, met.y, flown) - 4 * 84 * flown * (1 - flown),
    turn: held.turn - Math.sin(flown * Math.PI) * 1.1,
  }
}

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>

/**
 * It is far too heavy at its top: it tips over, slowly and then faster, and rights itself
 * with a few hasty strokes. Then the same to the other side.
 */
const TIPS = 84
const hovers: Stirs = ({ foe, time, ahead, down }) => {
  const at = time % TIPS
  const side = time % (2 * TIPS) < TIPS ? 1 : -1
  const falls = (at / 62) ** 2.2
  const rights = smoothFrom(62, TIPS, at)
  const tilt = side * 0.14 * (at < 62 ? falls : 1 - rights)
  const hasty = smoothFrom(50, 62, at) * (1 - smoothFrom(76, TIPS, at))
  const flap = Math.sin(time * 0.62) * (0.24 + hasty * 0.5)

  const practice = inHabit(foe, HABITS.practises)
  const back =
    smoothFrom(0, 0.4, practice) * (1 - smoothFrom(0.55, 0.64, practice))
  const over =
    smoothFrom(0.55, 0.64, practice) * (1 - smoothFrom(0.72, 1, practice))
  const calm = practice > 0 ? 1 - smoothFrom(0, 0.15, practice) : 1
  const fond = inHabit(foe, HABITS.strokes)
  const bows = smoothFrom(0, 0.2, fond) * (1 - smoothFrom(0.8, 1, fond))
  const pats = Math.sin(fond * 32) * bows
  const swing = over * 0.03 - back * 0.14
  return {
    all: { y: -6 - hasty * 6 + falls * (1 - rights) * 6, turn: ahead * 0.02 },
    racket: { turn: tilt * calm + swing },
    shaft: { turn: tilt * calm * 0.5 + swing * 0.5 },
    head: {
      turn: -tilt * calm * 0.9 + swing * 0.6 + over * 0.12 + bows * 0.26,
    },
    nearWing: { turn: flap - swing + bows * 0.3 },
    farWing: { turn: -flap * (1 - bows) - swing - pats * 0.16 },
    net: { x: down * 0.3 },
    eyes: { x: bows * 3, y: bows * 7 },
  }
}

/** It comes back, and there is hardly time. */
const panics: Stirs = ({ time }) => {
  const panic = Math.sin(time * 1.25)
  return {
    nearWing: { turn: panic * 0.26 },
    farWing: { turn: -panic * 0.26 },
    head: { turn: Math.sin(time * 0.9) * 0.03 },
  }
}

/** It shakes, a little more all the time, and its strings are drawn tight. */
const winds: Stirs = ({ foe: { moodSteps } }) => {
  const drawn = smoothFrom(STARTS, IS_BENT, moodSteps)
  const dread = smoothFrom(IS_BENT, THROWS_AT, moodSteps)
  const shakes = Math.sin(moodSteps * 1.5) * (drawn * 0.008 + dread * 0.022)
  return {
    shaft: { turn: shakes },
    head: { turn: shakes * 1.4 },
    net: {
      x: -6 * drawn - 3 * dread,
      wide: -shakes * 1.2,
      tall: shakes,
    },
    farWing: { turn: Math.sin(moodSteps * 0.9) * 0.05 * drawn },
    nearWing: { turn: Math.sin(moodSteps * 0.45) * 0.12 * drawn },
  }
}

/** Its strings hum, and its whole head with them. */
const hums = (since: number) => Math.sin(since * 1.7) * Math.exp(-since / 11)

const hits: Stirs = ({ foe: { moodSteps } }) => {
  const hum = hums(Math.max(0, moodSteps - MEETS))
  return {
    // It comes along behind its face, and is used up there.
    smear: {
      turn: Math.min(0, (moodSteps - MEETS) * 0.3),
      wide: -0.06 * Math.max(0, moodSteps - MEETS),
      tall: -0.06 * Math.max(0, moodSteps - MEETS),
    },
    net: { x: 7, wide: hum * 0.2, tall: -hum * 0.12 },
    head: { wide: hum * 0.07 },
  }
}

/** It has gone too far, and hangs there head first, swinging out. */
const dangles: Stirs = ({ foe: { moodSteps }, time }) => {
  const sway = Math.sin(moodSteps * 0.24) * Math.exp(-moodSteps / 34)
  const hum = hums(moodSteps + 9)
  const beat = Math.sin(time * 0.3)
  return {
    racket: { turn: -sway * 0.14 },
    shaft: { turn: -sway * 0.14 },
    head: { turn: -sway * 0.24, wide: hum * 0.1, tall: -hum * 0.08 },
    net: { x: 3, wide: hum * 0.16, tall: -hum * 0.12 },
    nearWing: { turn: beat * 0.42 },
    farWing: { turn: Math.sin(time * 0.3 - 1.2) * 0.34 },
  }
}

/** It sees stars, and its head goes round. */
const reels: Stirs = ({ foe: { moodSteps }, time }) => {
  const turn = time * 0.11
  const hum = hums(moodSteps)
  return {
    racket: { turn: Math.sin(turn) * 0.1 },
    shaft: { turn: Math.sin(turn - 0.6) * 0.12 },
    head: {
      turn: Math.sin(turn - 1.2) * 0.22,
      wide: hum * 0.16,
      tall: -hum * 0.12,
    },
    nearWing: { turn: Math.sin(time * 0.2) * 0.1 },
    farWing: { turn: Math.sin(time * 0.2 - 1) * 0.1 },
  }
}

const fetches: Stirs = ({ time, ahead, down }) => {
  const flap = Math.sin(time * 0.62)
  return {
    all: { y: -6 },
    racket: { turn: ahead * 0.02 },
    nearWing: { turn: flap * 0.4 },
    farWing: { turn: Math.sin(time * 0.3) * 0.12 },
    head: { turn: down * 0.01 + Math.sin(time * 0.16) * 0.05 },
  }
}

const sleeps: Stirs = ({ time }) => {
  const breath = Math.sin(time * 0.05)
  return {
    nearWing: { turn: breath * 0.06 },
    farWing: { turn: -breath * 0.06 },
    net: { wide: breath * 0.04, tall: breath * 0.04 },
  }
}

/** Its strings ring, and its head goes round its handle and back. */
const flinches = (flinch: Flinch): Pose => {
  const thrown = recoil(flinch) * flinch.away
  const hum = hums(flinch.age) * flinch.hard
  const flung = toss(flinch, 22)
  return {
    shaft: { turn: thrown * 0.16 },
    head: {
      turn: thrown * 0.5,
      wide: hum * 0.18 - flung * 0.06,
      tall: -hum * 0.16 + flung * 0.05,
    },
    net: { wide: -hum * 0.14, tall: hum * 0.14 },
    nearWing: { turn: flung * 1.3, wide: flung * 0.2 },
    farWing: { turn: -flung * 1.3, wide: flung * 0.2 },
  }
}

const stirsIn = (foe: Foe): Stirs => {
  const { mood, attack, isAsleep } = foe
  if (isAsleep) return sleeps
  if (mood === "rest") {
    if (attack === "missed") return reels
    return attack === "fetch" ? fetches : dangles
  }
  if (mood === "windup") return isServing(foe) ? winds : panics
  return { idle: hovers, strike: hits }[mood]
}

/** It is drawn back in three pulls, as a bow that is almost too strong. */
const draws: Ease = (part) =>
  easeOut(part) * 0.45 + part * 0.55 - Math.sin(part * Math.PI * 4) * 0.035

/** A racket that hits with its own face, and has never got used to it. */
export const battledore: FoeGlass = {
  scale: SCALE,
  tells: true,
  grimaces: true,
  acts: playing,
  parts: {
    smear: {
      at: [0, -10],
      isLost: true,
      light: "#ff9a4a",
      shine: 0.4,
      looks: { idle: smear },
      wears: ({ mood, moodSteps, bond }) =>
        mood === "strike" && !bond && moodSteps > 1 && moodSteps <= MEETS + 2
          ? "idle"
          : undefined,
    },
    racket: { at: [0, -10] },
    /** The loose end of the ribbon around its grip. It is always the last. */
    tail: {
      on: "racket",
      at: [-4, 0],
      isBehind: true,
      late: 0.55,
      bends: [3.7, 3.4, 2.9, 3.1],
      glass: [
        {
          points: [
            0, -5, 16, -8, 32, -6, 48, -15, 42, 0, 50, 12, 32, 8, 16, 8, 0, 5,
          ],
          colors: [VELLUM],
          light: 1.25,
          outer: 4,
          painted: {
            deep: VELLUM_DEEP,
            high: VELLUM_LIGHT,
            round: 6,
            strokes: [line([4, 1, 30, 1, 60, 0], 2.4, { strength: 0.6 })],
          },
        },
      ],
    },
    grip: {
      on: "racket",
      glass: [
        {
          points: [-9, -40, 9, -40, 11, 2, -11, 2],
          colors: [TEAL],
          light: 1.2,
          outer: 5.5,
          painted: {
            ...teal,
            round: 9,
            // The ribbon that is wound around it.
            strokes: between(
              [-12, -32, 12, -42],
              [-12, 4, 12, -6],
              4,
              (points) => line(points, 2.8, { width: [2.8], strength: 0.85 }),
            ),
          },
        },
        {
          points: ellipse(0, 3, 15, 9, 14),
          colors: [WOOD],
          light: 1.2,
          outer: 5,
          painted: { ...lacquer, round: 8 },
        },
      ],
    },
    shaft: { on: "racket", at: [0, -34], late: 0.05 },
    farWing: {
      on: "shaft",
      at: [9, -12],
      late: 0.28,
      points: 0.1,
      glass: wing(-0.45, 0.8),
    },
    nearWing: {
      on: "shaft",
      at: [-9, -12],
      late: 0.34,
      points: Math.PI - 0.1,
      glass: wing(Math.PI + 0.45, Math.PI - 0.8),
    },
    neck: {
      on: "shaft",
      glass: [
        {
          points: [-9, 6, 9, 6, 10, -14, 14, -30, -14, -30, -10, -14],
          colors: [WOOD],
          light: 1.2,
          outer: 5.5,
          painted: {
            deep: LACQUER_DEEP,
            high: WOOD_LIGHT,
            round: 9,
            strokes: [
              line([-10, -4, 10, -6], 3, { width: [3] }),
              line([-10, 1, 10, -1], 3, { width: [3] }),
            ],
          },
        },
      ],
    },
    head: { on: "shaft", at: [0, -24], late: 0.1 },
    frame: {
      on: "head",
      at: [0, -64],
      glass: [
        {
          points: [-25, 46, 25, 46, 13, 68, 0, 72, -13, 68],
          colors: [WOOD],
          light: 1.15,
          outer: 5.5,
          painted: { ...lacquer, round: 10 },
        },
        {
          points: ellipse(0, 0, 57, 63, 28),
          colors: [LACQUER],
          light: 1.35,
          outer: 6.5,
          painted: {
            ...lacquer,
            round: 14,
            strokes: [
              line(ring(0, 0, 53, 59, 1.9, 4.3), 2, { strength: 0.55 }),
              line(ring(0, 0, 52, 58, 5, 7.4), 2, { strength: 0.45 }),
              // Where each string comes out.
              ...along(ring(0, 0, 50, 56), 18, (x, y) =>
                spot(round(x, y, 2.8), "#ffd878", { strength: 0.95 }),
              ),
            ],
          },
        },
      ],
    },
    /** Its mouth is painted on its strings, so that there is a part less to draw. */
    net: { on: "head", at: [0, -64], wears: faceOf, looks: faces },
    eyes: {
      on: "net",
      blinks: true,
      wears: faceOf,
      looks: {
        idle: [...eyes("calm"), ...worries],
        fond: [...eyes("sly"), ...worries],
        starts: eyes("wide"),
        aims: eyes("angry"),
        // It would like to know whether it is over, and doesn't want to.
        dreads: [...eyes("shut", "wide"), ...worries],
        braces: eyes("shut"),
        hits: eyes("shut"),
        spent: eyes("dazed", "tired"),
        alarmed: [...eyes("wide"), ...worries],
        dazed: eyes("dazed"),
        sorry: [...eyes("tired"), ...worries],
        asleep: lids,
        hurt: [...eyes("shut"), ...worries],
      },
    },
    // It is held by the scruff, and is not looking forward to this.
    chick: {
      isLost: true,
      wears(foe) {
        if (!hasChick(foe)) return undefined
        if (foe.attack === HURT) return "flying"
        const isUp = foe.mood === "strike" || foe.moodSteps >= THROWS_AT
        return foe.mood !== "idle" && isUp ? "flying" : "idle"
      },
      looks: {
        idle: sized(chick("calm"), CHICK),
        flying: sized(chick("flying"), CHICK),
      },
    },
  },
  poses: {
    idle: { pose: {}, steps: 12 },
    // It waits for its chick to come back, and hopes that it doesn't.
    "idle return": {
      pose: {
        racket: { turn: -0.12 },
        head: { turn: 0.1 },
        nearWing: { turn: 0.35 },
        farWing: { turn: -0.35 },
      },
      steps: 18,
    },
    "idle missed": { pose: { racket: { turn: -0.4 } }, steps: 4 },
    // It starts, and all of its feathers stand on end.
    windup: {
      pose: {
        all: { y: -6 },
        racket: { turn: -0.06 },
        head: { wide: -0.04, tall: 0.07 },
        nearWing: { turn: 0.95 },
        farWing: { turn: -0.75 },
      },
      steps: 6,
      next: [
        // Its handle bends like a bow, and one wing holds out the chick to where it will go.
        {
          after: STARTS,
          pose: {
            all: { x: 16, y: -14 },
            racket: { turn: -0.62 },
            shaft: { turn: -0.34 },
            head: { turn: -0.34, wide: 0.08, tall: 0.06 },
            nearWing: { turn: 1.9, wide: 0.4, tall: 0.4 },
            farWing: { turn: 0.6, wide: 0.4, tall: 0.25 },
          },
          steps: IS_BENT - STARTS,
          ease: draws,
        },
        {
          after: IS_BENT,
          pose: {
            all: { x: 16, y: -18 },
            racket: { turn: -0.68 },
            shaft: { turn: -0.4 },
            head: { turn: -0.42, wide: 0.15, tall: 0.13 },
            nearWing: { turn: 2.15, wide: 0.65, tall: 0.6 },
            farWing: { turn: 0.66, wide: 0.6, tall: 0.35 },
          },
          steps: THROWS_AT - IS_BENT,
          ease: creep,
        },
        // The last sign: up goes the chick, and down goes its head.
        {
          after: THROWS_AT,
          pose: {
            all: { x: 20 },
            racket: { turn: -0.82, tall: -0.06 },
            shaft: { turn: -0.46 },
            head: { turn: -0.5, wide: 0.24, tall: 0.02 },
            nearWing: { turn: 2.2, wide: 0.8, tall: 0.7 },
            farWing: { turn: -0.05, wide: 0.7, tall: 0.4 },
          },
          steps: 9,
        },
      ],
    },
    // There is hardly time: it ducks, and throws up both of its wings.
    "windup return": {
      pose: {
        all: { x: 46 },
        racket: { turn: -1.05, tall: -0.1 },
        shaft: { turn: -0.3, tall: -0.1 },
        head: { turn: -0.3, wide: 0.1, tall: 0.04 },
        nearWing: { turn: 2.9, wide: 0.2 },
        farWing: { turn: 0.5, wide: 0.2 },
      },
      steps: 9,
      ease: overshoot,
    },
    "windup waits": {
      pose: {
        racket: { turn: -0.3 },
        shaft: { turn: -0.15 },
        nearWing: { turn: 0.6 },
        farWing: { turn: -0.3 },
      },
    },
    "strike waits": {
      pose: {
        racket: { turn: -0.4 },
        shaft: { turn: -0.2 },
        head: { turn: -0.15 },
        nearWing: { turn: 0.7 },
        farWing: { turn: -0.4 },
      },
    },
    "strike court": {
      pose: {
        all: { x: -8 },
        racket: { turn: 0.36 },
        shaft: { turn: 0.24 },
        head: { turn: 0.24, wide: -0.24 },
        nearWing: { turn: -0.6 },
      },
      steps: 3,
      next: [
        {
          after: PLAYED,
          pose: {
            racket: { turn: -0.4 },
            shaft: { turn: -0.2 },
            head: { turn: -0.15 },
            nearWing: { turn: 0.7 },
            farWing: { turn: -0.4 },
          },
          steps: 24,
        },
      ],
    },
    // Its face comes over in one arc, and is seen from the side as it meets the chick.
    strike: {
      pose: {
        all: { x: -6, y: -6 },
        racket: { turn: 0.36, tall: 0.1 },
        shaft: { turn: 0.28 },
        head: { turn: 0.24, wide: -0.34, tall: 0.1 },
        nearWing: { turn: -0.9 },
        farWing: { turn: 0.5 },
      },
      steps: MEETS,
      ease: easeIn,
      next: [
        {
          after: MEETS + 2,
          pose: {
            all: { x: -22 },
            racket: { turn: 0.6 },
            shaft: { turn: 0.38 },
            head: { turn: 0.52, wide: 0.06, tall: -0.06 },
            nearWing: { turn: -1.3 },
            farWing: { turn: 0.7 },
          },
          steps: 7,
        },
      ],
    },
    // It hangs head first, and both wings have to hold it.
    rest: {
      pose: {
        all: { x: -16, y: -4 },
        racket: { turn: 0.5 },
        shaft: { turn: 0.34 },
        head: { turn: 0.66, wide: 0.04, tall: -0.04 },
        nearWing: { turn: 0.5 },
        farWing: { turn: -0.9 },
      },
      steps: 16,
      ease: overshoot,
      next: [
        {
          after: 40,
          pose: {
            racket: { turn: 0 },
            shaft: { turn: 0 },
            head: { turn: 0.16 },
            nearWing: { turn: 0.3 },
            farWing: { turn: -0.4 },
          },
          steps: 20,
        },
      ],
    },
    "rest fetch": {
      pose: {
        all: { x: -12, y: 4 },
        racket: { turn: 0.12 },
        shaft: { turn: 0.1 },
        head: { turn: 0.32 },
        nearWing: { turn: 0.6 },
        farWing: { turn: 0.3, wide: 0.14 },
      },
      steps: 18,
    },
    // Its own chick has met it in the middle of its face.
    "rest missed": {
      pose: {
        all: { x: 20 },
        racket: { turn: -0.62 },
        shaft: { turn: -0.3 },
        head: { turn: -0.5, wide: 0.1, tall: -0.1 },
        nearWing: { turn: 0.9 },
        farWing: { turn: -0.9 },
      },
      steps: 6,
      next: [
        {
          after: 12,
          pose: {
            racket: { turn: -0.2, tall: -0.06 },
            shaft: { turn: -0.1 },
            head: { turn: 0.1, wide: 0.06, tall: -0.1 },
            nearWing: { turn: -0.75 },
            farWing: { turn: 0.75 },
          },
          steps: 26,
          ease: overshoot,
        },
      ],
    },
    // With its wings around itself.
    asleep: {
      pose: {
        racket: { turn: 0.1 },
        head: { turn: 0.34, wide: 0.02, tall: -0.05 },
        nearWing: { turn: -1.1 },
        farWing: { turn: 1.1 },
      },
      steps: 20,
      ease: overshoot,
    },
  },
  stirs(moment) {
    const { foe, time } = moment
    const flinch = flinchOf(foe)
    const pose = together(
      stirsIn(foe)(moment),
      flinch && foe.mood !== "strike" ? flinches(flinch) : {},
    )
    if (!hasChick(foe)) return pose
    const chick = chickPlace(foe, time)
    // It is nearly lost, and holds on to a feather.
    const shaken = flinch ? toss(flinch, 20) : 0
    return {
      ...pose,
      chick: {
        x: chick.x + shaken * 12,
        y: chick.y - shaken * 26,
        turn: chick.turn + shaken * Math.sin(time * 1.1) * 0.5,
      },
    }
  },
  glow: { color: "#b8702a", floor: "#ffc060" },
  splinters: [WOOD, WOOD_LIGHT, VELLUM, TEAL, TEAL_LIGHT],
}
