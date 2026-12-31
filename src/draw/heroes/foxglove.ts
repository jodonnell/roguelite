import { type Gem, gem } from "../glass/jewel"
import { stare } from "../glass/stares"
import { HOLLOW, lit, RAMPS } from "../glass/stones"
import { oval } from "./faces"
import type { HeroGlass } from "./figure"
import { gemArm, gemLeg } from "./limbs"
import { type Change, fallenWith, hold, holdBoth, type Moves } from "./moves"

/** Her face is in the shade of her hat: only her eyes and her chin are lit. */
const SHADE: Gem = {
  ...HOLLOW,
  ramp: ["#12051f", "#2c0f3a", "#4a1f58", "#8a4a90"],
  light: 0.24,
}
const CHIN: Gem = {
  ramp: RAMPS.flesh,
  style: "dome",
  round: 0.3,
  heart: [36, 0, 30, 0.35],
}
const SKIN: Gem = { ramp: RAMPS.flesh, style: "dome", isPlain: true }
const HAIR: Gem = { ramp: RAMPS.dusk, light: 0.68, bevel: 5, isPlain: true }
/** The bell of the flower: dark at its tip, and bright where it opens. */
const BELL: Gem = { ramp: RAMPS.amethyst, heart: [8, -24, 74, 0.52], bevel: 6 }
const LIP: Gem = { ramp: RAMPS.petal, light: 0.56, bevel: 5 }
const SPOT: Gem = { ramp: RAMPS.petal, style: "dome", light: 0.7 }
const GOLD: Gem = { ramp: RAMPS.gold, bevel: 2.5, isPlain: true }
const DRESS: Gem = {
  ramp: RAMPS.plum,
  light: 0.62,
  bevel: 5,
  heart: [4, -26, 40, 0.4],
}
const HEM: Gem = { ramp: RAMPS.petal, light: 0.42, bevel: 4 }
const SLEEVE: Gem = { ramp: RAMPS.plum, light: 0.74, bevel: 5 }
const WOOD: Gem = { ramp: RAMPS.smoke, light: 0.6, bevel: 3, isPlain: true }
const BOOT: Gem = { ramp: RAMPS.dusk, light: 0.6, bevel: 4, isPlain: true }
const FIREFLIES: Gem = {
  ...lit(RAMPS.peridot, 0.72),
  style: "brilliant",
  bevel: 5,
  shine: 0.8,
  glow: 1.8,
  spark: [86, 24],
}

const spot = (x: number, y: number, size: number) =>
  gem(oval(x, y, size), SPOT, { outer: 3 })

const EYES = {
  at: [
    [-11, 0],
    [11, 0],
  ],
  across: 7,
  down: 9.5,
  ramp: RAMPS.peridot,
  calm: "lash",
} as const

/** Its ribs run up the flower and get closer with it. */
const petals = (x: number, y: number) => {
  if (y < -86) return x > -14 ? 0 : x > -40 ? 1 : 2
  const half = 19 + (y + 84) * 0.36
  const across = (x - 1) / half
  return across < -0.5 ? 3 : across < 0.52 ? 4 : 5
}

/** It hardly weighs a thing: it skips, floats, and rides on its staff. */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const hop = Math.abs(lift)
  return {
    lean: 0.1,
    y: -hop * 13,
    bodyTurn: swing * 0.04,
    ...hold(54, -72 - hop * 5, -1.78 + swing * 0.08),
    farHandX: -52 + swing * 8,
    farHandY: -74 - hop * 8,
    nearLegX: 10 + swing * 15,
    nearLegY: -Math.max(0, lift) * 10,
    nearLegTurn: -swing * 0.95,
    farLegX: -8 - swing * 15,
    farLegY: -Math.max(0, -lift) * 10,
    farLegTurn: swing * 0.95,
  }
}

