import type { Foe } from "@/src/sim/foes/foe"
import { lip } from "../furniture/lip"
import { mirrored } from "../tallboyar/mirrored"
import { easeOut, overshoot } from "../pose"
import {
  brow,
  eyeball,
  face,
  hat,
  jaw,
  lid,
  moustache,
  nose,
  pupil,
} from "../tallboyar/head"
import type { FoeGlass } from "./figure"

/*
 * Only the head of the Tallboyar, for where he is told of: a page, a deed, a bell. In
 * his hall he is far too large for this, and is drawn in `furniture/tallboy.ts`.
 */

const EYE = { x: 150, y: -125 }
const side = (way: 1 | -1) => {
  const at = [way * EYE.x, EYE.y] as const
  return { at, on: "face" }
}
/** So far up each lid hangs, and how far it comes down. */
const LID_UP = -62

/** What his lids and brows do together. */
const gaze = (down: number, turn: number) => ({
  leftLid: { y: down, turn },
  rightLid: { y: down, turn: -turn },
  leftBrow: { y: down * 0.5, turn: turn * 1.4 },
  rightBrow: { y: down * 0.5, turn: -turn * 1.4 },
})

export const tallboyar: FoeGlass = {
  scale: 0.42,
  gives: 0.5,
  splinters: ["#d29554", "#8a5ab0", "#ffc83e", "#24967c", "#f4e8d0"],
  parts: {
    face: { glass: face },
    leftEye: { glass: eyeball, ...side(-1) },
    rightEye: { glass: eyeball, ...side(1) },
    leftPupil: { glass: pupil, ...side(-1) },
    rightPupil: { glass: pupil, ...side(1) },
    leftLid: { glass: lid, on: "face", at: [-EYE.x, EYE.y + LID_UP] },
    rightLid: { glass: lid, on: "face", at: [EYE.x, EYE.y + LID_UP] },
    hat: { glass: hat, on: "face", late: 0.06 },
    leftBrow: { glass: mirrored(brow), on: "face", at: [-EYE.x, EYE.y - 52] },
    rightBrow: { glass: brow, on: "face", at: [EYE.x, EYE.y - 52] },
    jaw: { glass: [...jaw, lip(-92, 92, 0)], on: "face", at: [0, -81] },
    leftMoustache: {
      glass: mirrored(moustache),
      on: "face",
      at: [-10, -100],
      late: 0.2,
    },
    rightMoustache: {
      glass: moustache,
      on: "face",
      at: [10, -100],
      late: 0.2,
    },
    nose: { glass: nose, on: "face", at: [0, -131] },
  },
  poses: {
    idle: { pose: gaze(14, 0) },
    windup: {
      steps: 14,
      pose: { ...gaze(26, 0.24), jaw: { y: 24 }, all: { y: 6, tall: -0.03 } },
      ease: easeOut,
    },
    strike: {
      steps: 5,
      pose: { ...gaze(8, 0.34), jaw: { y: -10 }, all: { tall: 0.05 } },
      ease: overshoot,
    },
    rest: { steps: 16, pose: { ...gaze(40, -0.16), jaw: { y: 16 } } },
  },
  stirs: ({ foe, time }: Readonly<{ foe: Foe; time: number }>) => ({
    leftPupil: { x: Math.sin(time * 0.021) * 9, y: 3 },
    rightPupil: { x: Math.sin(time * 0.021) * 9, y: 3 },
    nose: { turn: foe.mood === "rest" ? Math.sin(time * 0.2) * 0.1 : 0 },
  }),
}
