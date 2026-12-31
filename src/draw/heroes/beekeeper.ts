import type { Hero } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import type { Shape } from "../glass/paintPart"
import { easeOut, overshoot } from "../pose"
import { eyesOf, line, oval } from "./faces"
import type { HeroGlass } from "./figure"
import { armOf, legOf } from "./limbs"
import {
  aim,
  type Change,
  type Clock,
  fallenWith,
  hold,
  holdBoth,
  type Moves,
  once,
} from "./moves"

const SKIN = "#e89a68"
const HAIR = ["#a8502c", "#944424"]
const STRAW = ["#ffd66a", "#ffc94e", "#ffe08a"]
const VEIL = ["#a8ecd4", "#94dfc6"]
const SMOCK = ["#fff6dc", "#f4ecd0"]
const HIVE = ["#ffa62e", "#ff9318", "#ffb548"]
const LEAF = "#5fae4a"
const GLOVE = "#a8d05a"
const WOOD = "#96643a"
const HONEY = ["#ffb52a", "#ffc94a", "#ff9f1a"]

/** Where the middle of the dipper's head is, and how far it reaches. */
const HEAD_AT = 102
const HEAD_LONG = 31

/** She bustles: her skirts swing one way, and her hive the other. */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const bob = Math.abs(lift)
  return {
    lean: 0.12,
    bodyY: 2 - bob * 8,
    bodyTurn: swing * 0.09,
    helmTurn: -swing * 0.07,
    ...hold(52, -66 - bob * 4, -2.05 + swing * 0.12),
    farHandX: -40 - swing * 14,
    farHandY: -78 - Math.max(0, swing) * 14,
    nearLegX: 12 + swing * 14,
    nearLegY: -Math.max(0, lift) * 12,
    nearLegTurn: -swing * 0.8,
    farLegX: -10 - swing * 14,
    farLegY: -Math.max(0, -lift) * 12,
    farLegTurn: swing * 0.8,
  }
}

const smack = (part: number) => 1 - (1 - part) ** 4.6

const legsOf = (change: Change): Change => {
  const { nearLegX, nearLegY, nearLegTurn } = change
  const { farLegX, farLegY, farLegTurn } = change
  return { nearLegX, nearLegY, nearLegTurn, farLegX, farLegY, farLegTurn }
}

const kicking = (time: number): Change => ({
  nearLegX: 16,
  nearLegY: -8 + Math.sin(time * 0.34) * 5,
  nearLegTurn: -0.2 + Math.sin(time * 0.34) * 0.45,
  farLegX: -14,
  farLegY: -8 - Math.sin(time * 0.34) * 5,
  farLegTurn: 0.2 + Math.sin(time * 0.34) * 0.45,
})

const legsNow = (hero: Hero, { time, stride }: Clock): Change => {
  if (!hero.isGrounded) return kicking(time)
  return Math.abs(hero.vx) > 1
    ? legsOf(running(stride))
    : { nearLegX: 24, nearLegTurn: -0.15, farLegX: -24, farLegTurn: 0.15 }
}

/** The dipper is up at whatever hangs there, and leads it about. */
const conducting = ({ held }: Hero, time: number): Change => {
  const sway = Math.sin(time * 0.2)
  const turn = held.up ? -1.75 : held.down ? -0.35 : -1.25
  return {
    tall: held.up ? 1.08 : held.down ? 0.94 : 1.03,
    lean: -0.08,
    helmTurn: held.down ? 0.02 : -0.22,
    ...hold(58, held.down ? -78 : -120, turn + sway * 0.12),
    farHandX: -52,
    farHandY: -112 + sway * 8,
  }
}

/** They have her by the collar, and she only hangs there. */
const dangling = ({ vx, facing }: Hero, time: number): Change => ({
  lean: Math.max(-0.35, Math.min(0.35, vx * facing * 0.03)),
  tall: 1.07,
  helmTurn: -0.1,
  ...hold(70, -84, -0.7 + Math.sin(time * 0.3) * 0.12),
  farHandX: -46,
  farHandY: -140,
  ...kicking(time),
})

const flinging: Change = {
  lean: 0.2,
  tall: 0.93,
  bodyX: 12,
  bodyTurn: 0.12,
  helmTurn: 0.08,
  ...hold(88, -52, 0.25),
  farHandX: -56,
  farHandY: -100,
}

const byKnack = (run: Run, clock: Clock) => {
  const { hero } = run
  if (hero.knack?.of !== "beekeeper") return null
  const { lift, flung } = hero.knack
  if (hero.move === "knack") {
    return aim("dangling", 5, overshoot, dangling(hero, clock.time))
  }
  if (hero.move !== "free") return null
  const legs = legsNow(hero, clock)
  if (flung) return aim("flinging", 3, easeOut, flinging, legs)
  return lift
    ? aim("conducting", 5, overshoot, conducting(hero, clock.time), legs)
    : null
}

