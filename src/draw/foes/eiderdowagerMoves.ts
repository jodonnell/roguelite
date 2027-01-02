import {
  ATTACKS,
  HONK_STEPS,
  LAST_SIGN,
} from "@/src/sim/foes/eiderdowagerAttacks"
import { creep, type Ease, easeOut, overshoot } from "../pose"
import { act } from "./eiderdowagerActs"
import { BURSTS, LIES } from "./eiderdowagerLife"
import type { FoeGlass } from "./figure"

/*
 * What the Eiderdowager does in each of her attacks. All of them have the same beats: she
 * takes notice, gathers herself against the way of the blow, holds her breath, bristles just
 * before it, and lets go. And then one sees what it has cost her.
 */

type Poses = FoeGlass["poses"]

/** It gets going slowly, and comes to rest slowly. */
const sway: Ease = (part) => part * part * (3 - 2 * part)

/** When she bristles. */
const signOf = (attack: string) => ATTACKS[attack].windupSteps - LAST_SIGN

/** Her neck as she carries it when nothing is the matter: as a question mark. */
const SWAN = [0.5, 0.1, -0.3, 0.05] as const

/** Flat on the floor, with nothing left in her but her head. */
const flat = (more: Partial<Parameters<typeof act>[0]> = {}) =>
  act({
    trunk: { x: -58, y: 98 },
    from: [84, 30],
    neck: [1.2, 1.75, 1.8, 1.5],
    face: 0.06,
    near: [-0.02, 0.16],
    far: [3.1, 0.16],
    legs: [1.5, -1.5, -38],
    tail: { x: -50, y: 14, turn: -0.5 },
    brows: 0.3,
    ...more,
  })

/** Held wide over somebody, with her face over the edge: this is where she comes down. */
const ROOF = {
  from: [88, 22],
  corners: 84,
  neck: [1.35, 2, 2.3, 2.2],
  face: 0.85,
  legs: [0.5, -0.4, 40],
  tail: { x: -60, y: -6, turn: 0.1 },
} as const

/** Down she comes, with all her corners after her. */
const FALLING = act({
  ...ROOF,
  trunk: { x: -62, y: 62 },
  quilt: { wide: -0.16, tall: 0.1 },
  from: [76, 18],
  neck: [1.2, 1.5, 1.7, 1.6],
  face: 0.3,
  gape: 0.5,
  near: [0.85, 0.3, 0.1],
  far: [2.3, 0.3, 0.2],
  legs: [1.9, -1.9, 30],
  brows: -0.6,
})

/** So full she is by one gulp more, and so high that takes her. */
const gulped = (by: number, y: number) =>
  act({
    trunk: { y },
    quilt: { wide: by, tall: by * 0.94 },
    from: [-60 - by * 70, -50],
    neck: [0.05, 0, 0, 0],
    reach: -8 - by * 40,
    face: -0.1 - by * 0.5,
    near: [0.3 + by * 0.6, 0.4 + by, -0.22],
    far: [2.85 - by * 0.6, 0.4 + by, -0.15],
    legs: [0.35 + by, -0.35 - by, -24 - by * 30],
    tail: { y: 24 + by * 10 },
    brows: 1.2 + by * 1.6,
  })

const notices = (more: Partial<Parameters<typeof act>[0]> = {}) =>
  act({
    trunk: { y: -12 },
    quilt: { wide: -0.05, tall: 0.07 },
    neck: [0.12, 0, -0.06, 0],
    face: -0.12,
    gape: 0.12,
    near: [0.3, 0.2],
    far: [0.45, 0.2],
    legs: [0.1, -0.2, 0],
    brows: 1.1,
    ...more,
  })

/** So high a honk goes, or so low, and her whole neck shows which. */
const AIMS = {
  high: {
    neck: [-0.75, -0.55, 0.5, 1.2],
    face: -0.06,
    trunk: { turn: -0.42, y: -4 },
  },
  low: {
    neck: [0.6, 2.1, 2.4, 1.5],
    face: 0.1,
    trunk: { turn: 0.34, x: -40, y: 10 },
  },
} as const
const FIRES = {
  high: {
    neck: [0.5, 0.7, 0.95, 1.2],
    face: -0.04,
    trunk: { turn: 0.06, x: -40 },
  },
  low: {
    neck: [1.2, 1.7, 1.75, 1.4],
    face: -0.02,
    trunk: { turn: 0.26, x: -56, y: 22 },
  },
} as const
type Aim = keyof typeof AIMS

