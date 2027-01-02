import type { Foe } from "@/src/sim/foes/foe"
import { insomniarchShotGlass } from "../shots/insomniarch"
import { handOf, hasClock, maskOf } from "./insomniarchActs"
import { bodyOf, SIZE } from "./insomniarchBody"
import {
  BEARD,
  beard,
  BRASS,
  brow,
  CAP,
  cap,
  chest,
  crown,
  DENTED,
  farCape,
  FIST,
  foot,
  fore,
  GOWN,
  head,
  MASKS,
  mouth,
  moustache,
  nearCape,
  OPEN_HAND,
  POINTING,
  shin,
  skirt,
  tail,
  upper,
  WHOLE,
} from "./insomniarchGlass"
import type { FoeGlass } from "./figure"
import { LORDLY } from "./flinch"

const DOWN = Math.PI / 2
const NO = { wide: -1, tall: -1 }
const [, , clock] = insomniarchShotGlass
const HANDS = { idle: FIST, fist: FIST, open: OPEN_HAND, points: POINTING }

/**
 * Cloth and hair that flies. It says that it is light, as only that may hang down to the
 * floor without lifting him off it. Of his mantle, what is wide open can be hit: the rules
 * know of it.
 */
const LOOSE = { isLost: true, light: "#a796ff" }

/** Those on the pole are drawn with it, as they lie over it. */
const freeHand = (foe: Foe, side: "near" | "far") =>
  bodyOf(foe).held()?.[side] ? undefined : handOf(foe, side)

/** He stands there for each mood, as all that he does is in `insomniarchActs.ts`. */
const still = { pose: {} }

/**
 * The first king of the castle, who hasn't slept for three hundred years. His pole with the
 * snuffer and the crook is in `src/draw/snuffer.ts`, and lies over him.
 */
export const insomniarch: FoeGlass = {
  scale: SIZE,
  scatters: 2,
  gives: 0.35,
  glow: { color: "#cfdcff", floor: "#a9b8ff" },
  parts: {
    nearCape: {
      ...LOOSE,
      bends: [DOWN + 0.07, DOWN + 0.04, DOWN, DOWN - 0.03, DOWN - 0.05],
      late: 0.02,
      glass: nearCape,
    },
    farCape: {
      ...LOOSE,
      bends: [DOWN - 0.07, DOWN - 0.04, DOWN, DOWN + 0.03, DOWN + 0.05],
      late: 0.02,
      glass: farCape,
    },
    farFoot: { isLost: true, glass: foot },
    farShin: { isLost: true, glass: shin },
    nearFoot: { isLost: true, glass: foot },
    nearShin: { isLost: true, glass: shin },
    farUpper: { isLost: true, glass: upper },
    farHand: {
      isLost: true,
      looks: HANDS,
      wears: (foe) => freeHand(foe, "far"),
    },
    farFore: { isLost: true, glass: fore },
    hips: { isLost: true, at: [0, -92] },
    skirt: { isLost: true, on: "hips", late: 0.1, glass: skirt },
    torso: { isLost: true, on: "hips", at: [0, -94], glass: chest },
    head: { isLost: true, on: "torso", at: [6, -146], glass: head },
    farHorn: {
      isLost: true,
      on: "head",
      at: [14, -37],
      isBehind: true,
      late: 0.14,
      looks: { idle: WHOLE },
    },
    mouth: { isLost: true, on: "head", at: [14, 14], glass: mouth },
    beard: {
      ...LOOSE,
      on: "head",
      at: [8, 12],
      bends: [DOWN, DOWN, DOWN, DOWN, DOWN, DOWN],
      late: 0,
      glass: beard,
    },
    moustache: { isLost: true, on: "head", at: [18, 15], glass: moustache },
    mask: {
      isLost: true,
      on: "head",
      at: [4, -25],
      looks: { idle: MASKS.sleeps, hurt: MASKS.strains, ...MASKS },
      wears: maskOf,
    },
    tail: {
      ...LOOSE,
      on: "head",
      at: [-26, -106],
      bends: [-2.45, -2.75, -3.2, -3.7, -4.1, -4.4, -4.6],
      late: 0,
      glass: tail,
    },
    cap: { isLost: true, on: "head", at: [0, -52], late: 0.05, glass: cap },
    crown: { isLost: true, on: "head", at: [4, -56], hops: 0.3, glass: crown },
    nearBrow: { isLost: true, on: "head", at: [-16, -46], glass: brow },
    farBrow: { isLost: true, on: "head", at: [34, -46], glass: brow },
    nearHorn: {
      isLost: true,
      on: "head",
      at: [-5, -37],
      isBehind: true,
      late: 0.1,
      looks: { idle: WHOLE, dented: DENTED },
      wears: ({ cracks }) => (cracks > 1 ? "dented" : "idle"),
    },
    nearUpper: { isLost: true, glass: upper },
    nearHand: {
      isLost: true,
      looks: HANDS,
      wears: (foe) => freeHand(foe, "near"),
    },
    nearClock: {
      isLost: true,
      on: "nearHand",
      at: [4, 46],
      looks: { idle: clock },
      wears: (foe) => (hasClock(foe) ? "idle" : undefined),
    },
    nearFore: { isLost: true, glass: fore },
  },
  poses: { idle: still, windup: still, strike: still, rest: still },
  stirs({ foe, time, flung }) {
    const pose = bodyOf(foe).step(foe, time, flung)
    return foe.cracks > 0 ? { ...pose, crown: NO } : pose
  },
  takes: LORDLY,
  winces: true,
  splinters: [GOWN, BRASS, CAP, BEARD, "#ffd878"],
}
