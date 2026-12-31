import { mix } from "../between"
import type { Shape } from "../glass/paintPart"
import { eyesOf, line, oval } from "./faces"
import type { HeroGlass } from "./figure"
import { armOf, legOf } from "./limbs"
import { type Change, fallenWith, hold, type Moves, once } from "./moves"

const SKIN = "#ffbc92"
const HAIR = ["#eef0fa", "#dcdff0"]
const COAT = ["#a88ae8", "#9a7ade"]
const FRONT = "#fff0c0"
const GOLD = "#ffcf4a"
const PLUM = ["#6f3fb0", "#6236a0"]
const RED = "#e8332c"

/** One hand on her back, as she was taught. */
const handOnBack: Change = { farHandX: -46, farHandY: -46 }

/** Small quick steps under a back that stays straight. */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  return {
    lean: 0.06,
    bodyY: 1 - Math.abs(lift) * 4,
    // Upright before her, as if on parade.
    ...hold(66, -72 + Math.abs(lift) * 3, -1.36 + swing * 0.05),
    ...handOnBack,
    nearLegX: 10 + swing * 13,
    nearLegY: -Math.max(0, lift) * 9,
    nearLegTurn: -swing * 0.5,
    farLegX: -8 - swing * 13,
    farLegY: -Math.max(0, -lift) * 9,
    farLegTurn: swing * 0.5,
  }
}

/** It is over before it is seen. */
const lunge = (part: number) => 1 - (1 - part) ** 5

const moves: Partial<Moves> = {
  idle: (time) => {
    const breath = Math.sin(time * 0.05)
    return {
      bodyY: breath * 1.2,
      nearLegX: 15,
      farLegX: -13,
      ...hold(62, -66 + breath, -0.98 + Math.sin(time * 0.05 - 0.6) * 0.02),
      ...handOnBack,
    }
  },
  running,
  stride: 92,
  rising: {
    tall: 1.04,
    // It trails behind her, under her hair.
    ...hold(34, -56, -3.62),
    ...handOnBack,
    nearLegX: 12,
    nearLegY: -8,
    nearLegTurn: -0.15,
    farLegX: -10,
    farLegY: -4,
    farLegTurn: 0.25,
  },
  // She holds on to her hair.
  falling: (time) => ({
    lean: -0.04,
    ...hold(66, -84, -1.2),
    farHandX: -34,
    farHandY: -144,
    nearLegX: 13,
    nearLegY: -4,
    nearLegTurn: -0.1 + Math.sin(time * 0.45) * 0.28,
    farLegX: -11,
    farLegY: -4,
    farLegTurn: 0.1 - Math.sin(time * 0.45) * 0.28,
  }),
  // She glides, and her feet hardly move.
  dashing: {
    lean: 0.2,
    tall: 0.97,
    ...hold(28, -104, -2.85),
    farHandX: -58,
    farHandY: -56,
    nearLegX: 30,
    nearLegY: -2,
    nearLegTurn: -0.45,
    farLegX: -32,
    farLegY: -4,
    farLegTurn: 0.75,
  },
  swings: [
    {
      windup: {
        lean: -0.1,
        tall: 1.04,
        bodyX: -8,
        bodyTurn: -0.05,
        ...hold(-4, -112, -2.6),
        ...handOnBack,
        nearLegX: 20,
        nearLegY: -8,
        nearLegTurn: -0.4,
      },
      // A step into it, as long as she is.
      cuts: [
        {
          lean: 0.14,
          tall: 0.9,
          bodyX: 36,
          bodyY: 6,
          ...hold(84, -78, -0.16),
          farHandX: -76,
          farHandY: -106,
          nearLegX: 62,
          nearLegTurn: -0.35,
          farLegX: 4,
          farLegY: -2,
          farLegTurn: 0.95,
        },
      ],
      ease: lunge,
    },
    {
      windup: {
        lean: -0.06,
        tall: 0.96,
        bodyX: -8,
        ...hold(-34, -70, -3.25),
        ...handOnBack,
      },
      cuts: [
        {
          lean: 0.06,
          tall: 1.05,
          bodyX: 30,
          ...hold(84, -94, -0.32 - Math.PI * 2),
          ...handOnBack,
          nearLegX: 48,
          nearLegTurn: -0.3,
          farLegX: 2,
          farLegY: -3,
          farLegTurn: 0.75,
        },
      ],
      ease: lunge,
    },
  ],
  slammed: {
    lean: 0.06,
    bodyY: 6,
    nearLegX: 26,
    nearLegTurn: -0.2,
    farLegX: -20,
    farLegTurn: 0.2,
    ...hold(66, -112, 0.8),
    ...handOnBack,
  },
  fallen: fallenWith([50, -17, 0.06], undefined, 0.3),
  // A salute, as at the end of a lesson.
  proud: (time) => ({
    tall: 1.02,
    helmTurn: 0.14 * once((time - 24) / 30),
    ...hold(66, -88, -1.5),
    ...handOnBack,
  }),
  // She tries the rapier in the air: up, across, and back.
  bored: (time) => {
    const cut = Math.sin(time * 0.16)
    return {
      bodyY: 2,
      helmTurn: cut * 0.05,
      ...hold(62 + cut * 6, -80 - cut * 14, -0.72 - cut * 0.42),
      ...handOnBack,
    }
  },
  boredSteps: 118,
}

