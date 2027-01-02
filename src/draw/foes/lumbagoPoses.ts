import { WINDUP } from "@/src/sim/foes/lumbago"
import { easeIn, easeOut, overshoot, swingOver } from "../pose"
import type { FoeGlass } from "./figure"

/*
 * How a Lumbago holds itself. Here each bone says which way it points in the room: 0 is
 * straight up, and for arms straight down. What each part has to turn for that, `held`
 * finds out.
 */

type Pose = FoeGlass["poses"][string]["pose"]
type Places = Record<string, Pose[string]>

export const BONES = ["v1", "v2", "v3", "v4", "v5"] as const

type Hold = Readonly<{
  pole: number
  hip: number
  /** From the small of its back up to its neck. */
  bones: readonly [number, number, number, number, number]
  head: number
  /** Upper arm, lower arm, and what the hand holds. */
  near: readonly [number, number, number]
  far: readonly [number, number, number]
  /** How far its bones are pulled apart. */
  apart?: number
  /** How far its pole is pushed into itself. */
  sunk?: number
  /** How far its hand has slid down its stick. */
  slid?: number
  more?: Places
}>

const held = ({
  pole,
  hip,
  bones,
  head,
  near,
  far,
  apart = 0,
  sunk = 0,
  slid = 0,
  more = {},
}: Hold): Pose => {
  const spine = Object.fromEntries(
    BONES.map((name, i) => [
      name,
      { turn: bones[i] - (i > 0 ? bones[i - 1] : hip), y: -apart },
    ]),
  )
  const arm = ([upper, lower, hand]: Hold["near"]) => [
    { turn: upper - bones[3] },
    { turn: lower - upper },
    { turn: hand - lower },
  ]
  const [nearUpper, nearLower, hand] = arm(near)
  const cane = {
    ...hand,
    x: -slid * Math.sin(near[1]),
    y: -slid * Math.cos(near[1]),
  }
  const [farUpper, farLower, farHand] = arm(far)
  const all: Places = {
    pole: { turn: pole },
    mast: { y: sunk },
    hip: { turn: hip - pole },
    ...spine,
    neck: { turn: head - bones[4] },
    nearUpper,
    nearLower,
    cane,
    farUpper,
    farLower,
    farHand,
    smear: HIDDEN,
  }
  for (const [name, place] of Object.entries(more)) {
    all[name] = { ...all[name], ...place }
  }
  return all
}

const HIDDEN = { tall: -0.999, wide: -0.999 } as const

/** Bent like a question mark, with a hand in the small of its back. */
const BENT: Hold = {
  pole: -0.16,
  hip: -0.12,
  bones: [0.12, 0.42, 0.8, 1.12, 1.3],
  head: 0.12,
  near: [-0.5, -1.0, -0.05],
  far: [1.25, -0.9, 0.2],
  slid: 1,
}

/** Its face is in its own lap. */
const COILED: Hold = {
  pole: -0.4,
  hip: 0,
  bones: [0.62, 1.2, 1.62, 1.95, 2.15],
  head: 0.34,
  near: [-0.9, -0.5, 0.05],
  far: [1.5, -0.6, 0.2],
  sunk: 26,
  slid: 78,
  more: { shade: { y: 5 }, browNear: { y: 7 }, browFar: { y: 7 } },
}

/** So many of its bones are straight, and the others still hang over. */
const RISING: readonly Hold[] = [
  {
    ...COILED,
    pole: -0.06,
    hip: -0.06,
    bones: [-0.08, 0.72, 1.2, 1.6, 1.85],
    head: 0.3,
    near: [-0.7, -0.35, -0.05],
    sunk: 0,
    slid: 28,
  },
  {
    ...COILED,
    pole: 0.02,
    hip: -0.04,
    bones: [-0.05, -0.08, 0.66, 1.2, 1.5],
    head: 0.24,
    near: [-0.6, -0.4, -0.05],
    far: [1.3, -0.7, 0.2],
    sunk: 0,
    slid: 6,
  },
  {
    ...COILED,
    pole: 0.03,
    hip: -0.02,
    bones: [-0.02, -0.05, -0.1, 0.62, 1.05],
    head: 0.16,
    near: [-0.5, -0.7, -0.1],
    far: [1.1, -0.3, 0.2],
    sunk: 0,
    slid: -10,
  },
  {
    ...COILED,
    pole: 0.02,
    hip: 0,
    bones: [0, -0.02, -0.05, -0.12, 0.5],
    head: 0.06,
    near: [-0.7, -1.2, -0.3],
    far: [0.9, 0.5, 0.4],
    sunk: 0,
    slid: 0,
    apart: 2,
  },
  {
    ...COILED,
    pole: 0,
    hip: 0,
    bones: [0, 0, -0.03, -0.06, -0.12],
    head: -0.1,
    near: [-1.0, -1.7, -0.2],
    far: [1.1, 1.6, 1.6],
    sunk: 0,
    slid: 0,
    apart: 3,
  },
]

