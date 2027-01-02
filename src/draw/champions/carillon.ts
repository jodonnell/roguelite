import { clamp } from "@/src/sim/between"
import {
  AGAIN_STEPS,
  HUMS_FOR,
  STILL_STEPS,
  SWELL_STEPS,
} from "@/src/sim/champions/dingle"
import { LAST_SIGN, LIES_FOR, WINDUP_STEPS } from "@/src/sim/foes/dingle"
import type { Foe } from "@/src/sim/foes/foe"
import {
  along,
  alongLines,
  between,
  line,
  ring,
  round,
  spot,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { easeOut, overshoot, swingOver } from "../pose"
import type { FoeGlass } from "../foes/figure"
import { NO_LEAD } from "../foes/pieces"

const MOON = "#28a8ae"
const MOON_DEEP = "#1c3a96"
const MOON_HIGH = "#c4ffd8"
const LIP = "#48cabe"
const LIP_DEEP = "#2a5ab8"
const LIP_HIGH = "#ccffe0"
const NIGHTCAP = "#7a48d0"
const NIGHTCAP_DEEP = "#321470"
const NIGHTCAP_HIGH = "#e0a0ff"
const GOLD = "#f0b030"
const GOLD_DEEP = "#a04a34"
const GOLD_HIGH = "#fff2a0"
const HOLLOW = "#141048"
/** So long before the end of her greeting she opens her mouth. */
const SINGS = 24

/** Two lamps in the dark of a bell, where a clapper should be. */
export const dingleEyes = (
  look: Look,
  pupil?: string,
  hasLash = false,
): Glass =>
  (
    [
      [-9, 1],
      [23, -1],
    ] as const
  ).flatMap(([x, inward]) =>
    lampEye(
      {
        x,
        y: 46,
        size: 10.5,
        color: "#ffd84a",
        high: "#fffbd0",
        inward,
        dark: HOLLOW,
        pupil,
        hasLash,
      },
      look,
    ),
  )

const mouth = (a: number, b: number): Glass => [
  {
    points: round(9, 70, a, b),
    colors: [HOLLOW],
    light: 0.5,
    outer: 2.2,
    painted: {
      // It is as warm inside as its eyes are.
      strokes: [wash([9, 70 + b * 0.6, 10, 70 + b * 0.6], a, 0.8, "#ff9a4a")],
    },
  },
]

/** A corner of its sheet that it uses as a hand, from 0, 0 down. */
const hand: Glass = [
  {
    points: [
      -9, -5, 8, -6, 14, 10, 19, 25, 12, 24, 8, 33, 1, 26, -6, 31, -9, 22, -16,
      22, -13, 8,
    ],
    colors: [MOON],
    light: 1.2,
    outer: 5,
    painted: {
      deep: MOON_DEEP,
      high: MOON_HIGH,
      round: 9,
      strokes: [
        line([-1, 2, -2, 12, 1, 22], 2.6, { paint: "#1a3a8a", strength: 0.6 }),
      ],
    },
  },
]

/** What trails after it, as it is a ghost for all that. */
const tail = (long: number): Glass => [
  {
    points: [
      -4,
      -13,
      long * 0.35,
      -13,
      long * 0.7,
      -8,
      long,
      -1,
      long * 0.72,
      7,
      long * 0.35,
      11,
      -4,
      13,
    ],
    colors: [MOON],
    light: 1.02,
    outer: 5,
    painted: {
      deep: MOON_DEEP,
      high: MOON_HIGH,
      round: 9,
      grain: 0,
      strokes: [
        line([2, 0, long * 0.4, 1, long * 0.8, 0], 2.6, {
          paint: "#1a3a8a",
          strength: 0.6,
        }),
      ],
    },
  },
]

/** What is in a bell, seen from below: it is there only while she stands on her head. */
const inside: Glass = [
  {
    points: ring(0, 0, 57, 17).slice(0, 48),
    colors: [HOLLOW],
    light: 0.8,
    outer: 5,
    painted: {
      high: "#7a48d0",
      round: 12,
      strokes: [
        wash([-34, 3, 0, 9, 34, 3], 13, 0.75, "#b04ad0"),
        wash([-16, 4, 0, 6, 16, 4], 8, 0.8, "#ffb04a"),
      ],
    },
  },
]

/** Her own glass, smeared along the way that she came. It goes up from 0, 0. */
const smear: Glass = [
  [-50, 128, 13, LIP],
  [-22, 190, 15, MOON],
  [6, 236, 13, MOON_HIGH],
  [30, 176, 14, MOON],
  [52, 118, 12, LIP],
].map(([x, high, wide, color]) => ({
  points: [
    Number(x) - Number(wide),
    0,
    Number(x) - Number(wide) * 0.5,
    Number(high) * -0.55,
    Number(x),
    -Number(high),
    Number(x) + Number(wide) * 0.5,
    Number(high) * -0.55,
    Number(x) + Number(wide),
    0,
  ],
  colors: [String(color)],
  light: 1.25,
  outer: NO_LEAD,
  painted: { deep: MOON_DEEP, high: MOON_HIGH, relief: 0.4 },
}))

const HIDDEN = { wide: -1, tall: -1 }
/** Her face stays the right way up, however she is turned. */
const overturned = {
  bell: { turn: Math.PI, y: 50 },
  eyes: { turn: -Math.PI, x: 14, y: 106 },
  mouth: { turn: -Math.PI, x: 18, y: 106 },
  inside: {},
  smear: HIDDEN,
  clapper: { turn: Math.PI, y: 32 },
  leftTail: HIDDEN,
  rightTail: HIDDEN,
}
const upright = { inside: HIDDEN, smear: HIDDEN }

/** For how long she swings in her common wind-up. */
const SWINGS = { back: 6, over: 18, stands: 32 }
/** How she gets off the floor again: three pulls, each longer than the last. */
const TUGS = 3
const TUG_STEPS = 20
const sign = WINDUP_STEPS - LAST_SIGN

const isAgain = ({ attack, reign }: Foe) =>
  attack === "again" || (attack === "trick" && !!reign && reign.beat > 0)
/** From when on she hangs still, and it is settled where she falls. */
const stillAt = (foe: Foe) => {
  if (isAgain(foe)) return AGAIN_STEPS - STILL_STEPS
  return foe.attack === "trick" ? SWELL_STEPS - STILL_STEPS : sign
}
const lyingFor = ({ attack }: Foe) => (attack === "trick" ? HUMS_FOR : LIES_FOR)
/** In which pull she is, from 0 to 1, each stronger than the last. */
const tugOf = (foe: Foe): number => {
  const at = foe.moodSteps - (lyingFor(foe) - TUGS * TUG_STEPS)
  if (at < 0) return 0
  const which = Math.min(TUGS - 1, Math.floor(at / TUG_STEPS))
  const part = (at - which * TUG_STEPS) / TUG_STEPS
  return Math.sin(Math.min(1, part) * Math.PI) * (0.5 + which * 0.25)
}

const looks = (foe: Foe): string => {
  const { mood, moodSteps, attack, reign } = foe
  if (attack === "hail") return (reign?.hails ?? 0) > SINGS ? "hush" : "sings"
  if (mood === "windup") {
    if (moodSteps < 6) return isAgain(foe) ? "rest" : "strike"
    return moodSteps < stillAt(foe) ? "windup" : "sign"
  }
  if (mood === "rest" && tugOf(foe) > 0.25) return "sign"
  return mood
}

/** All in one breath: as wide as she gets, with both hands at her hem. */
const swollen = {
  ...upright,
  bell: { tall: 0.13, wide: 0.5, y: 4, turn: -0.2 },
  cap: { y: -4, turn: -0.12 },
  eyes: { wide: -0.16, y: -3 },
  mouth: { wide: -0.3 },
  hem: { y: -5 },
  clapper: { y: -44 },
  leftHand: { turn: 1.15, y: -10, wide: 0.2, tall: 0.35 },
  rightHand: { turn: -1.15, y: -10, wide: 0.2, tall: 0.35 },
}
/** And all of it held in: thin, high, and both hands over her ears. */
const drawnUp = {
  ...upright,
  bell: { tall: 0.34, wide: -0.3, y: -38 },
  cap: { y: -9, tall: 0.05 },
  band: { y: -2 },
  eyes: { wide: 0.3, tall: -0.1 },
  mouth: { wide: 0.2, tall: -0.3 },
  clapper: { y: -52 },
  leftHand: { turn: -2.75, x: -6, y: -6, wide: 0.4, tall: 0.1 },
  rightHand: { turn: 2.75, x: 6, y: -6, wide: 0.4, tall: 0.1 },
  leftTail: { wide: -0.3 },
  rightTail: { wide: -0.3 },
}
/** Flat on the floor, for as long as all of it is still on its way down. */
const clapped = {
  ...upright,
  bell: { tall: -0.38, wide: 0.34, y: 46 },
  leftTail: HIDDEN,
  rightTail: HIDDEN,
  cap: { y: 14, tall: -0.1 },
  band: { y: 12 },
  clapper: { y: -44 },
  leftHand: { turn: 1.75, y: 20 },
  rightHand: { turn: -1.75, y: 20 },
}

/** A large old bell, and a ghost for all that: what Madam Carillon wears. */
export const carillon: FoeGlass = {
  scale: 0.304,
  tells: true,
  trick: ["clapper"],
  parts: {
    // It hangs from up here, and swings to and fro.
    bell: { at: [0, -110] },
    smear: {
      on: "bell",
      at: [0, 84],
      light: MOON_HIGH,
      shine: 0.25,
      isSeldom: true,
      glass: smear,
    },
    leftTail: {
      on: "bell",
      at: [-32, 72],
      late: 0.75,
      bends: [1.75, 2.0, 2.3],
      glass: tail(26),
    },
    rightTail: {
      on: "bell",
      at: [30, 72],
      late: 0.75,
      bends: [1.5, 1.8, 2.1],
      glass: tail(26),
    },
    clapper: {
      on: "bell",
      at: [0, 44],
      late: 0.55,
      hangs: true,
      glass: [
        {
          points: [-4, 0, 4, 0, 5, 40, -5, 40],
          colors: [GOLD],
          isSharp: true,
          outer: 4,
          painted: { deep: GOLD_DEEP, high: GOLD_HIGH },
        },
        {
          points: round(0, 48, 15, 15),
          colors: [GOLD],
          light: 1.15,
          outer: 6,
          painted: { deep: GOLD_DEEP, high: GOLD_HIGH },
        },
      ],
    },
    dome: {
      on: "bell",
      glass: [
        {
          points: [
            -26, 12, 0, 3, 26, 12, 38, 32, 41, 54, 47, 74, 60, 92, 0, 98, -60,
            92, -47, 74, -41, 54, -38, 32,
          ],
          colors: [MOON],
          light: 1.12,
          cut: alongLines([-18, 0, -27, 34, -30, 62, -44, 104]),
          inner: 3,
          outer: 6,
          painted: {
            deep: MOON_DEEP,
            high: MOON_HIGH,
            round: 44,
            hatch: 0.16,
            strokes: [
              // The moon shines through it from behind.
              wash([12, 30, 16, 58, 22, 80], 26, 0.16, "light"),
              wash([-40, 90, 0, 90, 44, 90], 16, 0.4),
              // The cap throws its shadow on it.
              wash([-34, 22, 0, 17, 34, 22], 12, 0.5),
              // It runs out into folds, as a sheet does.
              ...between(
                [-34, 66, -40, 80, -52, 96],
                [38, 68, 44, 80, 54, 96],
                6,
                (points) =>
                  line(points, 3, { paint: "#1a3a8a", strength: 0.6 }),
              ),
            ],
          },
        },
      ],
    },
    hem: {
      on: "bell",
      at: [0, 92],
      glass: [
        {
          points: [
            -60, -11, -30, -6, 0, -5, 30, -6, 60, -11, 67, 0, 58, 8, 0, 13, -58,
            8, -67, 0,
          ],
          colors: [LIP],
          light: 1.2,
          outer: 6,
          painted: {
            deep: LIP_DEEP,
            high: LIP_HIGH,
            round: 9,
            strokes: along([-62, -3, 0, 4, 62, -3], 11, (x, y) =>
              spot(round(x, y, 2.6, 3.4), "#1a3a8a"),
            ),
          },
        },
      ],
    },
    inside: { on: "bell", at: [0, 92], isSeldom: true, glass: inside },
    leftHand: {
      on: "bell",
      at: [-41, 52],
      late: 0.5,
      points: Math.PI / 2,
      glass: hand,
    },
    rightHand: {
      on: "bell",
      at: [43, 52],
      late: 0.5,
      points: Math.PI / 2,
      glass: hand,
    },
    eyes: {
      on: "bell",
      blinks: true,
      looks: {
        idle: dingleEyes("sly"),
        hush: dingleEyes("sly"),
        sings: dingleEyes("shut"),
        windup: dingleEyes("angry"),
        sign: dingleEyes("shut"),
        strike: dingleEyes("wide"),
        rest: dingleEyes("dazed"),
      },
      wears: looks,
    },
    mouth: {
      on: "bell",
      looks: {
        idle: mouth(5, 3.4),
        hush: mouth(4, 4),
        sings: mouth(15, 14),
        windup: mouth(7, 3),
        sign: mouth(5, 3),
        strike: mouth(15, 13),
        rest: mouth(8, 6),
      },
      wears: looks,
    },
    // It nods off, and its nightcap goes with it.
    cap: {
      on: "bell",
      at: [0, 12],
      late: 0.12,
      hops: 0.25,
      glass: [
        {
          points: [
            34, 4, 32, -16, 18, -34, -6, -42, -32, -36, -50, -20, -58, 0, -47,
            4, -38, -10, -30, -12, -34, 4,
          ],
          colors: [NIGHTCAP],
          light: 1.14,
          outer: 6,
          painted: {
            deep: NIGHTCAP_DEEP,
            high: NIGHTCAP_HIGH,
            round: 22,
            strokes: [
              ...between(
                [-20, 6, -27, -16, -48, -14],
                [27, 6, 16, -30, -22, -38],
                4,
                (points) =>
                  line(points, 3.4, { paint: "#3a1488", strength: 0.75 }),
              ),
            ],
          },
        },
      ],
    },
    bobble: {
      on: "cap",
      at: [-53, 0],
      late: 0.6,
      hangs: true,
      glass: [
        {
          points: round(0, 9, 11, 11),
          colors: [GOLD],
          light: 1.3,
          outer: 5,
          painted: {
            deep: GOLD_DEEP,
            high: GOLD_HIGH,
            strokes: [line([-10, 9, 0, 13, 10, 9], 3, { strength: 0.7 })],
          },
        },
      ],
    },
    band: {
      on: "bell",
      at: [0, 14],
      glass: [
        {
          points: [-34, -8, 0, -13, 34, -8, 39, 0, 34, 8, 0, 4, -34, 8, -39, 0],
          colors: ["#a878f0"],
          light: 1.15,
          outer: 6,
          painted: {
            deep: NIGHTCAP_DEEP,
            high: "#f4d8ff",
            round: 8,
            strokes: along([-34, 0, 0, -5, 34, 0], 9, (x, y) =>
              line([x - 1, y - 6, x + 1, y + 6], 2, {
                paint: "#4a1f9a",
                strength: 0.6,
              }),
            ),
          },
        },
      ],
    },
  },
  poses: {
    idle: { pose: upright, steps: 16, ease: overshoot },
    // One hand at her mouth: hush, all of you.
    "idle hail": {
      pose: {
        ...upright,
        bell: { turn: 0.16, tall: -0.06, wide: 0.05 },
        cap: { y: 3, turn: 0.08 },
        rightHand: { turn: 1.25, x: -4, y: 12, wide: 0.15, tall: 0.15 },
        leftHand: { turn: 0.5 },
      },
      steps: 9,
      ease: overshoot,
    },
    // And then it is her turn.
    "idle sings": {
      pose: {
        ...upright,
        bell: { turn: -0.22, tall: 0.16, y: -6 },
        cap: { y: -16, turn: -0.2 },
        clapper: { y: 12 },
        leftHand: { turn: 1.6, wide: 0.2, tall: 0.3 },
        rightHand: { turn: -1.9, wide: 0.2, tall: 0.3 },
      },
      steps: 7,
      ease: overshoot,
    },
    // She swings herself over as her kind does, until she stands on her head.
    windup: {
      pose: {
        ...upright,
        bell: { tall: 0.16, wide: -0.1, y: -10 },
        cap: { y: -12 },
        leftHand: { turn: 1.5 },
        rightHand: { turn: -1.5 },
      },
      steps: 5,
      ease: easeOut,
      next: [
        {
          after: SWINGS.back,
          steps: 10,
          ease: easeOut,
          pose: {
            ...upright,
            bell: { turn: -0.85, x: -14, y: -6, tall: -0.06, wide: 0.06 },
            leftHand: { turn: 1.9 },
            rightHand: { turn: -0.4 },
          },
        },
        {
          after: SWINGS.over,
          steps: SWINGS.stands - SWINGS.over,
          ease: (part) => overshoot(part ** 1.6),
          pose: {
            ...overturned,
            leftHand: { turn: 1.7, tall: 0.3 },
            rightHand: { turn: -1.7, tall: 0.3 },
          },
        },
        {
          // She fills up with what she is going to say.
          after: SWINGS.stands,
          steps: sign - SWINGS.stands,
          ease: (part) => part,
          pose: {
            ...overturned,
            bell: { turn: Math.PI, y: 42, tall: 0.14, wide: 0.1 },
            hem: { wide: 0.16 },
            inside: { wide: 0.18, tall: 0.5 },
            clapper: { turn: Math.PI, y: 44 },
            leftHand: { turn: 1.45, wide: 0.1, tall: 0.5 },
            rightHand: { turn: -1.45, wide: 0.1, tall: 0.5 },
          },
        },
        {
          // All of it in, and up as high as she gets.
          after: sign,
          steps: LAST_SIGN - 2,
          ease: easeOut,
          pose: {
            ...overturned,
            bell: { turn: Math.PI, y: 16, tall: -0.1, wide: -0.14 },
            inside: { tall: -0.4 },
            clapper: { turn: Math.PI, y: 8 },
            leftHand: { turn: 0.2, x: 5 },
            rightHand: { turn: -0.2, x: -5 },
          },
        },
      ],
    },
    // She draws the deepest breath that a bell has ever drawn.
    "windup trick": {
      pose: {
        ...upright,
        bell: { tall: -0.14, wide: 0.06, y: 8, turn: 0.1 },
        cap: { y: 5 },
        leftHand: { turn: 0.3 },
        rightHand: { turn: -0.3 },
      },
      steps: 7,
      ease: easeOut,
      next: [
        { after: 8, steps: 34, ease: swingOver, pose: swollen },
        {
          after: SWELL_STEPS - STILL_STEPS,
          steps: 9,
          ease: overshoot,
          pose: drawnUp,
        },
      ],
    },
    "windup again": {
      pose: clapped,
      steps: 2,
      next: [
        { after: 7, steps: 22, ease: swingOver, pose: swollen },
        {
          after: AGAIN_STEPS - STILL_STEPS,
          steps: 9,
          ease: overshoot,
          pose: drawnUp,
        },
      ],
    },
    // Straight down, mouth first, with her cap flying after her.
    strike: {
      pose: {
        inside: HIDDEN,
        smear: {},
        bell: { tall: 0.22, wide: -0.1, y: 2 },
        cap: { y: -12, tall: 0.06 },
        band: { y: -2 },
        clapper: { y: 18 },
        leftHand: { turn: 2.7, wide: 0.1, tall: 0.5 },
        rightHand: { turn: -2.7, wide: 0.1, tall: 0.5 },
      },
      steps: 4,
    },
    // She rings with it from top to bottom.
    rest: {
      pose: clapped,
      steps: 2,
      next: [
        {
          after: 6,
          steps: 14,
          ease: overshoot,
          pose: {
            ...upright,
            bell: { tall: -0.14, wide: 0.1, y: 24 },
            leftTail: HIDDEN,
            rightTail: HIDDEN,
            cap: { y: 15, turn: 0.2, x: 5, tall: -0.04 },
            band: { y: 11, turn: 0.12 },
            clapper: { y: -34 },
            leftHand: { turn: 0.95, y: 14 },
            rightHand: { turn: -0.95, y: 14 },
          },
        },
      ],
    },
  },
  acts: (foe) => {
    if (foe.attack === "hail" && (foe.reign?.hails ?? 0) <= SINGS)
      return "sings"
    return foe.mood === "windup" && isAgain(foe) ? "again" : foe.attack
  },
  stirs({ foe, time, ahead }): ReturnType<FoeGlass["stirs"] & {}> {
    const { mood, moodSteps, attack } = foe
    if (mood === "strike") {
      return { smear: { tall: Math.sin(time * 2) * 0.08 } }
    }
    if (mood === "rest") {
      const rung = Math.exp(-moodSteps / 18)
      const shakes = Math.sin(moodSteps * 1.3) * rung
      const tug = tugOf(foe)
      const woozy = Math.sin(moodSteps * 0.1) * Math.min(1, moodSteps / 24)
      const trembles = Math.sin(moodSteps * 2.1) * tug
      return {
        bell: {
          turn: shakes * 0.09 + woozy * 0.06 + trembles * 0.025,
          y: -tug * 20,
          tall: shakes * 0.1 + tug * 0.36,
          wide: -shakes * 0.1 - tug * 0.15,
        },
        cap: { y: -tug * 8, turn: woozy * 0.06 },
        leftHand: { turn: -tug * 0.7 + woozy * 0.2, tall: tug * 0.5 },
        rightHand: { turn: tug * 0.7 + woozy * 0.2, tall: tug * 0.5 },
        clapper: { turn: shakes * 0.8 },
      }
    }
    if (mood === "windup") {
      const still = stillAt(foe)
      const held = moodSteps < still ? (moodSteps / still) ** 2 : 0
      const hums = Math.sin(moodSteps * 2.2) * held
      const isOver = attack !== "trick" && moodSteps > SWINGS.stands
      // As on a rope: she tips, and her hands keep her there.
      const tips =
        isOver && moodSteps < still
          ? Math.sin((moodSteps - SWINGS.stands) * 0.3)
          : 0
      // She leans after whoever she hangs over.
      const leans = attack === "trick" ? clamp(ahead * 0.02, -0.2, 0.2) : 0
      return {
        bell: {
          turn: hums * 0.022 + tips * 0.08 - leans,
          // She takes in a little more, and a little more.
          wide: hums * 0.018 + (attack === "trick" ? held * 0.12 : 0),
        },
        eyes: { turn: -tips * 0.08 },
        leftHand: { turn: hums * 0.1 + tips * 0.3 },
        rightHand: { turn: -hums * 0.1 + tips * 0.3 },
        inside: { tall: hums * 0.1 },
      }
    }
    if (attack === "hail") {
      const isLoud = (foe.reign?.hails ?? 0) <= SINGS
      const swing = isLoud ? Math.sin(time * 0.75) : 0
      return {
        bell: { turn: swing * 0.13 },
        clapper: { turn: -swing * 0.7 },
        mouth: { tall: Math.sin(time * 1.5) * (isLoud ? 0.14 : 0) },
      }
    }
    // She sways as she goes, and her skirt comes after her.
    const sway = Math.sin(time * 0.07)
    return {
      bell: {
        turn: sway * 0.09 + clamp(ahead * 0.03, -0.25, 0.25),
        y: Math.sin(time * 0.14) * 4,
        tall: Math.sin(time * 0.14 + 0.6) * 0.025,
      },
      hem: { turn: Math.sin(time * 0.07 - 0.8) * 0.05 },
      clapper: { turn: -sway * 0.3 },
      leftHand: { turn: Math.sin(time * 0.06) * 0.3 },
      rightHand: { turn: -Math.sin(time * 0.06 + 0.8) * 0.3 },
    }
  },
  glow: { color: "#2a8aa0", floor: "#5ae0d0" },
  splinters: [MOON, MOON_HIGH, NIGHTCAP, GOLD, MOON_DEEP],
}
