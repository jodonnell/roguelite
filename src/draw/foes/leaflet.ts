import { clamp } from "@/src/sim/between"
import { REST_STEPS, SIGN_AT } from "@/src/sim/foes/leaflet"
import type { Foe } from "@/src/sim/foes/foe"
import { line, type Stroke, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, easeIn, overshoot, swingOver } from "../pose"
import type { FoeGlass } from "./figure"
import { isReeling } from "./reeling"
import { NO_LEAD } from "./pieces"

const CREAM = "#f6d890"
const CREAM_HIGH = "#fffae0"
const CREAM_DEEP = "#b0603e"
const AMBER = "#e8a04a"
const AMBER_HIGH = "#ffe8a0"
const AMBER_DEEP = "#8a3450"
const INK = "#3a1c78"

const cream = { deep: CREAM_DEEP, high: CREAM_HIGH }
const amber = { deep: AMBER_DEEP, high: AMBER_HIGH }

/** A tongue of fire that stands on 0, 0. */
const flame = (high: number, wide: number, at = 0): Glass => [
  {
    points: [
      -wide,
      2,
      -wide * 1.1,
      -high * 0.3,
      -wide * 0.3,
      -high * 0.62,
      wide * 0.1,
      -high,
      wide * 0.6,
      -high * 0.55,
      wide * 1.1,
      -high * 0.28,
      wide,
      2,
    ].map((one, i) => (i % 2 ? one : one + at)),
    colors: ["#ff8a1a"],
    light: 1.3,
    outer: NO_LEAD,
    painted: {
      deep: "#ff6a0a",
      high: "#ffe04a",
      relief: 0.6,
      strokes: [wash([at, 0, at, -high * 0.35], wide * 0.8, 0.7, "#fff0a0")],
    },
  },
]

/** Where a page has burnt away, from its upper edge down. */
const charred = (points: readonly number[]): Glass => [
  {
    points,
    colors: ["#2a1420"],
    light: 0.55,
    outer: NO_LEAD,
    painted: {
      high: "#7a3a2a",
      strokes: [line(points.slice(4), 2.6, { width: [2.6], paint: "#ff9a2e" })],
    },
  },
]

const eyesIn = (look: Look): Glass =>
  ([1, -1] as const).flatMap((inward) =>
    lampEye(
      {
        x: 1 - inward * 17,
        y: -4,
        size: 16,
        color: "#ffc23a",
        high: "#fff8c0",
        inward,
      },
      look,
    ),
  )

/** What is written on it, one line from here to there. Nobody can read it. */
const written = (x: number, y: number, to: number, rise = 0): Stroke => {
  const count = Math.max(3, Math.round(Math.abs(to - x) / 7))
  const points = Array.from({ length: count }, (_, i) => {
    const part = i / (count - 1)
    return [
      x + (to - x) * part,
      y + rise * part + (i % 2 ? -2.6 : 2.2) * (i % 5 === 3 ? 0.2 : 1),
    ]
  })
  return line(points.flat(), 3, { paint: INK, width: [3], strength: 0.62 })
}

/** One half of a sheet, from the fold at 0, 0 outward: it is a wing as well. */
const half = (way: 1 | -1, color: string, own: typeof cream): Glass => [
  {
    points: [0, -14, 34, -25, 85, -24, 77, -6, 87, 20, 40, 25, 0, 17].map(
      (at, i) => (i % 2 ? at : at * way),
    ),
    colors: [color],
    isSharp: true,
    light: 1.16,
    outer: 7,
    painted: {
      ...own,
      round: 16,
      relief: 0.6,
      grain: 0,
      strokes: [
        written(way * 30, -11, way * 72, -2),
        written(way * 28, 1, way * 68),
        written(way * 32, 13, way * 62, 1),
        wash([way * 4, -12, way * 6, 16], 15, 0.5),
      ],
    },
  },
]

