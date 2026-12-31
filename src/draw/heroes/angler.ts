import { CAST_WINDUP } from "@/src/sim/heroes/knacks/angler"
import type { Glass } from "../glass/paintPart"
import { eyesOf, line, oval } from "./faces"
import type { HeroGlass } from "./figure"
import { armOf, legOf } from "./limbs"
import { easeOut, overshoot, swingOver } from "../pose"
import {
  aim,
  type Change,
  fallenWith,
  hold,
  holdBoth,
  type Moves,
} from "./moves"

const SKIN = "#e8a06a"
const HAIR = "#ffe08a"
const HULL = ["#1fb4c4", "#189cb0"]
const CREAM = "#fff0cc"
const OILSKIN = ["#f6e04a", "#ecd03a"]
const NAVY = "#2c4a8a"
const BOOT = "#2f8a62"
const WOOD = "#9a6234"
const GOLD = "#ffcf4a"
const FLOAT = "#ff7ab0"

/** Boots that are too large, and a boat that has to catch up. */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const bob = Math.abs(lift)
  return {
    lean: 0.16,
    y: -bob * 5,
    bodyTurn: swing * 0.09,
    helmY: -bob * 4,
    helmTurn: Math.sin(stride - 0.8) * 0.1,
    ...hold(38, -86 - bob * 5, -2.3 + swing * 0.07),
    farHandX: -52 + swing * 14,
    farHandY: -74 - bob * 14,
    nearLegX: 10 + swing * 20,
    nearLegY: -Math.max(0, lift) * 15,
    nearLegTurn: -swing * 1.05,
    farLegX: -8 - swing * 20,
    farLegY: -Math.max(0, -lift) * 15,
    farLegTurn: swing * 1.05,
  }
}

/** The oar goes to the far hand, behind the back, so that the near one is free. */
const stowed: Change = {
  weaponX: -44,
  weaponY: -58,
  weaponTurn: -3.75,
  farHandX: -44,
  farHandY: -58,
}
const drawnBack: Change = {
  ...stowed,
  lean: -0.2,
  tall: 1.05,
  bodyTurn: -0.12,
  nearHandX: -20,
  nearHandY: -118,
  nearLegX: 28,
  nearLegY: -8,
  nearLegTurn: -0.5,
}
/** All of it goes after the hook, as far as the arm is long. */
const castOut: Change = {
  ...stowed,
  lean: 0.2,
  bodyX: 10,
  helmTurn: -0.1,
  nearHandX: 74,
  nearHandY: -84,
  nearLegX: 34,
  nearLegTurn: -0.3,
  farLegX: -30,
  farLegTurn: 0.55,
}
const hauling: Change = {
  ...stowed,
  lean: -0.16,
  bodyX: -6,
  nearHandX: 28,
  nearHandY: -96,
  nearLegX: 30,
  nearLegTurn: -0.4,
  farLegX: -20,
}
/** What somebody looks like who has a foe on the boat, and it kicks. */
const loaded = (time: number): Change => ({
  ...stowed,
  tall: 0.94,
  bodyY: 5,
  helmY: 7 + Math.sin(time * 0.55) * 1.5,
  helmTurn: Math.sin(time * 0.38) * 0.07,
  nearHandX: 40,
  nearHandY: -128 + Math.sin(time * 0.55) * 2,
})
const thrown: Change = {
  ...stowed,
  lean: 0.34,
  tall: 0.92,
  bodyX: 12,
  helmTurn: 0.24,
  helmX: 6,
  nearHandX: 78,
  nearHandY: -96,
  nearLegX: 40,
  nearLegTurn: -0.35,
  farLegX: -32,
  farLegY: -6,
  farLegTurn: 0.8,
}
const THROWN_STEPS = 12
/** Over it on the rope, with the knees up. */
const vaulting = (vy: number): Change => ({
  ...stowed,
  // Clear of the ground as it comes down.
  weaponTurn: -2.75,
  lean: vy < 0 ? 0.3 : -0.16,
  tall: 1.02,
  helmTurn: vy < 0 ? -0.15 : 0.2,
  nearHandX: 52,
  nearHandY: vy < 0 ? -120 : -70,
  nearLegX: 24,
  nearLegY: -20,
  nearLegTurn: -0.9,
  farLegX: -10,
  farLegY: -16,
  farLegTurn: 0.5,
})

