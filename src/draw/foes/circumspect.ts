import {
  COCKS,
  FOOT,
  LEG as LEG_IN_ROOM,
  type Legs,
  legsOf,
  LIFTS,
  RAISED,
  STARTS,
  strideOf,
  STUCK_STEPS,
  SWING_STEPS,
  TAPS,
  TUGS,
  TURN_STEPS,
  WINDUP_STEPS,
} from "@/src/sim/foes/circumspectLegs"
import type { Foe } from "@/src/sim/foes/foe"
import { clamp01, smoothFrom } from "../between"
import { alongLines, line, ring, round, spot, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, easeIn, easeOut, overshoot, swingOver } from "../pose"
import type { FoeGlass } from "./figure"
import { flinchOf, SLACK, winceOf } from "./flinch"
import { lamps } from "./lamps"
import { mouthAt, NIGHT, NO_LEAD } from "./pieces"

const STEEL = "#b4c8ee"
const STEEL_HIGH = "#fdf8e4"
const STEEL_DEEP = "#3a3494"
const ENAMEL = "#4a7ae0"
const ENAMEL_HIGH = "#c8e4ff"
const ENAMEL_DEEP = "#28308a"
const BRASS = "#d8943a"
const PENCIL = "#f2ae3a"
const CORK = "#d49a6a"
const GLEAM = "#ffd070"

const steel = { deep: STEEL_DEEP, high: STEEL_HIGH }
const enamel = { deep: ENAMEL_DEEP, high: ENAMEL_HIGH }
const brass = { deep: "#a04848", high: "#fff6b8" }

/** From the hinge down to the end of a leg. */
const LEG = 240
const SCALE = LEG_IN_ROOM / LEG
const FOOT_AT = FOOT / SCALE

/** The upper half of a leg, which both of them have: a slim hip, and a calf. */
const shank: Shape = {
  points: [
    -13, -8, 13, -8, 19, 22, 17, 60, 12, 100, 14, 156, -14, 156, -12, 100, -17,
    60, -19, 22,
  ],
  colors: ["#a6bcf0", "#98b0ec"],
  light: 1.08,
  cut: alongLines([-24, 88, 24, 80]),
  painted: {
    ...steel,
    round: 11,
    grain: Math.PI / 2,
    hatch: 0.1,
    strokes: [
      line([6, 8, 9, 40, 3, 100, 5, 150], 3.4, {
        paint: "light",
        strength: 0.75,
      }),
      // Cold below, where the light doesn't get, and a fold at the knee.
      wash([-14, 20, -12, 60, -8, 100, -11, 150], 9, 0.4),
      wash([-12, 96, 0, 102, 12, 96], 8, 0.45),
      line([-7, 24, -6, 60, -4, 92], 2.2, { strength: 0.45 }),
      wash([-12, 8, 0, 14, 12, 8], 10, 0.5),
    ],
  },
}
const sleeve: Shape = {
  points: [-17, 146, 17, 146, 19, 158, 17, 172, -17, 172, -19, 158],
  colors: [ENAMEL],
  light: 1.2,
  outer: 4.6,
  painted: {
    ...enamel,
    round: 8,
    strokes: [line([-15, 159, 0, 162, 15, 159], 2.6, { width: [2.6] })],
  },
}

/** It has put a cork on its needle, as somebody might get hurt. */
const needleLeg: Glass = [
  shank,
  {
    points: [-6, 168, 6, 168, 4.5, 220, -4.5, 220],
    colors: [STEEL],
    light: 1.2,
    outer: 4,
    painted: { ...steel, round: 5 },
  },
  sleeve,
  {
    points: [-14, 208, 14, 208, 17, 225, 13, LEG, -13, LEG, -17, 225],
    colors: [CORK],
    light: 1.15,
    painted: {
      deep: "#6a3450",
      high: "#ffe0a8",
      round: 8,
      strokes: [
        spot(round(-5, 222, 2.4, 1.9), "ink"),
        spot(round(6, 231, 2.6, 1.9), "ink"),
        spot(round(3, 216, 1.8, 1.5), "ink"),
      ],
    },
  },
]