/** The upper half of that, which lies folded behind it. It stands on its crease. */
const upper = (way: 1 | -1, color: string, own: typeof cream): Glass => [
  {
    points: [-44, 5, -46, -52, -18, -60, 10, -55, 42, -62, 46, -20, 44, 5].map(
      (at, i) => (i % 2 ? at : at * way),
    ),
    colors: [color],
    isSharp: true,
    light: 1.22,
    outer: 7,
    painted: {
      ...own,
      round: 16,
      relief: 0.6,
      grain: 0,
      strokes: [
        written(way * -30, -42, way * 32, -3),
        written(way * -32, -29, way * 34),
        written(way * -30, -16, way * 20),
        wash([-42, 0, 42, 0], 13, 0.55),
      ],
    },
  },
]

const sharp = (
  points: readonly number[],
  color: string,
  own: typeof cream,
  strokes: readonly Stroke[] = [],
  light = 1.16,
): Shape => ({
  points,
  colors: [color],
  isSharp: true,
  light,
  outer: 6.5,
  painted: { ...own, round: 12, relief: 0.6, grain: 0, strokes },
})

/** Where its point is, once it is folded as a dart. It lies along the x axis. */
const POINT = 88
/** A dart, as is thrown in every school: two wings, and a keel that one holds it by. */
const dart: Glass = [
  sharp([POINT, 0, -70, -50, -42, -9], AMBER, amber, [
    written(-44, -34, 10, 20),
    wash([-40, -12, 60, 0], 12, 0.5),
  ]),
  sharp([POINT, 0, -44, -4, -36, 38], AMBER_DEEP, amber, [], 0.9),
  sharp(
    [POINT, 0, -42, -9, -80, 22],
    CREAM,
    cream,
    [written(-52, 9, 22, -7), written(-38, 0, 6, -2)],
    1.28,
  ),
]

/** Its point has gone into the floor, and is pleated like a fan. */
const pleats: Glass = [
  sharp(
    [
      -26, -15, -14, -21, -8, -11, 2, -18, 6, -7, 14, -10, 14, 9, 6, 7, 1, 17,
      -8, 11, -15, 20, -26, 14,
    ],
    CREAM,
    cream,
    [
      line([-14, -19, -15, 18], 3, { strength: 0.6 }),
      line([1, -16, 1, 15], 3, { strength: 0.6 }),
    ],
  ),
]

const foot: Glass = [
  {
    ...sharp([-8, -10, 9, -10, 22, 14, 4, 12, -9, 18], AMBER, amber, [], 1.35),
    outer: 4.6,
  },
]

/** When it folds itself, and when it is a dart: from here on it only takes aim. */
const OPENS_AT = 7
const FOLDS_AT = 23
const AIMS_AT = 29
/** It is stuck until so long before it gets up, and then pops open. */
const POPS_AT = REST_STEPS - 18
const SMEARS = 5

/** It points up and down by this much at most, as it flies. */
const PITCH = 0.66

const isTrick = ({ attack }: Foe) => attack === "trick"
const isDart = (foe: Foe) => {
  const { mood, moodSteps } = foe
  if (foe.isAsleep || isTrick(foe)) return false
  if (mood === "windup") return moodSteps >= AIMS_AT
  return mood === "strike" || (mood === "rest" && moodSteps < POPS_AT)
}
const isOpen = (foe: Foe) =>
  foe.mood === "windup" &&
  (isTrick(foe) || (foe.moodSteps >= OPENS_AT && foe.moodSteps < AIMS_AT))

/** Glass that is there only now and then. */
const seenIf = (glass: Glass, is: (foe: Foe) => boolean) => ({
  looks: { idle: glass },
  wears: (foe: Foe) => (is(foe) ? "idle" : undefined),
})
const isAlight = ({ alight }: Foe) => alight > 0

const faceOf = (foe: Foe): string => {
  const { mood, moodSteps, attack } = foe
  if (foe.isAsleep || isReeling(foe)) return "shut"
  if (mood === "windup") return isDart(foe) ? "angry" : "wide"
  if (mood === "strike") return "angry"
  if (mood === "rest") return moodSteps < POPS_AT ? "dazed" : "tired"
  return attack === "hush" ? "wide" : "idle"
}

