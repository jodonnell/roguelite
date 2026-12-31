import {
  SWAP_REST,
  SWAP_STEPS,
  THROW_REST,
} from "@/src/sim/heroes/knacks/foxglove"
import type { Run } from "@/src/sim/state"
import type { Shape } from "../glass/paintPart"
import { eyesOf, line, oval } from "./faces"
import type { HeroGlass } from "./figure"
import { armOf, legOf } from "./limbs"
import { darkLantern } from "./knacks/foxgloveGlass"
import {
  aim,
  type Change,
  fallenWith,
  hold,
  holdBoth,
  type Moves,
} from "./moves"
import { creep, easeOut, overshoot } from "../pose"

const SKIN = "#b8683a"
const HAIR = "#6a3f8f"
const HAT = ["#a63fd0", "#9434c4"]
const DRESS = ["#d8386e", "#c92e66"]
const GOLD = "#ffcf4a"
const WOOD = "#96643a"
const GLOW = ["#c8ff5a", "#b4f548"]

/** The spots inside a foxglove. */
const spot = (x: number, y: number, size: number): Shape => ({
  points: oval(x, y, size),
  colors: ["#ffd9ee"],
  light: 1.2,
  outer: 3,
})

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

const THROWN_STEPS = 9
const ARRIVED_STEPS = 13

const gardenOf = ({ hero }: Run) =>
  hero.knack?.of === "foxglove" ? hero.knack : null

/** The far hand has the seed. It goes back with it, and flings it. */
const winding: Change = {
  lean: -0.12,
  tall: 1.03,
  bodyTurn: -0.1,
  helmTurn: -0.06,
  ...hold(54, -78, -1.35),
  farHandX: -66,
  farHandY: -110,
}
const flung: Change = {
  lean: 0.17,
  tall: 0.96,
  bodyX: 8,
  bodyTurn: 0.14,
  ...hold(34, -66, -1.95),
  farHandX: 70,
  farHandY: -92,
}
/** She folds up around her staff, to be somewhere else. */
const folding: Change = {
  tall: 0.8,
  y: -4,
  bodyTurn: 0.1,
  helmTurn: 0.2,
  ...holdBoth(22, -84, -1.5),
  nearLegX: 6,
  farLegX: -6,
}
/** And comes out like a flower. */
const arriving: Change = {
  tall: 1.2,
  y: -8,
  helmTurn: -0.12,
  ...hold(56, -122, -1.15),
  farHandX: -64,
  farHandY: -116,
  nearLegX: 14,
  nearLegTurn: -0.35,
  farLegX: -14,
  farLegTurn: 0.35,
}

const knack: Moves["knack"] = (run, { stride }) => {
  const garden = gardenOf(run)
  const { hero } = run
  if (!garden || hero.move !== "free") return null
  const isRunning = hero.isGrounded && Math.abs(hero.vx) > 1
  const { nearLegX, nearLegY, nearLegTurn, farLegX, farLegY, farLegTurn } =
    running(stride)
  const legs = isRunning
    ? { nearLegX, nearLegY, nearLegTurn, farLegX, farLegY, farLegTurn }
    : {}
  if (garden.swapRest > SWAP_REST - ARRIVED_STEPS) {
    return aim("arrived", 5, overshoot, arriving)
  }
  if (garden.aim !== null) {
    return aim("folding", SWAP_STEPS - 3, creep, folding, legs)
  }
  if (garden.aimSteps > 0) return aim("winding", 4, easeOut, winding, legs)
  if (garden.rest > THROW_REST - THROWN_STEPS) {
    return aim("flung", 4, overshoot, flung, legs)
  }
  return null
}

const moves: Partial<Moves> = {
  knack,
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
    {
      points: [-34, -52, 8, -64, 42, -54, 40, -36, -8, -34, -18, 0, -34, -6],
      colors: [HAIR],
      cut: (x) => (x < -16 ? 0 : 1),
    },
    {
      points: [-18, -46, 12, -52, 42, -46, 46, -24, 36, 0, 12, 9, -10, 0],
      colors: [SKIN],
      light: 1.05,
    },
    { points: oval(-4, -10, 6, 5), colors: ["#e0603c"], outer: 1.5 },
    line([14, -7, 24, -4, 34, -10, 25, -1]),
  ],
  // A foxglove, with its stalk hanging over behind.
  hat: [
    {
      points: [
        -72, 8, -46, -8, -34, -38, -20, -72, -14, -96, -26, -112, -48, -112,
        -66, -98, -62, -118, -36, -136, -4, -134, 14, -112, 20, -78, 32, -40,
        46, -10, 72, 8, 46, 7, 26, 15, 2, 7, -22, 15, -46, 7,
      ],
      colors: HAT,
      light: 1.05,
      cut: (x, y) =>
        y < -84 ? 0 : (y < -30 ? 1 : 4) + (x < -14 ? 0 : x < 18 ? 1 : 2),
    },
    spot(-2, -58, 5),
    spot(-12, -28, 6),
    spot(18, -30, 5),
    spot(4, -12, 6),
  ],
  eyes: eyesOf({ apart: 11, across: 8, down: 10 }),
  body: [
    // A short skirt with a ragged hem.
    {
      points: [
        -22, -30, 24, -30, 42, 8, 30, 4, 22, 15, 10, 5, -2, 16, -14, 5, -26, 14,
        -40, 6,
      ],
      colors: DRESS,
      isSharp: true,
      cut: (x, y) => Math.floor((x - y * 0.12) / 22),
    },
    { points: [-24, -64, 24, -64, 26, -28, -25, -28], colors: ["#e2477c"] },
    {
      points: [-27, -34, 28, -34, 29, -25, -28, -25],
      colors: [GOLD],
      isSharp: true,
      outer: 4,
    },
  ],
  nearArm: armOf("#ee5f92", SKIN),
  farArm: armOf("#a82a58", SKIN),
  nearLeg: legOf("#5b3f86"),
  farLeg: legOf("#46306c"),
  // Its hair, tied behind.
  cape: [
    {
      points: [
        0, -10, 18, -19, 32, -12, 48, -21, 64, -12, 80, -14, 98, 0, 82, 10, 66,
        10, 50, 19, 34, 11, 18, 17, 0, 9,
      ],
      colors: [HAIR, "#7a4aa3"],
      cut: (x) => Math.floor(x / 33),
    },
  ],
  weapon: [
    {
      // A staff with a crook, from which the lantern hangs.
      points: [
        -60, -5, 112, -5, 136, 0, 143, 18, 134, 35, 122, 34, 131, 18, 126, 8,
        110, 5, -60, 5,
      ],
      colors: [WOOD],
      isSharp: true,
      outer: 4.5,
      cut: (x) => Math.floor((x + 60) / 62),
    },
    {
      points: [124, 18, 124, 52, 114, 55, 114, 15],
      colors: [GOLD],
      isSharp: true,
      outer: 4,
    },
    {
      points: [114, 16, 114, 54, 90, 58, 74, 49, 74, 21, 90, 12],
      colors: GLOW,
      light: 1.65,
      outer: 4,
      cut: (_, y) => Math.floor((y - 28) / 14),
    },
  ],
  weaponLength: 143,
  // Nobody is in the lantern while they are out.
  cover: {
    glass: darkLantern,
    isShown: (run) => !!gardenOf(run)?.swarm,
  },
  bladeLight: ["#eaffae", "#c8ff5a", "#f6ffd6"],
  ownColors: [HAT[0], DRESS[0], GLOW[0], HAIR],
}