/** It whips: at once, and then the tip goes on. */
const whip = (part: number) => 1 - (1 - part) ** 5

const moves: Partial<Moves> = {
  // The boat rocks, as it would on the water.
  idle: (time) => ({
    bodyY: 2 + Math.sin(time * 0.06) * 1.5,
    helmTurn: Math.sin(time * 0.06 - 0.5) * 0.06,
    nearLegX: 18,
    farLegX: -16,
    ...hold(58, -58, -1.08 + Math.sin(time * 0.06 - 1) * 0.03),
    farHandX: -40,
    farHandY: -44,
  }),
  running,
  stride: 165,
  rising: {
    lean: 0.08,
    tall: 1.05,
    ...hold(22, -72, -2.9),
    farHandX: -58,
    farHandY: -54,
    nearLegX: 16,
    nearLegY: -14,
    nearLegTurn: -0.8,
    farLegX: -12,
    farLegTurn: 0.6,
  },
  // One hand on the boat, or it would fly off.
  falling: (time) => ({
    lean: -0.04,
    ...hold(62, -92, -1.35),
    farHandX: -40,
    farHandY: -132,
    nearLegX: 20,
    nearLegY: -8,
    nearLegTurn: -0.35 + Math.sin(time * 0.6) * 0.45,
    farLegX: -18,
    farLegY: -8,
    farLegTurn: 0.35 + Math.sin(time * 0.6) * 0.45,
  }),
  // Head first, like a boat that slides into the water.
  dashing: {
    lean: 0.95,
    tall: 0.86,
    y: -26,
    helmTurn: -0.12,
    ...hold(-30, -62, -3.3),
    farHandX: -40,
    farHandY: -40,
    nearLegX: 6,
    nearLegTurn: 0.35,
    farLegX: -14,
    farLegY: -4,
    farLegTurn: 0.6,
  },
  swings: [
    {
      windup: {
        lean: -0.14,
        tall: 1.05,
        bodyTurn: -0.12,
        helmTurn: -0.06,
        ...holdBoth(-8, -108, -2.7),
        nearLegX: 26,
        nearLegY: -10,
        nearLegTurn: -0.5,
      },
      cuts: [
        {
          lean: 0.18,
          tall: 0.9,
          bodyX: 14,
          bodyTurn: 0.1,
          helmTurn: 0.08,
          ...hold(70, -72, -0.14),
          farHandX: -60,
          farHandY: -96,
          nearLegX: 38,
          nearLegTurn: -0.35,
          farLegX: -28,
          farLegTurn: 0.6,
        },
      ],
      ease: whip,
    },
    {
      windup: {
        lean: -0.06,
        tall: 0.92,
        bodyTurn: -0.14,
        ...holdBoth(-30, -58, -3.3),
      },
      cuts: [
        {
          lean: 0.02,
          tall: 1.08,
          bodyX: 14,
          helmTurn: -0.1,
          ...hold(70, -92, -0.5 - Math.PI * 2),
          farHandX: -50,
          farHandY: -52,
          nearLegX: 28,
          farLegX: -26,
          farLegTurn: 0.4,
        },
      ],
      ease: whip,
    },
  ],
  slammed: {
    bodyY: 13,
    helmY: 8,
    helmTurn: 0.1,
    ...hold(66, -96, Math.PI / 2 - 0.06),
    farHandX: -44,
    farHandY: -120,
    nearLegX: 30,
    nearLegTurn: -0.45,
    farLegX: -28,
    farLegTurn: 0.45,
  },
  // Out with the line, as far as it goes.
  casting: {
    lean: 0.14,
    bodyX: 10,
    ...hold(66, -88, -0.35),
    farHandX: -58,
    farHandY: -96,
  },
  fallen: fallenWith([54, -20, 0], undefined, 0.3),
  // It was this big.
  proud: (time) => {
    const wide = 1 + Math.sin(time * 0.2) * 0.14
    return {
      tall: 1.03,
      helmTurn: -0.1 + Math.sin(time * 0.2) * 0.04,
      ...hold(62 * wide, -92, -1.45),
      farHandX: -62 * wide,
      farHandY: -92,
      nearLegX: 24,
      farLegX: -24,
    }
  },
  // It rows a little, and gets nowhere.
  bored: (time) => {
    const stroke = time * 0.11
    return {
      lean: 0.03 + Math.sin(stroke) * 0.07,
      bodyY: 9,
      helmTurn: Math.sin(stroke - 0.7) * 0.07,
      ...holdBoth(
        30 + Math.cos(stroke) * 16,
        -66 + Math.sin(stroke) * 9,
        2.35 - Math.cos(stroke) * 0.3,
      ),
      nearLegX: 28,
      nearLegTurn: -0.5,
      farLegX: -22,
    }
  },
  boredSteps: 158,
  knack({ hero }, { time, stride }) {
    const { knack } = hero
    if (knack?.of !== "angler") return null
    const { phase, steps, sinceThrow } = knack
    if (hero.move === "knack") {
      if (phase === "reel") return aim("reel", 5, easeOut, hauling)
      return steps <= CAST_WINDUP
        ? aim("draw back", CAST_WINDUP, easeOut, drawnBack)
        : aim("cast", 4, overshoot, castOut)
    }
    if (hero.move !== "free") return null
    if (phase === "vault") return aim("vault", 6, overshoot, vaulting(hero.vy))
    const isRunning = hero.isGrounded && Math.abs(hero.vx) > 1
    if (sinceThrow < THROWN_STEPS) return aim("throw", 4, overshoot, thrown)
    if (phase !== "carry") return null
    return isRunning
      ? aim("lug", 7, swingOver, running(stride), loaded(time))
      : aim("load", 7, swingOver, loaded(time))
  },
}

