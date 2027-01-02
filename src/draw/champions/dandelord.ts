import { line, round, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "../foes/figure"
import { foeGlasses } from "../foes/index"
import { coronet, dress, GOLD } from "./dress"

const PLUM = "#7a3ac8"
const SILK = "#fff4d8"
const WICKER = "#d8964a"

/** A basket for the pips that he is about to sow. */
const basket: Glass = [
  {
    points: limb([-20, -2, -14, -24, 10, -24, 17, -2], [3, 3, 3, 3]),
    colors: [WICKER],
    outer: 4,
    painted: { deep: "#6a2444", high: "#ffdc90" },
  },
  {
    points: [-25, -4, 23, -4, 18, 19, -19, 19],
    colors: [WICKER],
    isSharp: true,
    light: 1.2,
    outer: 5,
    painted: {
      deep: "#6a2444",
      high: "#ffdc90",
      round: 8,
      strokes: [
        line([-22, 4, 20, 4], 2.6),
        line([-20, 12, 18, 12], 2.6),
        line([-10, -3, -8, 18], 2.6),
        line([6, -3, 5, 18], 2.6),
      ],
    },
  },
  ...[-13, 0, 12].map((x) => ({
    points: round(x, -7, 7, 6),
    colors: ["#b05a3a"],
    light: 1.4,
    outer: 3,
    painted: { high: "#ffdc90" },
  })),
]

/** A ribbon across his chest, for the best lawn of the year. Every year. */
const order: Glass = [
  {
    points: [
      0, -9, 6, -4, 13, -5, 10, 2, 14, 8, 6, 8, 0, 15, -6, 8, -14, 8, -10, 2,
      -13, -5, -6, -4,
    ],
    colors: [GOLD],
    isSharp: true,
    light: 1.4,
    outer: 3.6,
    painted: {
      deep: "#8a3a3c",
      high: "#fff2a8",
      strokes: [spot(round(0, 2, 4), PLUM)],
    },
  },
]

const kind = foeGlasses.dandelord
const HIDDEN = { wide: -1, tall: -1 }
/** With each row that he sows two more tufts are gone, those at the sides first. */
const TUFTS_LEFT = [7, 5, 3, 0]
const LOST_FIRST = [0, 6, 1, 5, 2, 4, 3]
const SOWS_EVERY = 7

type Pose = FoeGlass["poses"][string]["pose"]
/** What he does while he has hair, and stands on nothing. */
const stands: Pose = kind.poses.idle.pose
/** He takes his time for none of what his kind does to fold its hair and hold its breath. */
const plainly: FoeGlass = {
  ...kind,
  poses: {
    idle: kind.poses.idle,
    windup: { pose: stands },
    strike: { pose: stands },
    rest: { pose: stands },
  },
}

/** Both hands at his crown, where there is nothing else any more. */
const bald: Pose = {
  lastHair: {},
  head: { x: 4, y: 24, turn: 0.1 },
  hair: { x: 4, y: 24 },
  crown: { y: 22, turn: 0.35, x: 6 },
  nearArm: { turn: 3.83 },
  nearHand: { turn: 1 },
  farArm: { turn: 0.5 },
  browNear: { y: -7, turn: -0.5 },
  browFar: { y: -7, turn: 0.5 },
  moustacheNear: { turn: -0.6 },
  moustacheFar: { turn: 0.6 },
  mouth: { wide: 0, tall: -0.1 },
  nearLeg: { turn: 0.3, tall: -0.2 },
  farLeg: { turn: -0.4, tall: -0.2 },
}

/** His hair has gone gold with age, and stands up all the higher for it. */
export const dandelord = dress("dandelord", {
  from: plainly,
  crown: "crown",
  colors: {
    "#dfe8ff": SILK,
    "#98a4f0": "#e8a86a",
    "#fffdec": "#ffffff",
    "#7070d8": "#d87a4a",
    "#5a58c0": "#b05a5a",
    "#5ab83e": PLUM,
    "#e8ff8a": "#e8b8ff",
    "#0e4a52": "#2a1070",
    "#b05ad8": "#2ab8a0",
    "#4a1a8a": "#0e4a6a",
    "#f0b8ff": "#c0ffe0",
  },
  parts: {
    crown: {
      on: "head",
      at: [2, -50],
      late: 0.14,
      hops: 0.4,
      glass: coronet(50, 23, 4, "#7ae0ff"),
    },
    order: { on: "chest", at: [-6, 12], late: 0.2, glass: order },
    basket: { on: "farHand", at: [30, 16], late: 0.3, glass: basket },
  },
  poses: {
    // He digs about in his basket, and then his hand goes up with a good handful.
    windup: {
      pose: {
        head: { x: 9, y: 9, turn: 0.26 },
        hair: { x: 9, y: 9 },
        nearArm: { turn: 0.55 },
        nearHand: { turn: 0.35 },
        farArm: { turn: 0.25 },
        farHand: { turn: -0.35 },
        browNear: { y: -5 },
        browFar: { y: -5 },
      },
      steps: 9,
      ease: easeOut,
      next: [
        {
          after: 19,
          steps: 14,
          ease: overshoot,
          pose: {
            ...stands,
            head: { x: -10, y: -7, turn: -0.26 },
            hair: { x: -10, y: -7 },
            nearArm: { turn: -2.1 },
            nearHand: { turn: -0.5 },
            farArm: { turn: 0.7 },
            farHand: { turn: -0.8 },
            nearLeg: { turn: 0.7 },
            farLeg: { turn: 0.2 },
            browNear: { y: 2, turn: 0.35 },
            browFar: { y: 2, turn: -0.35 },
            moustacheNear: { turn: 0.3 },
            moustacheFar: { turn: -0.3 },
          },
        },
      ],
    },
    strike: {
      pose: {
        head: { x: 9, y: 3, turn: 0.16 },
        hair: { x: 9, y: 3 },
        nearArm: { turn: -0.55 },
        nearHand: { turn: 0.1 },
        farArm: { turn: 0.5 },
        farHand: { turn: -0.6 },
        nearLeg: { turn: -0.4 },
        farLeg: { turn: -0.6 },
        browNear: { y: 2, turn: 0.3 },
        browFar: { y: 2, turn: -0.3 },
      },
      steps: 5,
      ease: easeOut,
    },
    rest: { pose: {}, steps: 14 },
    ...Object.fromEntries(
      ["rest bald", "rest dazed"].map((name) => [
        name,
        { pose: bald, steps: 9, ease: overshoot },
      ]),
    ),
  },
  stirs(scene) {
    const { foe } = scene
    const { reign, dazedSteps, mood, moodSteps } = foe
    const calm = { ...foe, mood: "idle", attack: "" } as const
    const plain = kind.stirs?.({ ...scene, foe: calm }) ?? {}
    // It is all back before he takes off again.
    const back = dazedSteps > 0 ? Math.max(0, 1 - dazedSteps / 16) : null
    const left = TUFTS_LEFT[reign?.beat ?? 0]
    const sizeOf = (order: number) =>
      back ?? (order >= LOST_FIRST.length - left ? 1 : 0)
    const tufts = Object.fromEntries(
      LOST_FIRST.map((i, order) => {
        const name = `tuft${i}`
        const size = sizeOf(order)
        const { turn, wide = 0, tall = 0 } = plain[name] ?? {}
        return [
          name,
          { turn, wide: (1 + wide) * size - 1, tall: (1 + tall) * size - 1 },
        ]
      }),
    )
    // His hand goes out with each pip, and back for the next.
    const throws =
      mood === "strike"
        ? Math.cos(((moodSteps - 1) / SOWS_EVERY) * Math.PI * 2)
        : 0
    return {
      ...plain,
      ...tufts,
      ...((back ?? left) === 0 && { down: HIDDEN }),
      nearArm: { turn: (plain.nearArm?.turn ?? 0) + throws * 0.5 },
      nearHand: { turn: (plain.nearHand?.turn ?? 0) + throws * 0.35 },
      // He needs his other hand for the basket.
      farArm: { turn: 0 },
      farHand: { turn: 0 },
    }
  },
  fits: 0.94,
  glow: { color: "#c8904a", floor: "#ffe0a0" },
  splinters: [SILK, PLUM, GOLD, "#ffffff", WICKER],
})