/** As tall as it was in its youth, with its arms as far out as they go. */
const STRETCHED: Hold = {
  pole: 0,
  hip: 0,
  bones: [0, 0, 0, 0, 0],
  head: -0.05,
  near: [-1.3, -1.68, 0.05],
  far: [1.3, 1.72, 2.1],
  apart: 6,
  more: {
    browNear: { y: -7, turn: -0.15 },
    browFar: { y: -7, turn: 0.15 },
    bulb: { wide: 0.05, tall: 0.05 },
  },
}

/** A bone has just slipped, and it dares not move: its arms stay where the stretch left them. */
const SLIPPED: Hold = {
  ...STRETCHED,
  bones: [0.06, -0.16, 0.14, 0, 0],
  head: 0.06,
  near: [-1.46, -1.84, -0.11],
  far: [1.46, 1.88, 2.26],
  apart: 6,
  more: {
    browNear: { y: -15, turn: -0.4 },
    browFar: { y: -15, turn: 0.4 },
    v2: { x: -13 },
    shade: { y: -9 },
  },
}

/** A blow: its back goes the wrong way, its stick is up in the air, and its hat flies. */
const STRUCK: Hold = {
  pole: 0.1,
  hip: -0.14,
  bones: [-0.3, -0.05, -0.42, 0.34, 0.62],
  head: -0.3,
  near: [-1.5, -2.2, -1.1],
  far: [0.9, 1.7, 1.6],
  apart: 4,
  more: {
    shade: { y: -24, turn: 0.3 },
    browNear: { y: -9, turn: -0.35 },
    browFar: { y: -9, turn: 0.35 },
  },
}

/** All of its bones lie criss-cross, and its shade puts the light out. */
const FOLDED: Hold = {
  pole: -0.1,
  hip: 0.3,
  bones: [-1.2, 1.15, -1.25, 1.1, 0.4],
  head: 0.05,
  near: [-1.5, -0.9, 0.06],
  far: [1.5, 0.9, 1.2],
  sunk: 48,
  slid: 50,
  more: {
    neck: { x: 14 },
    shade: { y: 34, wide: 0.12, tall: -0.18 },
    nearFoot: { x: 18 },
    farFoot: { x: -18 },
  },
}

export const poses: FoeGlass["poses"] = {
  idle: { pose: held(BENT), steps: 30, ease: easeOut },
  "idle hurt": { pose: held(STRUCK), steps: 4, ease: overshoot },
  windup: {
    // It has heard somebody: its head comes up, before anything else.
    pose: held({
      ...BENT,
      bones: [0.05, 0.3, 0.62, 0.85, 0.9],
      head: -0.12,
      more: {
        browNear: { y: -11, turn: -0.2 },
        browFar: { y: -11, turn: 0.2 },
        shade: { y: -12 },
      },
    }),
    steps: 5,
    next: [
      {
        after: WINDUP.gathers,
        steps: 15,
        ease: easeOut,
        pose: held(COILED),
      },
      ...RISING.map((hold, i) => ({
        after: WINDUP.bones[i],
        steps: Math.round(10 - i),
        ease: overshoot,
        pose: held(hold),
      })),
      {
        after: WINDUP.stretches,
        steps: 20,
        ease: easeOut,
        pose: held(STRETCHED),
      },
      {
        after: WINDUP.slips,
        steps: 4,
        ease: overshoot,
        pose: held(SLIPPED),
      },
    ],
  },
  strike: {
    // Down it goes, and the light goes out under its own shade.
    pose: held({
      ...FOLDED,
      more: { ...FOLDED.more, smear: { tall: 0, wide: 0 } },
    }),
    steps: 4,
    ease: easeIn,
    next: [
      {
        after: 5,
        steps: 3,
        ease: easeOut,
        pose: held({
          ...FOLDED,
          sunk: 50,
          more: {
            ...FOLDED.more,
            all: { tall: -0.14, wide: 0.1 },
            shade: { y: 42, wide: 0.2, tall: -0.26 },
          },
        }),
      },
      {
        after: 9,
        steps: 12,
        ease: overshoot,
        pose: held(FOLDED),
      },
    ],
  },
  rest: {
    pose: held({
      ...FOLDED,
      far: [1.3, -0.5, 0.2],
      more: { ...FOLDED.more, shade: { y: 12, turn: 0.16 } },
    }),
    steps: 20,
    next: [
      {
        // It finds its stick, and pulls itself up by that.
        after: 84,
        steps: 26,
        ease: swingOver,
        pose: held({
          ...COILED,
          sunk: 34,
          slid: 84,
          far: [1.4, -0.8, 0.2],
          more: { shade: { y: 2 } },
        }),
      },
    ],
  },
  asleep: {
    pose: held({
      ...COILED,
      head: 0.5,
      more: { shade: { y: 10 } },
    }),
    steps: 30,
  },
}