/** Her head goes back until her beak is at the ceiling, and she fills her chest. */
const inhales = act({
  trunk: { turn: -0.3, y: -6 },
  quilt: { wide: 0.12, tall: 0.36 },
  neck: [-0.15, -0.25, -0.4, -0.55],
  reach: 9,
  face: -1.2,
  gape: 0.35,
  near: [-0.45, 0.34, 0.15],
  far: [3.5, 0.34, 0.15],
  legs: [0.05, -0.25],
  brows: 0.5,
})
const aims = (aim: Aim, gape = 0) =>
  act({
    quilt: { wide: 0.2, tall: 0.3 },
    near: [-0.5, 0.44, 0.25],
    far: [3.6, 0.44, 0.25],
    legs: [0.1, -0.3],
    gape,
    brows: -0.8,
    ...AIMS[aim],
  })
const fires = (aim: Aim) =>
  act({
    quilt: { wide: -0.04, tall: -0.1 },
    near: [0.75, 0.3],
    far: [1, 0.3],
    legs: [0.3, -0.4],
    gape: 1.15,
    brows: -1,
    ...FIRES[aim],
  })
const honkPoses = (first: Aim, second: Aim) => ({
  [`windup ${first}First`]: {
    pose: notices(),
    steps: 6,
    next: [
      { after: 9, pose: inhales, steps: 22, ease: sway },
      // So high it goes: that is seen before it is heard.
      {
        after: signOf("honk"),
        pose: aims(first, 0.4),
        steps: 8,
        ease: overshoot,
      },
    ],
  },
  [`strike ${first}First`]: {
    pose: fires(first),
    steps: 4,
    next: [
      { after: 24, pose: inhales, steps: 12, ease: sway },
      {
        after: HONK_STEPS - LAST_SIGN,
        pose: aims(second, 0.4),
        steps: 8,
        ease: overshoot,
      },
      { after: HONK_STEPS, pose: fires(second), steps: 4 },
    ],
  },
})

/** Her beak is in a board, and all the rest of her wants it back. */
const STUCK = {
  trunk: { turn: 0.42, x: -40, y: -6 },
  neck: [1.75, 2.15, 2.1, 1.8],
  face: 0.9,
  near: [0.5, 0.3],
  far: [0.8, 0.3],
  legs: [-0.5, -0.9, -22],
  tail: { turn: 0.5 },
  brows: 0.9,
} as const