/** A knitting needle, pushed through her bun from a knob to a tip. */
const needle = (
  [x, y]: readonly [number, number],
  [tipX, tipY]: readonly [number, number],
): Shape[] => {
  const long = Math.hypot(tipX - x, tipY - y)
  const [aside, up] = [((tipY - y) / long) * 5, ((x - tipX) / long) * 5]
  const [nearX, nearY] = [mix(x, tipX, 0.88), mix(y, tipY, 0.88)]
  return [
    {
      points: [
        x + aside,
        y + up,
        nearX + aside,
        nearY + up,
        tipX,
        tipY,
        nearX - aside,
        nearY - up,
        x - aside,
        y - up,
      ],
      colors: ["#ffb040"],
      light: 1.35,
      isSharp: true,
      outer: 3.5,
    },
    { points: oval(x, y, 9), colors: [RED], light: 1.2, outer: 4.5 },
  ]
}
/** A bit of the red yarn she knits with. */
const yarn = (points: readonly number[]): Shape => ({
  points,
  colors: [RED],
  light: 1.15,
  outer: 3,
})

const button = (x: number, y: number): Shape => ({
  points: oval(x, y, 3.5),
  colors: ["#e8961e"],
  outer: 2,
})

/** Thin, straight and severe, with needles in her hair and a long rapier. */
export const grandmother: HeroGlass = {
  moves,
  anatomy: {
    neck: { x: 6, y: -88, turn: 0 },
    hat: { x: -2, y: -56 },
    eyes: { x: 20, y: -30 },
    nearShoulder: { x: 20, y: -82 },
    farShoulder: { x: -20, y: -82 },
    cape: { x: -16, y: -84 },
    hanging: [0.45, 0.35, 0.25, 0.2, 0.2].map((by) => Math.PI / 2 + by),
  },
  helm: [
    {
      points: [-34, -4, -40, -34, -30, -60, 4, -72, 34, -62, 42, -40, 0, -10],
      colors: [HAIR[1]],
      cut: (x) => (x < -12 ? 0 : 1),
    },
    {
      points: [-16, -40, 14, -52, 40, -48, 42, -20, 32, 0, 12, 8, -10, 0],
      colors: [SKIN],
      light: 1.05,
    },
    // What holds her glasses.
    line([-18, -34, 0, -32, 0, -29, -18, -30]),
    { points: [36, -25, 53, -14, 40, -10], colors: ["#ffa884"], outer: 3 },
    line([16, -3, 34, -7, 34, -4, 17, 1]),
    line([-2, -52, 17, -45, 16, -41, -2, -47]),
    line([25, -45, 41, -52, 41, -47, 26, -41]),
  ],
  hat: [
    // The end of the yarn hangs down behind.
    yarn([
      -36, -44, -52, -34, -58, -14, -50, 4, -56, 20, -49, 23, -42, 4, -50, -13,
      -45, -29, -32, -37,
    ]),
    {
      points: [
        -30, 6, -44, -14, -38, -40, -14, -56, 18, -56, 40, -38, 44, -14, 32, 6,
        2, 0,
      ],
      colors: HAIR,
      light: 1.1,
      // It is wound round and round.
      cut: (x, y) => Math.floor((Math.hypot(x + 24, (y - 14) * 1.15) + 4) / 21),
    },
    ...needle([-52, -58], [64, -16]),
    ...needle([-60, -14], [54, -62]),
    // A loop of it holds them where they cross.
    yarn([-10, -45, 0, -49, 8, -28, -1, -24]),
  ],
  eyes: eyesOf({ apart: 12, across: 10.5, down: 10.5 }),
  body: [
    {
      points: [-26, -64, 26, -64, 34, -20, 42, 12, -40, 12, -33, -20],
      colors: COAT,
      cut: (x) => (x < -14 ? 0 : 1),
    },
    {
      points: [2, -64, 24, -64, 28, -20, 22, 8, 8, 8, 0, -20],
      colors: [FRONT],
      light: 1.25,
      cut: (_, y) => (y < -28 ? 0 : 1),
    },
    ...[-52, -37, -18, -4].map((y) => button(14, y)),
  ],
  nearArm: armOf("#b89af4", SKIN, 0.85),
  farArm: armOf(PLUM[0], SKIN, 0.85),
  nearLeg: legOf("#d8383a"),
  farLeg: legOf("#a02a30"),
  cape: [
    {
      points: [0, -13, 30, -20, 62, -24, 70, 0, 62, 22, 30, 17, 0, 11],
      colors: PLUM,
      isSharp: true,
      cut: (_, y) => (y < 0 ? 0 : 1),
    },
  ],
  weapon: [
    {
      points: [-16, -4, 12, -4, 12, 4, -16, 4],
      colors: ["#7a3f2a"],
      isSharp: true,
      outer: 4,
    },
    {
      points: [18, -8, 150, -7, 222, -5, 238, 0, 222, 5, 150, 7, 18, 8],
      colors: ["#f4fbff"],
      isSharp: true,
      light: 1.3,
      outer: 3.5,
      cut: (x) => Math.floor(x / 78),
    },
    {
      points: [8, -17, 20, -14, 26, 0, 20, 14, 8, 17, 12, 0],
      colors: [GOLD],
      light: 1.1,
      outer: 4.5,
    },
  ],
  weaponLength: 236,
  bladeLight: ["#ffe9f4", "#ffc4e0", "#ffffff"],
  ownColors: [COAT[0], FRONT, RED, HAIR[0]],
}