/** The great pencil that it fights with. It shines as it comes around. */
const pencilLeg = (shines = 0): Glass => [
  shank,
  {
    // Its point has seen better days.
    points: [-16, 200, 16, 200, 5, LEG - 4, 0, LEG, -5, LEG - 4],
    colors: ["#ffe2b0", "#3a2a58"],
    light: 1.2 + shines,
    outer: 4.6,
    cut: (_, y) => (y < 222 ? 0 : 1),
    painted: { deep: "#8a4a50", high: "#fff6d0", round: 7 },
  },
  {
    points: [
      -17, 166, 17, 166, 17, 202, 11, 208, 5, 202, 0, 209, -5, 202, -11, 208,
      -17, 202,
    ],
    colors: [PENCIL],
    light: 1.2 + shines,
    painted: {
      deep: "#a04a30",
      high: "#fff0a0",
      round: 8,
      strokes: [
        line([6, 172, 6, 200], 2.6, { strength: 0.45 }),
        line([-6, 172, -6, 200], 2.6, { strength: 0.45 }),
        line([11, 174, 11, 198], 2.4, { paint: "light" }),
      ],
    },
  },
  sleeve,
]

/** A bow of its own glass that the pencil draws after it. */
const SMEARS = 1.15
const smear: Glass = [
  {
    points: [0, 1, 2, 3, 4, 5, 6, 7]
      .flatMap((i) => {
        const way = (i / 7) * SMEARS
        return [Math.sin(way) * LEG, Math.cos(way) * LEG]
      })
      .concat(
        [6, 5, 4, 3, 2, 1, 0].flatMap((i) => {
          const way = (i / 7) * SMEARS
          const far = LEG - 84 * (1 - i / 7) ** 0.8
          return [Math.sin(way) * far, Math.cos(way) * far]
        }),
      ),
    colors: [PENCIL],
    light: 1.5,
    outer: NO_LEAD,
    painted: { deep: "#e07a30", high: "#fff6c0", round: 14, hatch: 0 },
  },
]

const range = (count: number) => Array.from({ length: count }, (_, i) => i)
const HEAD = 46
const EYES = {
  at: [
    [-9, 1],
    [24, 1],
  ],
  size: 14,
  color: "#ffc23a",
  high: "#fff8c0",
} as const
const eyes = (look: Look): Glass => lamps(EYES, look)
/** Screwed up, as it pulls with all its might. */
const squeezed: Glass = EYES.at.map(([x, y], i) => {
  const way = i ? -1 : 1
  return {
    points: [
      x - 13 * way,
      y - 9,
      x + 11 * way,
      y,
      x - 13 * way,
      y + 9,
      x - 12 * way,
      y + 3,
      x - 1 * way,
      y,
      x - 12 * way,
      y - 3,
    ],
    colors: [NIGHT],
    light: 0.4,
    outer: 2,
    painted: {},
  }
})

const opens = mouthAt(7, 27, 2.4)
const lips = (points: number[]): Glass => [
  { points, colors: [NIGHT], light: 0.4, outer: 2.4, painted: {} },
]

/** What its face says now, for its eyes and for its mouth. */
type Face =
  | "idle"
  | "starts"
  | "measures"
  | "strains"
  | "last"
  | "lets"
  | "dazed"
  | "tugs"
const faceOf = (foe: Foe): Face => {
  const { mood, moodSteps, isAsleep } = foe
  if (isAsleep) return "tugs"
  const wince = winceOf(foe)
  if (wince) return wince === "shut" ? "tugs" : "starts"
  if (mood === "windup") {
    if (moodSteps < STARTS + 4) return "starts"
    if (moodSteps < LIFTS + 4) return "measures"
    return moodSteps < COCKS ? "strains" : "last"
  }
  if (mood === "strike") return "lets"
  if (mood === "idle") return "idle"
  const isTugging = TUGS.some(
    (tug) => moodSteps > tug - 4 && moodSteps < tug + 9,
  )
  return isTugging ? "tugs" : "dazed"
}

