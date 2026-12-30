import { eyesOf, line, oval } from "./faces"
import type { HeroGlass } from "./figure"
import { armOf, legOf } from "./limbs"
import { type Change, fallenWith, hold, holdBoth, type Moves } from "./moves"

const SKIN = "#ffb384"
const BEARD = ["#ff8a24", "#f27a18", "#ff9a34"]
const SHIRT = "#d8482c"
const APRON = ["#ffeab4", "#ffe2a0"]
const CAP = ["#5fa03c", "#4f9034"]
const STONE = ["#a9b6c4", "#bcc8d4", "#98a6b6"]
const WOOD = "#8a5a34"
const GOLD = "#ffcf4a"

/** Where the middle of the stone is, and how far it reaches from there. */
const STONE_AT = 122
const STONE_SIZE = 49

/**
 * It wades: all its weight goes onto one foot, and then onto the other, and the
 * stone on its shoulder comes down a little after.
 */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const drop = 1 - Math.abs(lift)
  const late = 1 - Math.abs(Math.cos(stride - 0.7))
  return {
    lean: 0.12 + lift * 0.09,
    tall: 1.03 - drop * 0.07,
    bodyY: drop * 13,
    bodyTurn: swing * 0.12,
    helmTurn: -swing * 0.1,
    ...hold(58, -86 + late * 9, -2.52 - late * 0.13),
    farHandX: -58 + swing * 20,
    farHandY: -56 - Math.abs(swing) * 8,
    nearLegX: 16 + swing * 18,
    nearLegY: -Math.max(0, lift) * 17,
    nearLegTurn: -swing * 0.75,
    farLegX: -16 - swing * 18,
    farLegY: -Math.max(0, -lift) * 17,
    farLegTurn: swing * 0.75,
  }
}

/** It is on what it hits in the first step that cuts, and then goes on slowly. */
const heave = (part: number) => 1 - (1 - part) ** 7

const moves: Partial<Moves> = {
  idle: (time) => {
    const breath = Math.sin(time * 0.045)
    return {
      bodyY: 2 + breath * 2.5,
      nearLegX: 26,
      farLegX: -26,
      ...hold(84, -58 + breath * 2, -1.34 + breath * 0.02),
      farHandX: -56,
      farHandY: -46 + breath * 2,
    }
  },
  running,
  stride: 140,
  // The stone pulls it back on the way up, and lifts it on the way down.
  rising: {
    lean: -0.08,
    bodyTurn: -0.1,
    ...holdBoth(-8, -66, -3.45),
    nearLegX: 28,
    nearLegY: -12,
    nearLegTurn: -0.6,
    farLegX: -20,
    farLegTurn: 0.4,
  },
  falling: (time) => ({
    lean: 0.06,
    bodyTurn: 0.04,
    ...holdBoth(28, -128, -1.75),
    nearLegX: 30,
    nearLegY: -8,
    nearLegTurn: -0.4 + Math.sin(time * 0.5) * 0.4,
    farLegX: -30,
    farLegY: -8,
    farLegTurn: 0.4 + Math.sin(time * 0.5) * 0.4,
  }),
  // Belly first, with the stone dragged along.
  dashing: {
    lean: 0.2,
    tall: 0.92,
    bodyX: 12,
    bodyTurn: 0.12,
    ...holdBoth(-46, -60, -3.3),
    nearHandX: 20,
    nearHandY: -52,
    nearLegX: 26,
    nearLegY: -6,
    nearLegTurn: -0.7,
    farLegX: -34,
    farLegTurn: 0.9,
  },
  swings: [
    {
      // All the way up, until it nearly falls over backwards.
      windup: {
        lean: -0.2,
        tall: 1.08,
        bodyTurn: -0.16,
        helmTurn: 0.08,
        ...holdBoth(-8, -130, -2.45),
        nearLegX: 40,
        nearLegY: -10,
        nearLegTurn: -0.5,
      },
      cuts: [
        {
          lean: 0.18,
          tall: 0.86,
          bodyX: 8,
          bodyY: 6,
          bodyTurn: 0.14,
          ...holdBoth(58, -72, -0.24),
          nearLegX: 46,
          nearLegTurn: -0.4,
          farLegX: -40,
          farLegTurn: 0.5,
        },
      ],
      ease: heave,
    },
    {
      // Then round from behind, with all its weight.
      windup: {
        lean: -0.1,
        tall: 0.92,
        bodyX: -10,
        bodyTurn: -0.2,
        ...holdBoth(-16, -76, -3.02),
        nearLegX: 36,
        nearLegTurn: -0.3,
        farLegX: -36,
      },
      cuts: [
        {
          lean: 0.08,
          tall: 1.03,
          bodyX: 8,
          bodyTurn: 0.04,
          ...holdBoth(68, -90, -0.5 - Math.PI * 2),
          nearLegX: 42,
          nearLegTurn: -0.3,
          farLegX: -40,
          farLegY: -4,
          farLegTurn: 0.6,
        },
      ],
      ease: heave,
    },
  ],
  plunging: {
    tall: 1.08,
    nearLegX: 24,
    nearLegY: -24,
    nearLegTurn: -0.7,
    farLegX: -18,
    farLegY: -20,
    farLegTurn: 0.6,
    ...holdBoth(6, -58, Math.PI / 2),
  },
  // The stone sinks into the ground, and he leans on the stick.
  slammed: {
    bodyY: 14,
    lean: -0.04,
    nearLegX: 36,
    nearLegTurn: -0.5,
    farLegX: -34,
    farLegTurn: 0.4,
    ...holdBoth(52, -112, 0.72),
  },
  // The stone stands on its edge.
  fallen: fallenWith([52, -15, -0.285], undefined, 0.22),
  // Up with the stone, like a cup that he has won.
  proud: (time) => {
    const up = Math.abs(Math.sin(time * 0.12))
    return {
      tall: 1 + up * 0.05,
      bodyY: 6 - up * 8,
      helmTurn: -0.08,
      ...holdBoth(38, -120 - up * 14, -1.5),
    }
  },
  // He puts the stone down and leans on it, and one foot taps.
  bored: (time) => ({
    lean: 0.07,
    bodyY: 3 + Math.sin(time * 0.1) * 2.5,
    helmTurn: Math.sin(time * 0.05) * 0.08,
    ...hold(64, -104, 0.52),
    nearLegX: 28,
    nearLegTurn: -0.18 - Math.max(0, Math.sin(time * 0.3)) * 0.28,
    farLegX: -26,
  }),
  boredSteps: 170,
}