const moves: Partial<Moves> = {
  knack: byKnack,
  idle: (time) => {
    const breath = Math.sin(time * 0.055)
    return {
      bodyY: 1.5 + breath * 1.6,
      // She hums, and sways to it.
      bodyTurn: Math.sin(time * 0.0275) * 0.025,
      helmTurn: -Math.sin(time * 0.0275) * 0.05,
      nearLegX: 17,
      farLegX: -17,
      ...hold(62, -58 + breath, -1.2 + Math.sin(time * 0.055 - 0.7) * 0.03),
      farHandX: -42,
      farHandY: -58 + breath * 1.5,
    }
  },
  running,
  stride: 140,
  rising: {
    lean: 0.06,
    ...hold(58, -104, -1.75),
    farHandX: -56,
    farHandY: -66,
    nearLegX: 18,
    nearLegY: -10,
    nearLegTurn: -0.5,
    farLegX: -14,
    farLegY: -2,
    farLegTurn: 0.6,
  },
  // One hand on her hat, which would fly off by itself.
  falling: (time) => ({
    lean: 0.03 + Math.sin(time * 0.17) * 0.05,
    ...hold(66, -92, -0.95 + Math.sin(time * 0.3) * 0.06),
    farHandX: -48,
    farHandY: -142,
    nearLegX: 20,
    nearLegY: -6,
    nearLegTurn: -0.3 + Math.sin(time * 0.4) * 0.3,
    farLegX: -20,
    farLegY: -8,
    farLegTurn: 0.3 + Math.sin(time * 0.4) * 0.3,
  }),
  // As if a hundred bees had her by the collar.
  dashing: {
    lean: 0.34,
    tall: 0.92,
    y: -14,
    ...hold(-34, -58, -3.4),
    farHandX: 58,
    farHandY: -96,
    nearLegX: -6,
    nearLegY: -10,
    nearLegTurn: 1,
    farLegX: -26,
    farLegY: -16,
    farLegTurn: 1.3,
  },
  swings: [
    {
      windup: {
        lean: -0.12,
        tall: 1.05,
        bodyTurn: -0.12,
        helmTurn: -0.08,
        ...holdBoth(-2, -112, -2.7),
      },
      // Down on its head, like a gong.
      cuts: [
        {
          lean: 0.16,
          tall: 0.92,
          bodyX: 14,
          bodyTurn: 0.1,
          helmTurn: 0.08,
          ...hold(84, -66, -0.1),
          farHandX: -54,
          farHandY: -92,
        },
      ],
      ease: smack,
    },
    {
      windup: {
        lean: -0.06,
        tall: 0.94,
        bodyY: 5,
        bodyTurn: -0.16,
        ...holdBoth(-34, -60, -3.3),
      },
      // Round and up, with honey flying off it.
      cuts: [
        {
          lean: 0.02,
          tall: 1.06,
          bodyX: 12,
          bodyTurn: -0.02,
          helmTurn: -0.1,
          ...hold(82, -94, -0.5 - Math.PI * 2),
          farHandX: -52,
          farHandY: -54,
        },
      ],
      ease: smack,
    },
  ],
  // The dipper sticks to the ground.
  slammed: {
    lean: 0.05,
    bodyY: 12,
    nearLegX: 30,
    nearLegTurn: -0.35,
    farLegX: -30,
    farLegTurn: 0.3,
    ...holdBoth(64, -100, 1.35),
  },
  // Two fingers to her lips.
  casting: {
    tall: 1.05,
    lean: -0.04,
    helmTurn: -0.12,
    ...hold(58, -52, -1.0),
    farHandX: 34,
    farHandY: -112,
  },
  fallen: fallenWith([50, -26, 0.02], undefined, 0.24),
  // A twirl of the dipper, as if she led a band.
  proud: (time) => ({
    tall: 1.03,
    bodyY: -Math.abs(Math.sin(time * 0.16)) * 7,
    helmTurn: -0.12,
    ...hold(56, -118, -1.5 + Math.sin(time * 0.16) * 0.5),
    farHandX: -58,
    farHandY: -70,
  }),
  // She looks around, and then has a lick of it herself.
  bored: (time) => {
    const near = Math.min(1, once((time - 6) / 124) * 2.6)
    const lick = time > 34 && time < 104 ? Math.sin(time * 0.34) : 0
    return {
      bodyY: 2,
      helmTurn: 0.08 * near - lick * 0.07,
      helmX: 3 * near + lick * 2,
      ...hold(62 + 46 * near, -58 + 34 * near, -1.2 - 0.98 * near),
      farHandX: -42,
      farHandY: -58,
    }
  },
  boredSteps: 130,
}

const freckle = (x: number, y: number): Shape => ({
  points: oval(x, y, 2.4),
  colors: ["#b8603a"],
  outer: 0,
})