const FOLDED = { tall: -1 }
/** Both of its wings, raised by so much: 0 is flat, and up is more. */
const wings = (up: number, other = up) => ({
  left: { turn: up },
  right: { turn: -other },
  leftTop: FOLDED,
  rightTop: FOLDED,
  dart: { tall: -0.9 },
  tip: { tall: -1 },
})
/** It is a dart, and nothing of the bird is seen but its eyes and its feet. */
const asDart = {
  left: { turn: 1.4, wide: -0.96 },
  right: { turn: -1.4, wide: -0.96 },
  leftTop: FOLDED,
  rightTop: FOLDED,
  blot: { wide: -0.7, tall: -0.72 },
  eyes: { x: -12, y: -14, wide: -0.12, tall: -0.12 },
  tail: { wide: -0.8 },
  tip: { tall: -1 },
}
/** Its feet stand under it as those of a runner, one before the other. */
const braced = {
  leftFoot: { x: -24, y: 10, turn: 0.35, tall: 0.5 },
  rightFoot: { x: -10, y: -2, turn: -0.25, tall: 0.7 },
}
/** Or they are up in the air, over all the rest. */
const kicking = (x: number, turn: number) => ({
  leftFoot: { x: x - 34, y: -44, turn: turn - 0.5, tall: 0.5 },
  rightFoot: { x: x - 78, y: -6, turn: turn + 0.4, tall: 0.5 },
})

/** From 0 to 1 and back, while `at` goes from one to the other. */
const swell = (at: number, from: number, to: number) =>
  at > from && at < to
    ? Math.sin((Math.PI * (at - from)) / (to - from)) ** 2
    : 0
/** After so many steps it does all of its little habits over again. */
const HABITS = 560