/** It sways for longer than its eyeglass is in the air. */
const FLINCHES = { ...SLACK, lasts: 53 }
const FLIES = 26

/** How its legs were shown last. One that is stopped lets its leg fall, and not at once. */
const shown = new WeakMap<Foe, Legs>()
const FALLS_BY = 0.17
const toward = (from: number, to: number, most: number) =>
  from + Math.max(-most, Math.min(most, to - from))
const heldBy = (foe: Foe): Legs => {
  const legs = legsOf(foe)
  const was = shown.get(foe)
  let now = legs
  if (was && foe.mood === "idle") {
    const leg = was.leg > Math.PI ? was.leg - 2 * Math.PI : was.leg
    now = {
      foot: toward(was.foot, legs.foot, 16),
      lift: toward(was.lift, legs.lift, 12),
      stand: toward(was.stand, legs.stand, FALLS_BY),
      leg: toward(leg, legs.leg, FALLS_BY),
      long: toward(was.long, legs.long, 0.1),
    }
  }
  shown.set(foe, now)
  return now
}

/** It turns on its point, as compasses do: it gets thin, and wide again. */
const turned = ({ mood, moodSteps, span }: Foe) => {
  if (mood !== "idle" || !span || span.turns === null) return 1
  const by = (moodSteps - span.turns) / TURN_STEPS
  const wide = -Math.cos(by * Math.PI)
  // Steel is never quite without a side.
  return by < 1 ? Math.sign(wide || 1) * Math.max(0.2, Math.abs(wide)) : 1
}

/** Steps since one of its pulls began, or null. */
const pullOf = ({ mood, moodSteps }: Foe) => {
  const tug = TUGS.find((at) => moodSteps >= at && moodSteps < at + 11)
  return mood === "rest" && tug !== undefined
    ? Math.sin(((moodSteps - tug) / 11) * Math.PI)
    : 0
}