/** Round, merry and sticky, with a hive on her back and a hat like a plate. */
export const beekeeper: HeroGlass = {
  moves,
  isBoredInFront: true,
  anatomy: {
    neck: { x: 8, y: -84, turn: 0 },
    hat: { x: 6, y: -50 },
    eyes: { x: 20, y: -26 },
    nearShoulder: { x: 26, y: -78 },
    farShoulder: { x: -20, y: -78 },
    cape: { x: -6, y: -96 },
    hanging: [0.95, 0.4, 0.15, 0, -0.1].map((by) => Math.PI / 2 + by),
  },
  helm: [
    // The veil hangs from the brim, all round her head.
    {
      points: [-46, -52, 58, -52, 52, -4, 40, 12, -26, 12, -42, -6],
      colors: VEIL,
      light: 1.05,
      cut: (x) => (x < -22 ? 0 : x < 42 ? 1 : 2),
    },
    {
      points: [
        -24, -46, 10, -52, 40, -46, 45, -24, 34, 0, 10, 7, -14, 0, -25, -22,
      ],
      colors: [SKIN],
      light: 1.15,
    },
    {
      points: [
        -26, -50, 12, -54, 42, -50, 40, -39, 14, -43, -10, -34, -20, -14, -30,
        -20,
      ],
      colors: HAIR,
      outer: 4,
    },
    { points: oval(2, -12, 6, 5), colors: ["#ff8a6a"], outer: 1.5 },
    { points: oval(36, -14, 8, 7), colors: ["#ff9a70"], light: 1.1, outer: 3 },
    freckle(8, -18),
    freckle(-2, -20),
    line([8, -5, 20, -1, 31, -5, 29, 1, 19, 4, 10, 0]),
  ],
  hat: [
    {
      points: [-36, -6, -32, -30, -14, -42, 16, -42, 32, -30, 38, -6],
      colors: STRAW,
      light: 1.1,
      cut: (_, y) => Math.floor((y + 42) / 13),
    },
    {
      points: [-37, -14, 38, -14, 39, -3, -38, -3],
      colors: [LEAF],
      isSharp: true,
      outer: 4,
    },
    {
      points: [-86, 4, -58, -7, 0, -10, 58, -7, 88, 6, 56, 13, 0, 11, -56, 12],
      colors: STRAW,
      light: 1.15,
      cut: (x) => Math.floor((x + 90) / 30),
    },
  ],
  eyes: eyesOf({ apart: 11, across: 7.5, down: 9.5 }),
  body: [
    // The hive, wound like a rope.
    {
      points: [
        -38, 0, -62, -4, -76, -20, -78, -44, -68, -68, -48, -82, -28, -78, -16,
        -40,
      ],
      colors: HIVE,
      light: 1.1,
      cut: (_, y) => Math.floor((y + 90) / 15),
    },
    { points: oval(-60, -34, 7, 8), colors: ["#3a2030"], light: 0.4, outer: 3 },
    {
      points: [
        -22, -64, 24, -64, 36, -34, 52, 4, 40, 15, 0, 18, -38, 14, -42, 2, -30,
        -34,
      ],
      colors: SMOCK,
      light: 1.15,
      cut: (x, y) => (y < -30 ? 0 : 1) + (x < -8 ? 0 : x < 20 ? 2 : 4),
    },
    // The strap that holds the hive.
    {
      points: [14, -66, 26, -62, -20, -18, -30, -28],
      colors: [LEAF],
      isSharp: true,
      outer: 3.5,
    },
    // A pocket, with honey in it.
    {
      points: [12, -22, 36, -22, 38, -2, 25, 5, 12, -1],
      colors: [HONEY[0]],
      light: 1.3,
      outer: 3.5,
    },
  ],
  nearArm: armOf("#fff0cc", GLOVE, 1.1),
  farArm: armOf("#d8cca8", "#86aa44", 1.1),
  nearLeg: legOf("#4f8f5a", "#e8dcc0"),
  farLeg: legOf("#3a6f48", "#c4b898"),
  // Her braid.
  cape: [
    {
      points: [
        0, -8, 14, -15, 28, -9, 42, -15, 56, -8, 68, -12, 84, 0, 68, 11, 56, 8,
        42, 14, 28, 9, 14, 14, 0, 8,
      ],
      colors: HAIR,
      cut: (x) => Math.floor(x / 28),
    },
  ],
  weapon: [
    {
      points: [-34, -5, 78, -5, 78, 5, -34, 5],
      colors: [WOOD],
      isSharp: true,
      outer: 4.5,
      cut: (x) => Math.floor((x + 34) / 56),
    },
    {
      points: oval(HEAD_AT, 0, HEAD_LONG, 28),
      colors: HONEY,
      light: 1.35,
      inner: 4.5,
      // Grooves all round, full of honey.
      cut: (x) => Math.floor((x - HEAD_AT + HEAD_LONG) / 12.5),
    },
  ],
  weaponLength: HEAD_AT + HEAD_LONG,
  bladeLight: ["#ffd45a", "#ffb52a", "#fff0b0"],
  ownColors: [STRAW[0], SMOCK[0], HIVE[0], VEIL[0]],
}