export const poses: Poses = {
  idle: {
    pose: act({ neck: SWAN, near: [0.06, 0.12], far: [0.16, 0.12] }),
    steps: 18,
    ease: sway,
  },

  // She rears up on the air like a swan that means it, and has both wings over her head.
  "windup swoop": {
    pose: notices(),
    steps: 6,
    next: [
      {
        after: 9,
        pose: act({
          trunk: { turn: -0.72, y: -20 },
          quilt: { wide: -0.05, tall: 0.08 },
          neck: [-0.7, -0.25, 0.45, 0.8],
          face: 0.3,
          near: [0.95, 0.3, 0.2],
          far: [2.3, 0.3, 0.3],
          legs: [-0.5, -0.8],
          tail: { turn: -0.5 },
          brows: -0.5,
        }),
        steps: 26,
        ease: sway,
      },
      {
        after: 36,
        pose: act({
          trunk: { turn: -0.95, y: -30 },
          quilt: { wide: -0.07, tall: 0.1 },
          neck: [-1, -0.5, 0.5, 1],
          face: 0.42,
          near: [1.12, 0.36, 0.42],
          far: [2.42, 0.36, 0.55],
          legs: [-0.8, -1.1],
          tail: { turn: -0.6 },
          brows: -0.9,
        }),
        steps: 24,
        ease: easeOut,
      },
      {
        after: signOf("swoop"),
        pose: act({
          trunk: { turn: -1.12, y: -22 },
          quilt: { wide: -0.1, tall: 0.14 },
          neck: [-1.3, -0.9, 0.5, 1.2],
          face: 0.46,
          near: [0.98, 0.52, 0.55],
          far: [2.56, 0.52, 0.7],
          legs: [-1, -1.3],
          tail: { turn: -0.8 },
          brows: -1.2,
        }),
        steps: 9,
      },
    ],
  },
  "strike swoop": {
    pose: act({
      trunk: { turn: 0.5, x: -84, y: 20 },
      quilt: { wide: 0.1, tall: -0.24 },
      neck: [1.3, 1.75, 1.8, 1.7],
      face: 0.35,
      near: [0.5, 0.06],
      far: [0.62, 0.06],
      legs: [1.5, 1.7, 14],
      tail: { turn: 0.2 },
      brows: -1.2,
    }),
    steps: 5,
    next: [
      {
        after: 14,
        pose: act({
          trunk: { turn: 0.06, x: -84, y: 46 },
          quilt: { wide: 0.12, tall: -0.34 },
          neck: [1.3, 1.6, 1.62, 1.55],
          face: 0.04,
          near: [0.12, 0.08],
          far: [0.3, 0.08],
          legs: [1.5, 1.6, 6],
          brows: -1.2,
        }),
        steps: 16,
        ease: sway,
      },
    ],
  },
  // Her behind comes after her, and then she sits there and sees two of everybody.
  "rest swoop": {
    pose: act({
      trunk: { turn: 0.44, x: -84, y: 6 },
      quilt: { wide: -0.14, tall: 0.1 },
      neck: [1.5, 2.1, 1.9, 1.2],
      face: 0.25,
      near: [0.9, 0.4],
      far: [1.2, 0.4],
      legs: [1.2, 1.5, 6],
      tail: { turn: 0.5 },
      brows: 1,
    }),
    steps: 7,
    next: [
      {
        after: 9,
        pose: act({
          trunk: { turn: -0.2, y: 40 },
          quilt: { wide: 0.08, tall: -0.1 },
          neck: [0.3, 0.5, 0.95, 0.7],
          face: 0.25,
          gape: 0.25,
          near: [-0.35, 0.4],
          far: [-0.3, 0.4],
          legs: [-1.3, -1.45, -8],
          brows: 0.6,
        }),
        steps: 15,
        ease: overshoot,
      },
      {
        after: 44,
        pose: act({
          trunk: { y: 8 },
          neck: [0.3, 0, -0.1, 0],
          near: [0.3, 0.2],
          far: [0.4, 0.2],
          brows: 0.3,
        }),
        steps: 16,
        ease: sway,
      },
    ],
  },

  // Her elastic is tight: she claws at the air, and gets no farther.
  "windup recoil": {
    pose: notices(),
    steps: 6,
    next: [
      {
        after: 7,
        pose: act({
          trunk: { turn: 0.3, y: 10 },
          quilt: { wide: 0.2, tall: -0.14 },
          neck: [0.95, 1.2, 1.3, 1.3],
          face: 0.05,
          gape: 0.5,
          near: [1.9, 0.5],
          far: [2.7, 0.5],
          legs: [0.9, 1.2, 0],
          tail: { x: -50, wide: 0.5, turn: -0.2 },
          brows: 1,
        }),
        steps: 26,
        ease: creep,
      },
      {
        after: signOf("recoil"),
        pose: act({
          trunk: { turn: 0.36, y: 14 },
          quilt: { wide: 0.28, tall: -0.18 },
          neck: [0.7, 0.8, 0.6, 0.3],
          face: -0.1,
          gape: 0.2,
          near: [2.4, 0.6],
          far: [2.9, 0.6],
          legs: [1, 1.3, 0],
          tail: { x: -70, wide: 0.7, turn: -0.2 },
          brows: 1.4,
        }),
        steps: 9,
      },
    ],
  },
  // Off she goes, behind first, and all the rest comes after.
  "strike recoil": {
    pose: act({
      trunk: { turn: -0.04, x: -56, y: 46 },
      quilt: { wide: 0.1, tall: -0.32 },
      neck: [1.45, 1.6, 1.55, 1.5],
      face: -0.1,
      gape: 0.9,
      near: [2.9, 0.12],
      far: [3.1, 0.12],
      legs: [-1.5, -1.6, 4],
      tail: { x: -20, wide: 0.3 },
      brows: 1.3,
    }),
    steps: 4,
  },
  "rest recoil": {
    pose: act({
      trunk: { turn: -0.5, y: 24 },
      quilt: { wide: -0.14, tall: 0.06 },
      neck: [0.4, 0.9, 1.5, 1.4],
      face: 0.5,
      near: [0.6, 0.4],
      far: [0.5, 0.4],
      legs: [-1.5, -1.7, -4],
      brows: 1,
    }),
    steps: 8,
    ease: overshoot,
  },
  "rest unstrung": { pose: flat(), steps: 6, ease: overshoot },

  // She shakes herself out to her full height, snaps wide open, and hangs there.
  "windup tuck": {
    pose: notices({ face: 0.5, neck: [0.4, 0.5, 0.7, 0.8] }),
    steps: 6,
    next: [
      {
        after: 9,
        pose: act({
          trunk: { y: -26 },
          quilt: { wide: -0.34, tall: 0.5 },
          neck: [-0.1, -0.1, 0.3, 0.6],
          face: 0.5,
          near: [1.5, 0.1],
          far: [1.75, 0.1],
          legs: [0.05, -0.05, 0],
          tail: { turn: -0.9 },
          brows: 0.4,
        }),
        steps: 16,
        ease: sway,
      },
      {
        after: 27,
        pose: act({
          ...ROOF,
          trunk: { x: -62 },
          quilt: { wide: -0.12 },
          near: [0.16, 0.2, 0.1],
          far: [2.96, 0.2, 0.15],
          brows: -0.5,
        }),
        steps: 9,
        ease: overshoot,
      },
      {
        after: signOf("tuck"),
        pose: act({
          ...ROOF,
          trunk: { x: -62, y: -16 },
          quilt: { wide: -0.06, tall: 0.14 },
          near: [-0.16, 0.34, 0.16],
          far: [3.26, 0.34, 0.2],
          legs: [0.9, -0.9, 46],
          brows: -1.2,
        }),
        steps: 9,
      },
    ],
  },
  "strike tuck": { pose: FALLING, steps: 4 },
  "rest tuck": {
    pose: flat({ quilt: { wide: 0.16, tall: -0.1 } }),
    steps: 4,
    next: [
      { after: 5, pose: flat(), steps: 14, ease: overshoot },
      {
        after: 54,
        pose: act({
          trunk: { y: 20 },
          quilt: { wide: -0.1, tall: 0 },
          neck: [0.5, 0.6, 0.8, 0.6],
          face: 0.2,
          near: [0.1, 0.2],
          far: [0.2, 0.2],
        }),
        steps: 18,
        ease: overshoot,
      },
    ],
  },
  // Thrown up like a rag, until she gets hold of her own corners.
  "windup flop": {
    pose: act({
      trunk: { turn: -0.5, y: 0 },
      quilt: { wide: -0.52, tall: 0.5 },
      neck: [1.9, 2.5, 2.7, 2.6],
      face: 1.4,
      gape: 0.4,
      near: [-1.1, 0.1],
      far: [-1.5, 0.1],
      legs: [0.5, -0.5, -20],
      tail: { x: 40, y: 30, turn: -1 },
      brows: 1.4,
    }),
    steps: 7,
    next: [
      {
        after: 20,
        pose: act({
          ...ROOF,
          trunk: { x: -62 },
          quilt: { wide: -0.12 },
          near: [0.16, 0.2, 0.1],
          far: [2.96, 0.2, 0.15],
          brows: -0.5,
        }),
        steps: 9,
        ease: overshoot,
      },
      {
        after: signOf("flop"),
        pose: act({
          ...ROOF,
          trunk: { x: -62, y: -16 },
          quilt: { wide: -0.06, tall: 0.14 },
          near: [-0.16, 0.34, 0.16],
          far: [3.26, 0.34, 0.2],
          legs: [0.9, -0.9, 46],
          brows: -1.2,
        }),
        steps: 9,
      },
    ],
  },
  "strike flop": { pose: FALLING, steps: 4 },
  "rest flop": {
    pose: flat({ quilt: { wide: 0.16, tall: -0.1 } }),
    steps: 4,
    next: [{ after: 5, pose: flat(), steps: 14, ease: overshoot }],
  },

  // She takes herself up by the hem, and there is something in it.
  "windup pillows": {
    pose: notices({ face: 0.6, neck: [0.5, 0.6, 0.8, 0.9] }),
    steps: 6,
    next: [
      {
        after: 9,
        pose: act({
          trunk: { y: -64 },
          quilt: { wide: 0.14, tall: 0.42 },
          from: [-44, -56],
          neck: [0.5, 1.1, 1.8, 2.2],
          face: 1.05,
          corners: 46,
          near: [-0.95, 0.16, -0.1],
          far: [-1.75, 0.16, 0.2],
          legs: [0.2, -0.2, 0],
          tail: { turn: -0.3 },
          brows: 0.3,
        }),
        steps: 20,
        ease: sway,
      },
      {
        after: signOf("pillows"),
        pose: act({
          trunk: { y: -78 },
          quilt: { wide: 0.4, tall: 0.5 },
          from: [-50, -52],
          neck: [0.1, 0.5, 1.3, 1.9],
          face: 1,
          corners: 60,
          near: [-0.5, 0.34, 0.1],
          far: [-2.3, 0.34, 0.35],
          legs: [0.5, -0.5, 0],
          tail: { turn: -0.6 },
          brows: -0.7,
        }),
        steps: 9,
      },
    ],
  },
  "strike pillows": {
    pose: act({
      trunk: { y: -50 },
      quilt: { tall: 0.34 },
      from: [-44, -56],
      neck: [0.5, 1.1, 1.7, 2],
      face: 0.95,
      gape: 0.1,
      corners: 50,
      near: [-0.75, 0.2, -0.05],
      far: [-2, 0.2, 0.25],
      legs: [0.4, -0.3, 0],
      brows: -0.5,
    }),
    steps: 5,
  },
  // With so little left in her she drifts down under her own wings.
  "rest pillows": {
    pose: act({
      trunk: { y: 10 },
      quilt: { wide: -0.16, tall: -0.3 },
      neck: [0.6, 1.1, 1.7, 2.1],
      face: 1,
      near: [1.05, 0.3],
      far: [2, 0.3],
      legs: [0.15, -0.15, -6],
      tail: { turn: -0.8 },
      brows: 0.8,
    }),
    steps: 16,
    ease: overshoot,
  },

  // Her neck goes back as far as it can, as with any goose one should run from.
  "windup peck": {
    pose: notices(),
    steps: 6,
    next: [
      {
        after: 9,
        pose: act({
          trunk: { turn: 0.1, y: 24 },
          quilt: { wide: 0.04, tall: -0.08 },
          neck: [-1, -0.95, -0.2, 0.3],
          reach: 6,
          face: 0.05,
          gape: 0.5,
          near: [0.5, 0.3, 0.1],
          far: [2.9, 0.3, 0.15],
          legs: [-0.25, -0.5],
          tail: { turn: 0.5 },
          brows: -0.7,
        }),
        steps: 22,
        ease: sway,
      },
      {
        after: 33,
        pose: act({
          trunk: { turn: 0.2, y: 32 },
          quilt: { wide: 0.08, tall: -0.12 },
          neck: [-1.3, -1.15, -0.3, 0.4],
          reach: 12,
          face: 0.1,
          gape: 0.8,
          near: [0.45, 0.34, 0.25],
          far: [3.05, 0.34, 0.35],
          legs: [-0.35, -0.7],
          tail: { turn: 0.7 },
          brows: -1,
        }),
        steps: 24,
        ease: easeOut,
      },
      {
        after: signOf("peck"),
        pose: act({
          trunk: { turn: 0.28, y: 38 },
          quilt: { wide: 0.1, tall: -0.18 },
          neck: [-1.55, -1.4, -0.35, 0.5],
          reach: 16,
          face: 0.2,
          near: [0.62, 0.48, 0.3],
          far: [3.15, 0.48, 0.45],
          legs: [-0.4, -0.9],
          tail: { turn: 0.9 },
          brows: -1.3,
        }),
        steps: 9,
      },
    ],
  },
  "strike peck": {
    pose: act({
      trunk: { turn: 0.3, x: -40, y: 16 },
      quilt: { wide: 0.06, tall: -0.1 },
      neck: [1.7, 2.35, 2.4, 1.9],
      face: 0.12,
      gape: 0.7,
      near: [0.6, 0.16],
      far: [0.8, 0.16],
      legs: [0, 0],
      tail: { turn: 0.3 },
      brows: -1.3,
    }),
    steps: 4,
  },
  "rest peck": {
    pose: act({ ...STUCK, trunk: { turn: 0.62, x: -40, y: -26 } }),
    steps: 4,
    next: [
      { after: 5, pose: act(STUCK), steps: 10, ease: overshoot },
      // Out it comes, and she sits down on what she has.
      {
        after: ATTACKS.peck.restSteps - 15,
        pose: act({
          trunk: { turn: -0.4, y: 26 },
          neck: [-0.4, -0.5, -0.2, 0.2],
          face: -0.3,
          gape: 0.4,
          near: [0.9, 0.4],
          far: [1.4, 0.4],
          legs: [-0.9, -1.2],
          brows: 1.2,
        }),
        steps: 6,
        ease: easeOut,
      },
    ],
  },

  ...honkPoses("high", "low"),
  ...honkPoses("low", "high"),
  "rest honk": {
    pose: act({
      trunk: { turn: 0.12, y: 20 },
      quilt: { wide: 0, tall: -0.2 },
      neck: [0.9, 1.4, 1.9, 1.8],
      face: 0.5,
      gape: 0.35,
      near: [-0.45, 0.3],
      far: [-0.35, 0.3],
      legs: [0.1, -0.2],
      brows: 0.7,
    }),
    steps: 16,
    ease: sway,
  },

  // She swells in gulps until she is nothing but a ball, and holds her breath.
  "windup leak": {
    pose: notices({ brows: 1.5 }),
    steps: 6,
    next: [
      {
        after: 9,
        pose: act({
          trunk: { y: -14 },
          quilt: { wide: 0.06, tall: 0.06 },
          from: [-60, -52],
          neck: [0.1, 0, 0, 0],
          reach: -8,
          face: -0.1,
          near: [0.25, 0.4, -0.22],
          far: [2.9, 0.4, -0.15],
          legs: [0.35, -0.35, -24],
          tail: { x: -2, y: 24 },
          brows: 1.2,
        }),
        steps: 28,
        ease: sway,
      },
      {
        after: 40,
        pose: act({
          trunk: { y: -30 },
          quilt: { wide: 0.24, tall: 0.24 },
          from: [-82, -50],
          neck: [0.05, 0, 0, 0],
          reach: -20,
          face: -0.2,
          near: [0.4, 0.6, -0.22],
          far: [2.75, 0.6, -0.15],
          legs: [0.6, -0.6, -36],
          tail: { x: 0, y: 30 },
          brows: 1.6,
        }),
        steps: 24,
        ease: creep,
      },
      {
        after: signOf("leak"),
        pose: act({
          trunk: { y: -36 },
          quilt: { wide: 0.46, tall: 0.42 },
          from: [-96, -46],
          neck: [0, 0, 0, 0],
          reach: -29,
          face: -0.35,
          near: [0.6, 0.8, -0.22],
          far: [2.55, 0.8, -0.15],
          legs: [0.9, -0.9, -40],
          tail: { x: 0, y: 30 },
          brows: 2,
        }),
        steps: 9,
      },
    ],
  },
  "strike leak": {
    pose: act({
      trunk: { x: -40, y: 34 },
      quilt: { wide: -0.3, tall: -0.28 },
      neck: [1.3, 1.5, 1.5, 1.4],
      face: 0,
      gape: 0.8,
      near: [0.15, 0.06],
      far: [0.3, 0.06],
      legs: [1.4, 1.6, 18],
      tail: { turn: 0.2 },
      brows: 1.5,
    }),
    steps: 4,
  },
  "rest leak": { pose: flat(), steps: 10, ease: easeOut },

  // After a row of attacks she has to sit down, and looks for her breath.
  "rest worn": {
    pose: act({
      trunk: { turn: -0.1, y: 10 },
      neck: [0.5, 0.7, 1, 1],
      face: 0.3,
      gape: 0.4,
      near: [0.5, 0.3],
      far: [0.7, 0.3],
      legs: [-0.3, -0.5],
      brows: 0.8,
    }),
    steps: 16,
    ease: sway,
    next: [
      {
        after: 27,
        pose: act({
          trunk: { turn: -0.26, x: -36, y: 42 },
          quilt: { wide: 0.06, tall: -0.1 },
          neck: [0.45, 0.8, 1.15, 0.9],
          face: 0.24,
          gape: 0.62,
          near: [-0.5, 0.36],
          far: [2.5, 0.3],
          legs: [-1.3, -1.45, -8],
          tail: { turn: 0.3 },
          brows: 0.9,
        }),
        steps: 12,
        ease: overshoot,
      },
      {
        after: ATTACKS.worn.restSteps - 20,
        pose: act({
          trunk: { y: 0 },
          neck: [0.1, 0, -0.1, 0],
          face: -0.1,
          near: [0.3, 0.2],
          far: [0.4, 0.2],
        }),
        steps: 18,
        ease: sway,
      },
    ],
  },
  // Three gulps, and there is more goose in her than any seam can hold. What comes down
  // after that is a quilt, and takes its time.
  "rest ends": {
    pose: act({
      trunk: { turn: -0.34, x: -20, y: -16 },
      neck: [-0.5, -0.4, -0.1, 0.1],
      face: -0.4,
      gape: 1,
      near: [0.9, 0.4],
      far: [1.5, 0.4],
      legs: [-0.5, -0.9],
      brows: 1.8,
    }),
    steps: 5,
    ease: overshoot,
    next: [
      { after: 8, pose: gulped(0.1, -14), steps: 7, ease: overshoot },
      { after: 17, pose: gulped(0.3, -40), steps: 7, ease: overshoot },
      { after: 26, pose: gulped(0.56, -84), steps: 7, ease: overshoot },
      {
        after: BURSTS,
        pose: flat({
          trunk: { x: -58, y: 20 },
          neck: [0.4, 0.9, 1.5, 1.7],
          near: [0.7, 0.3],
          far: [2.4, 0.3],
          legs: [0.5, -0.5, -10],
          brows: 1.4,
        }),
        steps: 4,
      },
      {
        after: BURSTS + 12,
        pose: flat({
          trunk: { x: -58, y: 50 },
          neck: [1, 1.9, 2.4, 2.4],
          face: 0.8,
          near: [0.3, 0.2],
          far: [2.8, 0.2],
          legs: [0.3, -0.3, -10],
        }),
        steps: 20,
        ease: sway,
      },
      { after: LIES, pose: flat({ face: 0.2, brows: 0 }), steps: 7 },
    ],
  },
  // Nothing but the cover is left, until she has gathered herself up.
  "rest beaten": { pose: flat(), steps: 7, ease: overshoot },
  // Under a sheet, where hardly any of her is to be seen.
  "rest tangled": {
    pose: act({
      neck: [1.2, 1.4, 1.2, 1],
      near: [-0.2, 0.1],
      far: [-0.2, 0.1],
      more: { all: { wide: -0.48, tall: -0.48 } },
    }),
    steps: 4,
  },
  // Knocked flat, with all her feet in the air.
  "rest batted": {
    pose: flat({ legs: [2.9, 3.4, 46], neck: [1.9, 1.5, 1.3, 1], face: -0.7 }),
    steps: 6,
    ease: overshoot,
  },
  // One pillow too many: she is as round as a ball, and can't get it down.
  "rest stuffed": {
    pose: act({
      trunk: { y: 2 },
      quilt: { wide: 0.04, tall: 0.02 },
      from: [-62, -56],
      neck: [0.1, 0, 0, 0],
      face: -0.35,
      gape: 0.5,
      near: [0.5, 0.6],
      far: [2.6, 0.6],
      legs: [0.5, -0.5, -18],
      tail: { x: 0, y: 24 },
      brows: 1.5,
    }),
    steps: 5,
    ease: overshoot,
  },
  windup: { pose: notices() },
  strike: { pose: act({ neck: SWAN }) },
  rest: { pose: flat(), steps: 16 },
}