const moves: Partial<Moves> = {
  idle: (time) => {
    const breath = Math.sin(time * 0.055)
    return {
      y: -1 - breath,
      helmTurn: breath * 0.03,
      nearLegX: 13,
      farLegX: -13,
      ...hold(56, -63, -1.52 + Math.sin(time * 0.055 - 0.8) * 0.03),
      farHandX: -42,
      farHandY: -48 + breath * 1.5,
    }
  },
  running,
  stride: 185,
  rising: {
    lean: 0.1,
    bodyTurn: 0.05,
    ...hold(52, -98, -1.95),
    farHandX: -56,
    farHandY: -58,
    nearLegX: 8,
    nearLegY: -4,
    nearLegTurn: 0.5,
    farLegX: -14,
    farLegTurn: 0.85,
  },
  // It hangs from the staff as from a parasol.
  falling: (time) => ({
    // She sways under it.
    lean: -0.05 + Math.sin(time * 0.13) * 0.09,
    ...hold(40, -128, -1.6),
    farHandX: -62,
    farHandY: -92,
    nearLegX: 12,
    nearLegY: -3,
    nearLegTurn: -0.1 + Math.sin(time * 0.13 - 0.9) * 0.4,
    farLegX: -12,
    farLegY: -8,
    farLegTurn: 0.25 + Math.sin(time * 0.13 - 1.2) * 0.4,
  }),
  // The lantern drives it on from behind.
  dashing: {
    lean: 0.16,
    y: -16,
    bodyTurn: 0.1,
    weaponX: 34,
    weaponY: -22,
    weaponTurn: -3.2,
    nearHandX: 40,
    nearHandY: -36,
    farHandX: 14,
    farHandY: -36,
    nearLegX: 22,
    nearLegY: -10,
    nearLegTurn: -1,
    farLegX: -20,
    farLegY: -8,
    farLegTurn: 1.1,
  },
  swings: [
    {
      windup: {
        y: -5,
        lean: -0.1,
        tall: 1.06,
        bodyTurn: -0.1,
        ...holdBoth(4, -112, -2.65),
      },
      cuts: [
        {
          lean: 0.12,
          bodyX: 10,
          bodyTurn: 0.08,
          ...hold(74, -74, -0.12),
          farHandX: -60,
          farHandY: -98,
          nearLegX: 30,
          farLegX: -30,
          farLegY: -6,
          farLegTurn: 0.6,
        },
      ],
      ease: (part) => 1 - (1 - part) ** 4.4,
    },
    {
      windup: {
        lean: -0.05,
        tall: 0.95,
        bodyTurn: -0.12,
        ...holdBoth(-32, -62, -3.35),
      },
      // Up it goes, and nearly off the ground with it.
      cuts: [
        {
          y: -9,
          lean: 0.02,
          tall: 1.08,
          bodyX: 10,
          ...hold(76, -98, -0.6 - Math.PI * 2),
          farHandX: -54,
          farHandY: -52,
          nearLegX: 14,
          nearLegTurn: 0.25,
          farLegX: -14,
          farLegTurn: 0.55,
        },
      ],
      ease: (part) => 1 - (1 - part) ** 4.4,
    },
  ],
  // She has hardly landed when the staff is upright again.
  slammed: {
    tall: 0.94,
    bodyY: 12,
    lean: 0.05,
    helmTurn: 0.08,
    ...hold(58, -76, -1.3),
    farHandX: -64,
    farHandY: -98,
    nearLegX: 26,
    nearLegTurn: -0.35,
    farLegX: -26,
    farLegY: -3,
    farLegTurn: 0.4,
  },
  casting: {
    y: -8,
    tall: 1.07,
    lean: -0.05,
    ...hold(46, -124, -1.5),
    farHandX: -60,
    farHandY: -104,
  },
  // The staff lies on its lantern.
  fallen: fallenWith([50, -26, -0.335], undefined, 0.34),
  // Round goes the lantern over her head.
  proud: (time) => ({
    y: -Math.abs(Math.sin(time * 0.16)) * 16,
    tall: 1.04,
    helmTurn: -0.1,
    ...hold(34, -132, -1.5 + Math.sin(time * 0.16) * 0.55),
    farHandX: -58,
    farHandY: -108 + Math.sin(time * 0.32) * 8,
    nearLegTurn: -0.2,
    farLegTurn: 0.35,
  }),
  // She looks in on her fireflies, and waves at them.
  bored: (time) => ({
    lean: 0.05,
    helmTurn: -0.14,
    helmX: 4,
    ...hold(62, -44, -1.38 + Math.sin(time * 0.09) * 0.05),
    farHandX: -56,
    farHandY: -104 + Math.sin(time * 0.38) * 11,
  }),
  boredSteps: 120,
}

