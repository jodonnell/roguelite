import type { FoeGlass } from "./figure"
import { LORDLY } from "./flinch"
import { AT } from "./eiderdowagerActs"
import {
  arm,
  ball,
  brow,
  cap,
  crown,
  empty,
  eyeLooks,
  fluff,
  gullet,
  gusts,
  leg,
  lorgnette,
  lowerBeak,
  pad,
  pearls,
  plump,
  quill,
  sack,
  sickle,
  skull,
  spread,
  tail,
  tassel,
  tear,
  tongue,
  upperBeak,
  wake,
} from "./eiderdowagerGlass"
import {
  actsOf,
  beakOf,
  crownOf,
  eyesOf,
  fluffOf,
  quiltOf,
  sickleOf,
  stirsOf,
  tearOf,
  wakeOf,
} from "./eiderdowagerLife"
import { poses } from "./eiderdowagerMoves"

type Part = FoeGlass["parts"][string]

/** It lies on something whose edge glows for it: a glow of its own would only cost time. */
const ON_IT = { light: "#fff0d6", shine: 0, isLost: true } as const

const PAD = 36
/** From the lowest to the one that her head is on. */
const pads = [
  pad(33, 29, PAD),
  pad(29, 26, PAD),
  pad(26, 24, PAD),
  pad(25, 25, PAD),
]

const neck: Record<string, Part> = Object.fromEntries(
  pads.map((glass, i) => [
    `pad${i}`,
    {
      on: i > 0 ? `pad${i - 1}` : "trunk",
      at: i > 0 ? [0, -PAD] : AT.neck,
      isLost: true,
      glass,
    },
  ]),
)

/** Her feathers hang from the end of an arm, the longest in the middle. */
const feathers = (
  side: "near" | "far",
  longs: readonly number[],
  light: number,
): Record<string, Part> =>
  Object.fromEntries(
    longs.map((long, i) => [
      `${side}Quill${i}`,
      {
        on: `${side}Arm`,
        at: [-88, 22 - i * (longs.length > 3 ? 14 : 19)],
        isBehind: true,
        late: 0.12 + i * 0.03,
        points: Math.PI,
        isLost: true,
        glass: quill(long, light),
      },
    ]),
  )

/**
 * The best quilt of the castle, which has remembered that it was four hundred geese
 * once, and is far too grand for a bed now.
 */
export const eiderdowager: FoeGlass = {
  scale: 0.7,
  scatters: 2.6,
  trick: ["cap"],
  parts: {
    farLeg: {
      isLost: true,
      at: [-30, -56],
      late: 0.15,
      points: Math.PI / 2,
      glass: leg(0.8),
    },
    nearLeg: {
      isLost: true,
      at: [26, -56],
      late: 0.15,
      points: Math.PI / 2,
      glass: leg(1.08),
    },
    trunk: { at: [-10, -126] },
    wake: {
      on: "trunk",
      at: [-95, 0],
      light: "#ffd8c0",
      shine: 0.3,
      isLost: true,
      looks: { idle: wake, fall: gusts },
      wears: wakeOf,
    },
    farArm: {
      on: "trunk",
      at: AT.far,
      isLost: true,
      glass: arm(0.74),
    },
    ...feathers("far", [104, 116, 102], 0.9),
    tail: { on: "trunk", at: AT.tail, late: 0.3, points: -2.4, glass: tail },
    tassel: {
      on: "tail",
      at: [-60, -40],
      late: 0.7,
      hangs: true,
      glass: tassel,
    },
    quilt: {
      on: "trunk",
      isLost: true,
      looks: { idle: plump, ball, sack, spread, empty },
      wears: quiltOf,
    },
    backTear: {
      ...ON_IT,
      on: "quilt",
      at: [-78, 12],
      looks: { idle: tear(48) },
      wears: (foe) => tearOf(foe, 1),
    },
    frontTear: {
      ...ON_IT,
      on: "quilt",
      at: [62, 24],
      looks: { idle: tear(42) },
      wears: (foe) => tearOf(foe, 2),
    },
    nearArm: {
      on: "trunk",
      at: AT.near,
      isLost: true,
      glass: arm(1.1),
    },
    ...feathers("near", [102, 122, 126, 108], 1.2),
    ...neck,
    pearls: {
      on: "pad0",
      at: [0, -18],
      late: 0.25,
      hangs: true,
      glass: pearls,
    },
    head: { on: "pad3", at: [6, -46] },
    gullet: { ...ON_IT, on: "head", at: [62, 16], glass: gullet },
    lowerBeak: {
      isLost: true,
      on: "head",
      at: [58, 24],
      looks: { idle: lowerBeak(false), lit: lowerBeak(true) },
      wears: beakOf,
    },
    tongue: { ...ON_IT, on: "head", at: [62, 20], glass: tongue },
    skull: { isLost: true, on: "head", glass: skull },
    upperBeak: {
      isLost: true,
      on: "head",
      at: [58, 10],
      looks: { idle: upperBeak(false), lit: upperBeak(true) },
      wears: beakOf,
    },
    eyes: {
      ...ON_IT,
      on: "head",
      blinks: true,
      looks: eyeLooks,
      wears: eyesOf,
    },
    lorgnette: { on: "head", hops: 0.12, glass: lorgnette },
    cap: { on: "head", at: [-2, -44], hops: 0.2, glass: cap },
    nearBrow: { ...ON_IT, on: "head", at: [-15, -38], glass: brow },
    farBrow: { ...ON_IT, on: "head", at: [36, -38], glass: brow },
    crown: {
      on: "cap",
      at: [4, -64],
      hops: 0.5,
      late: 0.2,
      looks: { idle: crown },
      wears: crownOf,
    },
    sickle: {
      light: "#ffe0b0",
      shine: 0.3,
      isLost: true,
      looks: { idle: sickle },
      wears: sickleOf,
    },
    ...Object.fromEntries(
      [0, 1, 2, 3].map((i) => [
        `fluff${i}`,
        { ...ON_IT, looks: { idle: fluff }, wears: fluffOf },
      ]),
    ),
  },
  poses,
  acts: actsOf,
  stirs: stirsOf,
  /** A blow goes into her as into a pillow, and comes out at her head, her cap and her crown. */
  takes: LORDLY,
  winces: ({ flung }) => ({
    trunk: { x: flung() * 14, turn: flung() * 0.07 },
    quilt: { wide: -Math.abs(flung()) * 0.12, tall: Math.abs(flung()) * 0.09 },
    pad0: { turn: flung(2) * 0.14 },
    pad2: { turn: flung(3) * 0.16 },
    head: { turn: flung(4) * 0.24 },
    cap: { y: -Math.abs(flung(4)) * 9 },
    crown: { y: -Math.abs(flung(5)) * 20, turn: flung(5) * 0.3 },
    tail: { turn: flung(3) * 0.5 },
    nearBrow: { y: -Math.abs(flung(1)) * 9 },
    farBrow: { y: -Math.abs(flung(2)) * 9 },
  }),
  splinters: ["#f2589a", "#ffdca0", "#2fc4b4", "#9560e6", "#fff0d6", "#ff9468"],
}