/** The oar of the boat, which is all that was left with it. */
const oar: Glass = [
  {
    points: [-42, -5, 120, -5, 120, 5, -42, 5],
    colors: [WOOD, "#b0743e"],
    isSharp: true,
    outer: 4.5,
    cut: (x) => Math.floor((x + 42) / 56),
  },
  {
    points: [-52, -9, -37, -10, -37, 10, -52, 9],
    colors: [GOLD],
    outer: 4,
  },
  {
    points: [
      100, -5, 118, -21, 150, -26, 178, -24, 187, -10, 187, 10, 178, 24, 150,
      26, 118, 21, 100, 5,
    ],
    colors: [CREAM, "#ffe6b4"],
    light: 1.15,
    cut: (x, y) => (x > 158 ? 2 : y < 0 ? 0 : 1),
  },
  {
    points: [156, -25, 179, -24, 187, -10, 187, 10, 179, 24, 156, 25],
    colors: [HULL[0]],
    light: 1.15,
    outer: 3.5,
  },
]

/** Someone small from the moat, under an upturned boat. */
export const angler: HeroGlass = {
  moves,
  anatomy: {
    neck: { x: 6, y: -80, turn: 0 },
    hat: { x: 0, y: -50 },
    eyes: { x: 18, y: -30 },
    nearShoulder: { x: 20, y: -74 },
    farShoulder: { x: -20, y: -74 },
    cape: { x: -46, y: -128 },
    hanging: [0.32, 0.16, 0.08, 0.04, 0].map((by) => Math.PI / 2 + by),
  },
  helm: [
    {
      points: [-38, -50, 8, -58, 48, -50, 44, -34, -8, -32, -20, 4, -42, -4],
      colors: [HAIR],
      cut: (x) => (x < -16 ? 0 : 1),
    },
    {
      points: [-24, -44, 10, -54, 44, -44, 50, -22, 38, 2, 10, 10, -16, 2],
      colors: [SKIN],
      light: 1.05,
    },
    { points: oval(38, -18, 9, 8), colors: ["#ff9a6a"], outer: 3.5 },
    ...[-12, -4, -8].map((x, i) => ({
      points: oval(x, -14 + (i % 3) * 5, 2),
      colors: ["#a85a34"],
      outer: 0.5,
    })),
    line([4, -9, 18, -2, 34, -8, 30, 1, 17, 4, 7, 0]),
    { points: [14, -4, 22, -3, 21, 1, 15, 1], colors: ["#fff8ea"], outer: 1 },
  ],
  hat: [
    // The keel, which goes on over the bow.
    {
      points: [
        -64, -46, -58, -56, 28, -62, 66, -46, 92, -16, 104, -12, 96, -2, 78,
        -14, 56, -38, 20, -48, -56, -42,
      ],
      colors: [WOOD],
      isSharp: true,
      outer: 4,
      cut: (x) => Math.floor((x + 70) / 60),
    },
    // Three planks from the stern to the bow, one over the other.
    ...[0, 1, 2].map((i) => ({
      points: [
        -70 + i * 3,
        -34 + i * 16,
        20,
        -50 + i * 16,
        58 + i * 6,
        -36 + i * 12,
        88,
        -8 + i * 3,
        60,
        -14 + i * 9,
        20,
        -28 + i * 15,
        -72 + i * 2,
        -14 + i * 12,
      ],
      colors: [HULL[i % 2]],
      light: 1.05,
      outer: 4,
      cut: (x: number) => Math.floor((x + 80 + i * 26) / 62),
    })),
    {
      points: [-78, 12, -76, -4, 0, 0, 84, -7, 100, -10, 90, 8, 0, 14],
      colors: [CREAM],
      light: 1.15,
      cut: (x) => Math.floor((x + 80) / 44),
    },
    // Where an oar goes.
    { points: oval(4, -8, 8), colors: [GOLD], light: 1.2, outer: 4 },
    // A patch, where it once leaked.
    {
      points: [-40, -34, -18, -40, -14, -20, -36, -15],
      colors: [OILSKIN[0]],
      isSharp: true,
      outer: 3.5,
    },
  ],
  eyes: eyesOf({ apart: 12, across: 9, down: 9 }),
  body: [
    // A striped jersey under a fisher's apron.
    {
      points: [-26, -62, 26, -62, 34, -18, 28, 8, -28, 8, -34, -18],
      colors: [CREAM, NAVY],
      isSharp: true,
      cut: (_, y) => Math.floor((y + 62) / 11),
    },
    {
      points: [-18, -46, 26, -46, 36, -16, 38, 12, -26, 12, -26, -16],
      colors: OILSKIN,
      light: 1.05,
      cut: (_, y) => (y < -18 ? 0 : 1),
    },
    { points: oval(20, -38, 4), colors: [NAVY], outer: 2 },
  ],
  nearArm: armOf("#f4e6c4", SKIN, 0.95),
  farArm: armOf(NAVY, SKIN, 0.95),
  nearLeg: legOf(BOOT, OILSKIN[1]),
  farLeg: legOf("#226648", "#c8ac2c"),
  // The rope that the boat was tied up with, and its float.
  cape: [
    {
      points: [0, -4, 62, -4, 62, 4, 0, 4],
      colors: ["#e8cf9a"],
      isSharp: true,
      outer: 3.5,
      cut: (x) => Math.floor(x / 16),
    },
    {
      points: oval(76, 0, 17, 14),
      colors: [FLOAT, CREAM],
      light: 1.15,
      cut: (x) => (x < 77 ? 0 : 1),
    },
  ],
  weapon: oar,
  weaponLength: 187,
  bladeLight: ["#c8fbff", "#7ae4ee", "#ffffff"],
  ownColors: [HULL[0], OILSKIN[0], CREAM, FLOAT],
}