/** A witch who wears a foxglove, with fireflies in the lantern on her staff. */
export const foxglove: HeroGlass = {
  moves,
  anatomy: {
    neck: { x: 6, y: -86, turn: 0 },
    hat: { x: 6, y: -50 },
    eyes: { x: 20, y: -27 },
    nearShoulder: { x: 20, y: -80 },
    farShoulder: { x: -20, y: -80 },
    cape: { x: -16, y: -108 },
    hanging: [0.75, 0.35, 0.2, 0.45, 0.7].map((by) => Math.PI / 2 + by),
  },
  helm: [
    // The hair that lies around the face.
    gem([-34, -52, 8, -64, 42, -54, 40, -36, -8, -34, -18, 0, -34, -6], HAIR),
    gem([-18, -46, 12, -52, 42, -46, 45, -24, 34, -3, 12, 4, -9, -3], SHADE),
    gem([-13, -10, 6, -6, 26, -9, 44, -17, 39, 2, 12, 12, -11, 3], CHIN, {
      outer: 3,
    }),
    gem([18, -3, 25, -1, 34, -7, 27, 4], HOLLOW, { outer: 1 }),
  ],
  // A foxglove, with its stalk hanging over behind.
  hat: [
    gem(
      [
        -58, 2, -46, -8, -34, -38, -20, -72, -14, -96, -26, -112, -48, -112,
        -66, -98, -62, -118, -36, -136, -4, -134, 14, -112, 20, -78, 32, -40,
        46, -10, 58, 2, 2, 6,
      ],
      BELL,
      { cut: petals },
    ),
    spot(5, -28, 7),
    spot(-7, -42, 5),
    spot(13, -50, 4),
    spot(2, -63, 3.2),
    gem(
      [
        -72, 8, -48, -7, -24, -13, 2, -9, 26, -13, 48, -7, 72, 8, 46, 7, 26, 15,
        2, 7, -22, 15, -46, 7,
      ],
      LIP,
      { cut: (x) => (x < -45 ? 0 : x < 2 ? 1 : x < 46 ? 2 : 3) },
    ),
  ],
  eyes: {
    calm: stare(EYES, "calm"),
    tired: stare(EYES, "tired"),
    fierce: stare(EYES, "fierce"),
    hurt: stare(EYES, "shut"),
  },
  body: [
    // A short skirt of petals.
    gem(
      [
        -22, -30, 24, -30, 42, 8, 30, 4, 22, 15, 10, 5, -2, 16, -14, 5, -26, 14,
        -40, 6,
      ],
      DRESS,
      {
        isSharp: true,
        cut: (x, y) => {
          const across = x / (24 + (y + 30) * 0.42)
          return across < -0.36 ? 0 : across < 0.27 ? 1 : 2
        },
      },
    ),
    gem(
      [
        42, 8, 30, 4, 22, 15, 10, 5, -2, 16, -14, 5, -26, 14, -40, 6, -37, -2,
        -26, 4, -14, -5, -2, 5, 10, -5, 22, 4, 30, -5, 38, -2,
      ],
      HEM,
      { isSharp: true, outer: 3 },
    ),
    gem([-24, -64, 24, -64, 26, -32, -25, -32], DRESS),
    gem([-27, -34, 28, -34, 29, -25, -28, -25], GOLD, {
      isSharp: true,
      outer: 4,
    }),
  ],
  nearArm: gemArm(SLEEVE, SKIN),
  farArm: gemArm({ ...SLEEVE, light: 0.4 }, SKIN),
  nearLeg: gemLeg(BOOT),
  farLeg: gemLeg({ ...BOOT, light: 0.28 }),
  // Its hair, tied behind.
  cape: [
    gem(
      [
        0, -10, 18, -19, 32, -12, 48, -21, 64, -12, 80, -14, 98, 0, 82, 10, 66,
        10, 50, 19, 34, 11, 18, 17, 0, 9,
      ],
      HAIR,
      { cut: (x) => Math.floor(x / 33) },
    ),
  ],
  weapon: [
    // A staff with a crook, from which the lantern hangs.
    gem(
      [
        -60, -5, 112, -5, 136, 0, 143, 18, 134, 35, 122, 34, 131, 18, 126, 8,
        110, 5, -60, 5,
      ],
      WOOD,
      { isSharp: true, outer: 4.5, cut: (x) => Math.floor((x + 60) / 62) },
    ),
    // One great stone, that all of her light is from.
    gem(
      [116, 14, 118, 36, 114, 57, 92, 59, 73, 47, 73, 23, 92, 11],
      FIREFLIES,
      {
        isSharp: true,
        outer: 4.5,
      },
    ),
    gem([124, 20, 124, 50, 113, 54, 113, 16], GOLD, {
      isSharp: true,
      outer: 4,
    }),
  ],
  weaponLength: 143,
  bladeLight: ["#eaffae", "#c8ff5a", "#f6ffd6"],
  ownColors: ["#a955ee", "#95379f", "#d9fb58", "#f3c4ff"],
}