/** A big man with a beard like a fire, and a millstone on a stick. */
export const miller: HeroGlass = {
  moves,
  isArmInFront: true,
  anatomy: {
    scale: 0.72,
    neck: { x: 6, y: -92, turn: 0 },
    hat: { x: 2, y: -60 },
    eyes: { x: 20, y: -45 },
    nearShoulder: { x: 46, y: -82 },
    farShoulder: { x: -44, y: -80 },
  },
  helm: [
    {
      points: [-36, -64, 40, -66, 48, -40, 42, -14, -34, -12, -42, -38],
      colors: [SKIN],
      light: 1.15,
    },
    {
      points: [
        -48, -48, -34, -44, -18, -28, 12, -22, 34, -28, 48, -44, 52, -16, 45,
        16, 38, 10, 32, 38, 20, 20, 8, 50, -6, 22, -20, 38, -28, 14, -40, 22,
        -50, -12,
      ],
      colors: BEARD,
      isSharp: true,
      light: 1.05,
      cut: (x, y) => Math.floor((x + y * 0.08 + 60) / 20),
    },
    { points: oval(32, -31, 10, 8), colors: ["#ff9a7a"], outer: 4 },
    line([0, -60, 18, -54, 18, -58, 2, -65]),
    line([26, -54, 44, -60, 44, -65, 26, -58]),
  ],
  hat: [
    {
      points: [-34, -14, -54, -46, -60, -82, -44, -62, -26, -26],
      colors: [GOLD],
      light: 1.1,
      cut: (x, y) => (x + y * 0.4 < -61 ? 0 : 1),
    },
    {
      points: [
        -46, 6, -54, -14, -34, -34, 8, -42, 48, -32, 62, -8, 52, 8, 4, 0,
      ],
      colors: CAP,
      cut: (x) => (x < -14 ? 0 : x < 24 ? 1 : 2),
    },
  ],
  eyes: eyesOf({ apart: 11, across: 7.5, down: 7.5 }),
  body: [
    {
      points: [
        -34, -70, 34, -70, 58, -52, 66, -18, 54, 10, -52, 10, -66, -18, -58,
        -52,
      ],
      colors: [SHIRT],
      cut: (x) => (x < 0 ? 0 : 1),
    },
    {
      points: [-34, -54, 44, -54, 56, -18, 48, 14, -36, 14, -46, -18],
      colors: APRON,
      light: 1.2,
      cut: (x, y) => (y < -30 ? 0 : 1) + (x < 2 ? 0 : 2),
    },
    {
      points: [-6, -28, 26, -28, 24, -8, 10, -3, -5, -8],
      colors: ["#c9b27c"],
      outer: 4,
    },
  ],
  nearArm: armOf("#ff6a40", SKIN, 1.35),
  farArm: armOf("#a83420", SKIN, 1.35),
  nearLeg: legOf("#6b4630"),
  farLeg: legOf("#523422"),
  weapon: [
    {
      points: [-28, -7, 112, -7, 112, 7, -28, 7],
      colors: [WOOD],
      isSharp: true,
      cut: (x) => Math.floor((x + 28) / 55),
    },
    {
      points: oval(STONE_AT, 0, STONE_SIZE),
      colors: STONE,
      light: 0.95,
      inner: 3.5,
      // Furrows from the middle out, as millstones have.
      cut: (x, y) =>
        Math.floor(((Math.atan2(y, x - STONE_AT) / Math.PI + 1) / 2) * 8),
    },
    {
      points: oval(STONE_AT, 0, 12),
      colors: ["#5a4630"],
      light: 0.6,
      outer: 5,
    },
  ],
  weaponLength: STONE_AT + STONE_SIZE,
  bladeLight: ["#fff0d0", "#ffd9a0", "#f3e4c4"],
  ownColors: [BEARD[0], SHIRT, CAP[0], APRON[0]],
}