/** A page folded like a bird, no larger than a hand. There is never only one. */
export const leaflet: FoeGlass = {
  scale: 0.48,
  tells: true,
  trick: ["corner"],
  parts: {
    page: { at: [0, -44] },
    // What it leaves behind in the air as it goes: streaks of its own glass.
    smear: {
      on: "page",
      at: [-40, 0],
      light: AMBER_HIGH,
      shine: 0.35,
      ...seenIf(
        [
          // The page is smeared along its way, with all that is written on it.
          {
            points: [
              70, 0, -20, -46, -130, -36, -230, -12, -150, -8, -220, 12, -120,
              12, -170, 30, -40, 30,
            ],
            colors: [CREAM],
            light: 1.35,
            outer: NO_LEAD,
            painted: {
              ...cream,
              round: 20,
              strokes: [
                line([0, -28, -90, -24, -180, -14], 5, { paint: AMBER }),
                line([-10, 2, -90, 0, -170, 6], 3, { paint: INK }),
                line([-10, 14, -100, 16], 4, { paint: AMBER }),
              ],
            },
          },
        ],
        (foe) =>
          foe.mood === "strike" && !isTrick(foe) && foe.moodSteps <= SMEARS,
      ),
    },
    tail: {
      on: "page",
      at: [-18, 6],
      late: 0.3,
      points: Math.PI,
      glass: [
        sharp([8, -12, -56, -20, -36, 0, -50, 12, 6, 14], AMBER, amber, [
          line([2, 0, -36, -2], 3, { strength: 0.5 }),
        ]),
      ],
    },
    left: {
      on: "page",
      at: [-3, -4],
      late: 0.25,
      points: Math.PI,
      glass: half(-1, AMBER, amber),
    },
    leftTop: {
      on: "left",
      at: [-42, -22],
      ...seenIf(upper(-1, AMBER, amber), isOpen),
    },
    corner: {
      on: "left",
      at: [-70, -14],
      late: 0.2,
      points: -2.2,
      glass: [
        {
          points: [24, -9, -9, -20, -3, 15],
          colors: ["#fff0c0"],
          isSharp: true,
          outer: 6,
          painted: { deep: AMBER_DEEP, high: "#fffbe8" },
        },
      ],
    },
    leftFoot: {
      on: "page",
      at: [-12, 30],
      late: 0.15,
      points: 1.5,
      glass: foot,
    },
    rightFoot: {
      on: "page",
      at: [14, 30],
      late: 0.15,
      points: 1.5,
      glass: foot,
    },
    right: {
      on: "page",
      at: [6, -4],
      late: 0.15,
      points: 0,
      glass: half(1, CREAM, cream),
    },
    rightTop: {
      on: "right",
      at: [42, -22],
      ...seenIf(upper(1, CREAM, cream), isOpen),
    },
    sideFlames: {
      on: "page",
      at: [0, -10],
      late: 0.4,
      hangs: true,
      light: "#ff9a2e",
      ...seenIf([...flame(64, 19, -46), ...flame(56, 17, 44)], isAlight),
    },
    middleFlame: {
      on: "page",
      at: [0, -18],
      late: 0.4,
      hangs: true,
      light: "#ff9a2e",
      ...seenIf(flame(84, 23), isAlight),
    },
    // Where it is folded there is a beak, and behind that all of its wits.
    jaw: {
      on: "page",
      at: [26, 8],
      glass: [sharp([-8, -8, 42, 0, 24, 13, -6, 15], AMBER_DEEP, amber)],
    },
    blot: {
      on: "page",
      glass: [
        sharp([22, -20, 80, 5, 26, 13], AMBER, amber, [], 1.3),
        {
          points: [
            -32, -6, -20, -28, 4, -34, 30, -26, 42, -4, 28, 16, 6, 34, -16, 22,
          ],
          colors: [CREAM],
          light: 1.25,
          outer: 7,
          painted: { ...cream, round: 14, grain: 0 },
        },
      ],
    },
    dart: { on: "page", ...seenIf(dart, isDart) },
    pleats: {
      on: "page",
      at: [POINT - 14, 0],
      ...seenIf(pleats, (foe) => foe.mood === "rest" && isDart(foe)),
    },
    // Its light runs into its point as it takes aim.
    tip: {
      on: "page",
      at: [POINT, 0],
      light: AMBER_HIGH,
      shine: 0.16,
      ...seenIf(
        [
          {
            points: [3, 0, -58, -15, -46, 0, -58, 12],
            colors: ["#fff0a8"],
            isSharp: true,
            light: 1.8,
            outer: NO_LEAD,
            painted: { deep: "#ffc84a", high: "#fffbe0" },
          },
        ],
        (foe) => isDart(foe) && foe.mood !== "rest",
      ),
    },
    eyes: {
      on: "page",
      blinks: true,
      looks: {
        idle: eyesIn("calm"),
        wide: eyesIn("wide"),
        angry: eyesIn("angry"),
        dazed: eyesIn("dazed"),
        tired: eyesIn("tired"),
        shut: eyesIn("shut"),
      },
      wears: faceOf,
    },
    // Its edges go first, once it burns.
    leftChar: {
      on: "left",
      at: [-60, -21],
      ...seenIf(
        charred([
          -30, -5, 32, -3, 25, 8, 14, 4, 5, 16, -7, 6, -16, 19, -31, 14,
        ]),
        isAlight,
      ),
    },
    rightChar: {
      on: "right",
      at: [60, -21],
      ...seenIf(
        charred([-32, -4, 33, -6, 32, 13, 23, 6, 15, 10, 2, 3, -11, 9, -23, 3]),
        isAlight,
      ),
    },
  },
  poses: {
    // Like an open book with feet: both of its pages are out, and it flaps them as it hops.
    idle: {
      pose: { ...wings(0.48), page: { wide: -0.03 } },
      steps: 9,
    },
    // Another takes aim: it lies flat on the floor, and looks up from there.
    "idle hush": {
      pose: {
        ...wings(-0.16),
        page: { y: 24, tall: -0.3, wide: -0.08 },
        eyes: { y: -6 },
        leftFoot: { y: -18, turn: 0.8 },
        rightFoot: { y: -18, turn: -0.8 },
        tail: { turn: -0.3 },
      },
      steps: 8,
      ease: overshoot,
    },
    windup: {
      // It starts, on the tips of its toes.
      pose: {
        ...wings(1.3, 1.2),
        page: { y: -12, x: -4, tall: 0.12 },
        jaw: { turn: 0.6 },
        leftFoot: { tall: 0.5 },
        rightFoot: { tall: 0.5 },
        tail: { turn: 0.5 },
      },
      steps: 4,
      next: [
        {
          // It opens up, all of the page that it is, and leans away.
          after: OPENS_AT,
          steps: 12,
          ease: overshoot,
          pose: {
            ...wings(0.06),
            leftTop: {},
            rightTop: {},
            page: { x: -6, y: -2, turn: -0.06, wide: 0.17, tall: 0.24 },
            jaw: { turn: 0.75 },
            tail: { turn: -0.5 },
          },
        },
        {
          // It claps shut, down the middle.
          after: FOLDS_AT,
          steps: 6,
          ease: easeIn,
          pose: {
            ...wings(1.5, 1.45),
            left: { turn: 1.5 },
            right: { turn: -1.45 },
            page: { x: -8, y: 6, turn: -0.3, wide: -0.15 },
            dart: { tall: -0.9 },
          },
        },
        {
          // A dart, on both of its feet.
          after: AIMS_AT,
          steps: 7,
          ease: swingOver,
          pose: {
            ...asDart,
            ...braced,
            page: { x: -2, y: 0, turn: -0.3, wide: 0.2, tall: 0.14 },
            dart: {},
          },
        },
        {
          // It rears up, further and further, and its light runs to its point.
          after: AIMS_AT + 7,
          steps: SIGN_AT - AIMS_AT - 7,
          ease: creep,
          pose: {
            ...asDart,
            ...braced,
            page: { x: -22, y: -14, turn: -0.94, wide: 0.38, tall: 0.34 },
            dart: {},
            tip: { tall: -0.35 },
          },
        },
        {
          // The last sign: it is pulled back and down, as if by a hand.
          after: SIGN_AT,
          steps: 9,
          ease: creep,
          pose: {
            ...asDart,
            ...braced,
            page: { x: -70, y: 5, turn: -0.7, wide: 0.54, tall: 0.42 },
            dart: {},
            tip: { tall: 0.3 },
            eyes: { x: -14, y: -14, wide: -0.02, tall: -0.34 },
          },
        },
      ],
    },
    strike: {
      pose: {
        ...asDart,
        page: { wide: 0.1, tall: -0.2 },
        dart: {},
        tip: {},
        leftFoot: { x: -48, y: -34, turn: 1.3 },
        rightFoot: { x: -62, y: -22, turn: 1.1 },
      },
      steps: 2,
      next: [
        {
          // It catches up with its own smear.
          after: 2,
          steps: 4,
          ease: easeIn,
          pose: {
            ...asDart,
            page: { wide: 0.06, tall: -0.12 },
            smear: { wide: -0.75 },
            dart: {},
            tip: {},
            leftFoot: { x: -48, y: -34, turn: 1.3 },
            rightFoot: { x: -62, y: -22, turn: 1.1 },
          },
        },
      ],
    },
    rest: {
      // Into the floor with its point: all of it is pushed together.
      pose: {
        ...asDart,
        dart: {},
        page: { x: 10, y: 8, turn: 1.05, wide: -0.5, tall: 0.35 },
        ...kicking(4, 1.6),
      },
      steps: 2,
      next: [
        {
          // It is stuck, with its feet in the air.
          after: 3,
          steps: 12,
          ease: overshoot,
          pose: {
            ...asDart,
            dart: {},
            page: { x: 6, y: -4, turn: 0.95, wide: -0.2 },
            ...kicking(0, 2.1),
          },
        },
        {
          // It pulls.
          after: POPS_AT - 9,
          steps: 8,
          ease: easeIn,
          pose: {
            ...asDart,
            dart: {},
            page: { x: -16, y: -10, turn: 0.6, wide: 0.04, tall: -0.14 },
            leftFoot: { x: 0, y: 4, turn: -1.1, tall: 0.5 },
            rightFoot: { x: -40, y: 2, turn: -0.9, tall: 0.5 },
          },
        },
        {
          // Out it pops, creased all over.
          after: POPS_AT,
          steps: 10,
          ease: overshoot,
          pose: {
            ...wings(0.1, -0.1),
            page: { y: 10, turn: -0.06 },
            jaw: { turn: 0.55 },
          },
        },
      ],
    },
    asleep: {
      pose: { ...wings(-0.12), page: { y: 18, tall: -0.2 } },
      steps: 20,
    },
  },
  stirs({ foe, time, ahead, down }) {
    const { mood, moodSteps, isGrounded, alight } = foe
    const isBird = !isDart(foe)
    const isIdle = mood === "idle" && !foe.isAsleep
    const isHushed = isIdle && foe.attack === "hush"
    const isCalm = isIdle && isGrounded && !isHushed
    // One stroke takes it up, and then it comes down with both wings up, feet first.
    const isHopping = isIdle && !isGrounded
    const flap = isGrounded
      ? Math.sin(time * 0.16) * (isCalm ? 0.07 : 0.03)
      : isHopping
        ? clamp(down * 0.11, -0.42, 0.26) + Math.sin(time * 1.3) * 0.05
        : 0
    const reaches = isHopping ? clamp(-down * 0.02, -0.06, 0.1) : 0
    /** Less and less is left of it. */
    const burnt = 1.25 - alight / 400
    const lick = (from: number) => ({
      turn: mood === "strike" ? -0.5 : 0,
      tall: Math.sin(time * 0.5 + from) * 0.22,
    })
    const dance = alight > 0 && isIdle ? Math.sin(time * 0.6) : 0
    const at = time % HABITS
    // It looks at the one beside it, preens a wing, and its corner won't lie down.
    const glances = isCalm ? swell(at, 90, 150) : 0
    const preens = isCalm ? swell(at, 250, 340) : 0
    const pecks = preens * Math.sin(time * 0.55)
    const curls = isCalm ? swell(at, 430, 450) + swell(at, 462, 482) : 0
    const head = {
      turn: -glances * 0.3 - preens * 0.55 + pecks * 0.1,
      x: -glances * 9 - preens * 14,
      y: pecks * 5 - glances * 3,
    }
    // It points where it flies.
    const pitch =
      mood === "strike" && !isTrick(foe)
        ? moodSteps < 1
          ? // It is still laid back as it was when it took aim.
            -PITCH * 0.6
          : clamp(Math.atan2(down, Math.abs(ahead) + 3), -PITCH, PITCH)
        : 0
    // Still, but not dead: paper that is held too tight.
    const isHeld = mood === "windup" && !isBird
    const strains = isHeld ? (moodSteps - AIMS_AT) / 30 : 0
    const hums = Math.sin(time * 2.3) * strains * 0.022
    const isStuck = mood === "rest" && !isBird && moodSteps > 4
    const kicks = isStuck ? Math.sin(time * 0.62) * 0.75 : 0
    // It sways as an arrow does, and tugs at its point again and again.
    const wags = isStuck
      ? Math.sin(moodSteps * 0.5) * 0.3 * Math.exp(-moodSteps / 14)
      : 0
    const tugs = isStuck ? swell(moodSteps % 11, 3, 11) : 0
    const pants =
      mood === "rest" && isBird ? Math.sin(moodSteps * 0.9) * 0.12 : 0
    // It is off the floor with fright, and its feet still run.
    const jumps =
      mood === "windup" && !isTrick(foe) ? swell(moodSteps, 0, 9) : 0
    const opens = isOpen(foe) ? Math.sin(time * 0.9) * 0.05 : 0
    return {
      all: { x: dance * 3 },
      ...(alight > 0 && {
        leftChar: { tall: burnt - 0.4 },
        rightChar: { tall: burnt - 0.4 },
        sideFlames: lick(0),
        middleFlame: lick(2),
      }),
      page: {
        turn: pitch + hums + wags + (isHopping ? down * 0.022 : 0),
        y: isHushed ? Math.sin(time * 0.5) * 0.8 : -tugs * 7 - jumps * 30,
        wide: tugs * 0.14 - reaches * 0.6,
        tall: reaches,
      },
      ...(isStuck && { pleats: { wide: tugs * 0.5 } }),
      blot: head,
      jaw: { ...head, turn: head.turn + Math.max(0, pants) * 3 },
      eyes: head,
      corner: { turn: curls * 1.1 + opens * 3 },
      leftFoot: {
        turn:
          kicks +
          jumps * Math.sin(time * 1.5) +
          (isHopping ? 0.3 - down * 0.08 : 0),
      },
      rightFoot: {
        turn:
          -kicks -
          jumps * Math.sin(time * 1.5) +
          (isHopping ? 0.1 - down * 0.08 : 0),
      },
      tail: { turn: flap * 0.6 },
      left: { turn: flap + opens + pants + dance * 0.3 - preens * 0.45 },
      right: { turn: -flap - opens - pants - dance * 0.3 },
    }
  },
  glow: { color: "#b88a3a", floor: "#ffd070" },
  splinters: [CREAM, AMBER, CREAM_HIGH, INK],
}