/** Compasses that would rather not come too near. */
export const circumspect: FoeGlass = {
  scale: SCALE,
  tells: true,
  // It is made of steel.
  gives: 0.45,
  parts: {
    // It turns about its needle, which is where it has been set down.
    stand: { at: [-FOOT_AT, 0] },
    smear: {
      on: "stand",
      at: [0, -LEG],
      isLost: true,
      light: GLEAM,
      shine: 0.8,
      looks: { idle: smear },
      wears: ({ mood, moodSteps }) =>
        mood === "strike" && moodSteps > 4 && moodSteps <= SWING_STEPS + 1
          ? "idle"
          : undefined,
    },
    farLeg: { on: "stand", at: [0, -LEG], glass: needleLeg },
    nearLeg: { on: "stand", at: [0, -LEG], glass: pencilLeg() },
    gleam: {
      on: "nearLeg",
      at: [0, LEG - 16],
      light: GLEAM,
      shine: 1,
      isLost: true,
      looks: {
        idle: [
          {
            points: round(0, 0, 13, 20),
            colors: [GLEAM],
            light: 1.8,
            outer: NO_LEAD,
            painted: { deep: "#ffb040", high: "#fff6c8", round: 9 },
          },
        ],
      },
      wears: ({ mood, moodSteps }) =>
        mood === "windup" && moodSteps > LIFTS ? "idle" : undefined,
    },
    swing: {
      on: "stand",
      at: [0, -LEG],
      isLost: true,
      looks: { idle: pencilLeg(0.35) },
      wears: ({ mood }) => (mood === "strike" ? "idle" : undefined),
    },
    hinge: { on: "stand", at: [0, -LEG] },
    // The bow that says how wide its legs are, and the screw on it.
    bow: {
      on: "hinge",
      at: [0, 50],
      glass: [
        {
          points: [
            -37, 10, -25, -6, 0, -13, 25, -6, 37, 10, 32, 17, 19, 6, 0, 1, -19,
            6, -32, 17,
          ],
          colors: [ENAMEL],
          light: 1.2,
          outer: 4.4,
          painted: { ...enamel, round: 5 },
        },
        {
          points: round(0, -5, 11),
          colors: [PENCIL],
          light: 1.25,
          outer: 3.6,
          painted: { high: "#fff4b0", deep: "#a04a30", round: 5 },
        },
      ],
    },
    head: {
      on: "hinge",
      at: [0, -2],
      hops: 0.3,
      nods: 0.2,
      glass: [
        {
          points: round(0, 0, HEAD),
          colors: [ENAMEL],
          light: 1.3,
          painted: {
            ...enamel,
            round: 24,
            hatch: 0.12,
            strokes: [
              wash([-35, 16, -12, 33, 19, 35], 14, 0.5),
              line([-36, -2, -33, 14, -22, 28], 3, {
                paint: "light",
                strength: 0.5,
              }),
            ],
          },
        },

        {
          // All the degrees that there are, worn like a cap. It knows each of them.
          points: [
            ...ring(0, 0, HEAD + 3, HEAD + 3, Math.PI * 1.03, Math.PI * 1.97),
            ...ring(0, 4, HEAD - 10, HEAD - 15, Math.PI * 1.97, Math.PI * 1.03),
          ],
          colors: [BRASS],
          light: 1.2,
          outer: 4.8,
          painted: {
            ...brass,
            round: 8,
            strokes: range(9).map((i) => {
              const way = Math.PI * (1.1 + i * 0.1)
              const [u, v] = [Math.cos(way), Math.sin(way)]
              const long = i % 4 ? 38 : 33
              return line([u * 45, v * 45, u * long, v * long], 2.6, {
                width: [2.6],
                strength: 0.8,
              })
            }),
          },
        },
      ],
    },
    // The knob by which others used to turn it. It turns by itself now.
    knob: {
      on: "head",
      at: [0, -36],
      isBehind: true,
      late: 0.25,
      glass: [
        {
          points: [-10, 4, -14, -20, -9, -29, 9, -29, 14, -20, 10, 4],
          colors: [STEEL],
          light: 1.1,
          painted: {
            ...steel,
            round: 8,
            strokes: [
              line([-5, -22, -4, -4], 2.2, { strength: 0.6 }),
              line([5, -22, 4, -4], 2.2, { strength: 0.6 }),
            ],
          },
        },
      ],
    },
    mouth: {
      on: "head",
      looks: {
        idle: lips([-1, 27, 7, 25, 17, 27, 7, 30]),
        starts: opens(6, 8),
        measures: lips([0, 29, 5, 24, 13, 23, 9, 28, 4, 31]),
        strains: lips([-6, 31, 7, 24, 20, 31, 18, 34, 7, 29, -4, 34]),
        last: opens(13, 11),
        lets: opens(15, 9),
        dazed: lips([
          -5, 31, 1, 26, 7, 30, 13, 26, 19, 31, 13, 31, 7, 34, 1, 31,
        ]),
        tugs: lips([-7, 25, 21, 25, 19, 32, -5, 32]),
      },
      wears: faceOf,
      falls: "last",
    },
    eyes: {
      on: "head",
      blinks: true,
      looks: {
        idle: eyes("sly"),
        starts: eyes("wide"),
        measures: eyes("calm"),
        strains: eyes("angry"),
        last: eyes("wide"),
        lets: eyes("angry"),
        dazed: eyes("dazed"),
        tugs: squeezed,
      },
      wears: faceOf,
      falls: "last",
    },
    // An eyeglass, for the one that measures, on a chain, for the one that is careful.
    eyeglass: {
      on: "head",
      at: [24, 1],
      glass: [
        {
          points: [...round(0, 0, 24), 24, 0, ...round(0, 0, 18, -18), 18, 0],
          colors: [PENCIL],
          light: 1.3,
          outer: 2.8,
          painted: { high: "#fff4b0", deep: "#a04a30" },
        },
      ],
    },
    chain: {
      on: "eyeglass",
      at: [13, 20],
      late: 0.12,
      bends: [1.35, 1.6, 1.75],
      glass: range(5).map((i) => ({
        points: round(5 + i * 9, 0, 5.6, i % 2 ? 3 : 4.4),
        colors: [PENCIL],
        light: 1.35,
        outer: 2,
        painted: brass,
      })),
    },
  },
  poses: {
    idle: { pose: {}, steps: 18, ease: overshoot },
    windup: {
      // It shrinks back from what it sees, and its eyeglass jumps.
      pose: {
        head: { y: -16, turn: -0.16, tall: 0.08, wide: -0.04 },
        eyeglass: { y: -17, x: 5, turn: -0.3 },
      },
      steps: 6,
      ease: overshoot,
      next: [
        // It bends down to look along its leg.
        {
          after: STARTS + 6,
          pose: {
            head: { x: 17, y: 12, turn: 0.42 },
            eyeglass: { x: 4, wide: 0.3, tall: 0.3 },
          },
          steps: TAPS - STARTS - 8,
          ease: swingOver,
        },
        // It looks up to where its leg goes.
        {
          after: LIFTS,
          pose: {
            head: { x: -6, y: -2, turn: -0.36 },
            eyeglass: { y: -3, x: -3 },
          },
          steps: RAISED - LIFTS - 4,
          ease: creep,
        },
        // And at the hero again, with its chin down.
        {
          after: RAISED - 4,
          pose: {
            head: { x: 15, y: 21, turn: 0.3, tall: -0.1, wide: 0.08 },
            eyeglass: { wide: 0.12, tall: 0.12 },
          },
          steps: COCKS - RAISED,
          ease: overshoot,
        },
        // And the last sign.
        {
          after: COCKS,
          pose: {
            head: { x: -16, y: -14, turn: -0.3, tall: 0.1, wide: -0.03 },
            eyeglass: { wide: 0.42, tall: 0.42 },
          },
          steps: 7,
          ease: overshoot,
        },
      ],
    },
    strike: {
      pose: {
        head: { x: 24, y: 16, turn: 0.55, tall: 0.05 },
        eyeglass: { x: 6, y: -4 },
      },
      steps: SWING_STEPS,
      ease: easeIn,
    },
    rest: {
      // It lands a good deal harder than it had worked out.
      pose: {
        head: { x: 10, y: 30, turn: 0.7, tall: -0.16, wide: 0.12 },
        eyeglass: { x: 9, y: 12, turn: 0.4 },
      },
      steps: 5,
      ease: easeOut,
      next: [
        {
          after: 6,
          pose: {
            head: { x: 4, y: 6, turn: 0.2 },
            eyeglass: { x: 7, y: 9, turn: 0.4 },
          },
          steps: 16,
          ease: overshoot,
        },
        {
          after: STUCK_STEPS,
          pose: { head: { x: -10, y: -6, turn: -0.28 } },
          steps: 12,
          ease: overshoot,
        },
        { after: STUCK_STEPS + 18, pose: {}, steps: 14 },
      ],
    },
  },
  stirs({ foe, time }) {
    const { mood, moodSteps } = foe
    const { foot, lift, stand, leg, long } = heldBy(foe)
    const isSwinging = mood === "strike" && moodSteps <= SWING_STEPS
    const held = { turn: leg - stand, tall: long - 1 }
    // Once it is down, the other one that is the same lies there already.
    const near = isSwinging
      ? { turn: leg - stand - 2 * Math.PI, tall: -1, wide: -1 }
      : mood === "strike"
        ? { ...held, turn: held.turn - 2 * Math.PI }
        : held
    const upright = -stand * 0.85

    const isCalm = mood === "idle"
    const stride = strideOf(foe)
    const sway = isCalm && stride === null ? Math.sin(time * 0.045) : 0
    // Now and then it polishes its point of view: the eyeglass, round and round.
    const since = time % 310
    const wipes = isCalm
      ? smoothFrom(0, 12, since) - smoothFrom(50, 64, since)
      : 0
    const peers =
      stride === null
        ? 0
        : smoothFrom(0, 0.3, stride) - smoothFrom(0.6, 0.9, stride)
    const shakes =
      mood === "windup" && moodSteps > RAISED
        ? Math.sin(moodSteps * 1.7) *
          1.1 *
          (1 + (moodSteps - RAISED) / (WINDUP_STEPS - RAISED))
        : 0
    const isDown = mood === "rest" && moodSteps <= STUCK_STEPS
    const giddy =
      mood === "rest" ? Math.sin(moodSteps * 0.14) * (isDown ? 1 : 0.5) : 0
    const pull = pullOf(foe)
    const gleams = mood === "windup" ? smoothFrom(LIFTS, COCKS, moodSteps) : 0
    const last = mood === "windup" ? smoothFrom(COCKS, COCKS + 5, moodSteps) : 0
    const grown = gleams * 0.55 + last * 0.6 - 1 + shakes * 0.1
    const wide = clamp01((stand - Math.min(stand, leg)) / 1.9)

    // A blow knocks the eyeglass off its face: it goes over in the air, and comes back down.
    const flinch = flinchOf(foe, time, FLINCHES)
    const struck = flinch?.much ?? 0
    const after = flinch?.muchLater(3) ?? 0
    const left = flinch ? flinch.hard * Math.max(0, 1 - flinch.age / FLIES) : 0
    const flies =
      left > 0 ? Math.sin(Math.PI * Math.min(1, (1 - left) * 1.15)) : 0
    const flips = left > 0 ? Math.min(1, (1 - left) * 1.15) : 0
    // Now and then it takes an angle with its own head, click by click, and nods to it.
    const clicks = isCalm && stride === null && left === 0 ? since - 150 : -1
    const angle =
      clicks > 0 && clicks < 96
        ? (Math.min(5, Math.floor(clicks / 9)) +
            Math.min(1, (clicks % 9) / 3) * (clicks < 45 ? 1 : 0)) /
          6
        : 0
    const took = angle * (1 - smoothFrom(64, 76, clicks))
    const nod = clicks > 76 ? Math.sin(((clicks - 76) / 20) * Math.PI) : 0
    const nods = clicks > 76 && clicks < 96 ? nod : 0
    return {
      all: { wide: turned(foe) - 1 },
      stand: {
        x: foot / SCALE + FOOT_AT,
        y: -lift / SCALE,
        turn: stand,
      },
      farLeg: { x: shakes * 0.8, turn: -struck * 0.07 },
      nearLeg: near,
      swing: { ...held, wide: isSwinging ? -0.1 : 0 },
      smear: { ...held, wide: held.tall },
      gleam: { wide: grown, tall: grown },
      hinge: { turn: upright - struck * 0.1, x: shakes - struck * 7 },
      bow: {
        wide: wide * 0.5 - 0.12 + after * 0.2,
        turn: stand * 0.5 + after * 0.2,
        y: pull * 4,
      },
      head: {
        turn:
          sway * 0.07 +
          wipes * Math.sin(since * 0.35) * 0.05 +
          peers * 0.3 +
          giddy * 0.3 * (1 - pull) -
          pull * 0.55 +
          shakes * 0.02 -
          struck * 0.62 -
          took * 0.42 +
          nods * 0.2,
        x:
          sway * 10 +
          peers * 10 +
          giddy * 9 * (1 - pull) -
          pull * 16 -
          struck * 26 -
          took * 12,
        y: peers * 7 - pull * 8 + Math.abs(struck) * 9 + nods * 8,
      },
      knob: {
        turn: gleams * Math.sin(moodSteps * 0.8) * 0.2,
        y: -gleams * 5 - last * 8 - Math.max(0, after) * 17,
      },
      eyeglass: {
        x: wipes * Math.cos(since * 0.35) * 5 + flies * 13,
        y: wipes * Math.sin(since * 0.35) * 5 - flies * 44 + nods * 4,
        turn: Math.sin(flips * Math.PI * 2) * 1.5,
        // It looks through it at what it has found out.
        wide: took * 0.15,
        tall: took * 0.15,
      },
    }
  },
  glow: { color: "#8a6af0", floor: "#ffc06a" },
  splinters: [STEEL, ENAMEL, PENCIL, STEEL_HIGH],
}
