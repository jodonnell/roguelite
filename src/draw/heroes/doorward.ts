import type { Run } from "@/src/sim/state"
import type { Glass } from "../glass/paintPart"
import { eyesOf, oval } from "./faces"
import type { HeroGlass } from "./figure"
import { armOf, legOf } from "./limbs"
import {
  type Change,
  fallenWith,
  hold,
  holdBoth,
  type Moves,
  once,
} from "./moves"

const SKIN = "#ffc49a"
const WHISKERS = ["#fbf4e6", "#e8e2dc"]
const COAT = ["#f07a34", "#e06a28"]
const DARK_COAT = "#a8441c"
const BRASS = "#ffcf4a"
const DOOR = ["#3ccfa4", "#2fbd94", "#4fdcb2"]
const FRAME = ["#8a5ac8", "#7a4ab8"]

/** The door goes on so far to each side of the hand that holds it. */
const UNDER = 60
const OVER = 128
const HALF = 54
export const DOOR_UNDER = UNDER

/** Straight up from its foot to here, and round above. */
const SPRING = OVER - HALF

/** An outline of the door, this much smaller all round but at its foot. */
const arch = (less: number, foot: number): number[] => {
  const round = HALF - less
  const corners = [foot, -round, SPRING, -round]
  for (let i = 1; i < 8; i += 1) {
    const turn = -Math.PI / 2 + (i / 8) * Math.PI
    corners.push(SPRING + Math.cos(turn) * round, Math.sin(turn) * round)
  }
  return [...corners, SPRING, round, foot, round]
}

/** It lies along the x axis, with its foot on the left. */
export const door: Glass = [
  {
    points: arch(0, -UNDER),
    colors: FRAME,
    isSharp: true,
    light: 1.05,
    outer: 6,
    cut: (x, y) =>
      x < SPRING
        ? (y < 0 ? 0 : 1) + (x < 6 ? 0 : 2)
        : 4 + Math.floor((Math.atan2(y, x - SPRING) / Math.PI + 0.5) * 5),
  },
  {
    points: arch(12, -UNDER + 5),
    colors: DOOR,
    isSharp: true,
    light: 1.2,
    outer: 4,
    // Planks.
    cut: (x, y) => Math.floor((y + HALF) / 22) + (x < 10 ? 0 : 5),
  },
  // Two bands of brass, from the hinges on.
  ...[-36, 46].map((x) => ({
    points: [x - 7, -46, x + 7, -46, x + 4, 18, x, 28, x - 4, 18],
    colors: [BRASS],
    isSharp: true,
    light: 1.1,
    outer: 3.5,
  })),
  // The peephole, and the lock.
  { points: oval(84, 0, 14), colors: ["#fff2b8"], light: 1.6, outer: 4 },
  { points: oval(4, 30, 10), colors: [BRASS], light: 1.2, outer: 3 },
  { points: oval(4, 30, 3.5), colors: ["#1a1030"], light: 0.3, outer: 0 },
]

/** Bent under it, with the door on his back. */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const bob = Math.abs(lift)
  return {
    lean: 0.16,
    tall: 0.97,
    bodyY: 7 - bob * 8,
    bodyTurn: 0.07 + swing * 0.03,
    helmTurn: -0.12,
    // It comes down a little after he does.
    ...hold(-24, -80 + Math.abs(Math.cos(stride - 0.8)) * 6, -2 + swing * 0.03),
    nearHandX: 8,
    nearHandY: -96,
    farHandX: -40,
    farHandY: -64,
    nearLegX: 10 + swing * 16,
    nearLegY: -Math.max(0, lift) * 13,
    nearLegTurn: -swing * 0.85,
    farLegX: -8 - swing * 16,
    farLegY: -Math.max(0, -lift) * 13,
    farLegTurn: swing * 0.85,
  }
}

/** It is wide, and the air holds it, until it doesn't. */
const slam = (part: number) => 1 - (1 - part) ** 6

const moves: Partial<Moves> = {
  // He stands before his door, as he has for forty years.
  idle: (time) => {
    const breath = Math.sin(time * 0.05)
    return {
      bodyY: breath * 1.6,
      nearLegX: 14,
      farLegX: -14,
      ...hold(-36, -60, -Math.PI / 2 - 0.02),
      nearHandX: 30,
      nearHandY: -42 + breath,
      farHandX: -44,
      farHandY: -60 + breath,
    }
  },
  running,
  stride: 136,
  rising: {
    lean: 0.03,
    tall: 1.03,
    ...holdBoth(-26, -84, -1.95),
    nearLegX: 20,
    nearLegY: -10,
    nearLegTurn: -0.5,
    farLegX: -16,
    farLegTurn: 0.6,
  },
  // He holds it over his head, and it carries him, or so he believes.
  falling: (time) => ({
    lean: Math.sin(time * 0.19) * 0.07,
    ...holdBoth(-6, -196, -0.12 + Math.sin(time * 0.19) * 0.1),
    farHandX: -26,
    farHandY: -128,
    nearHandX: 40,
    nearHandY: -128,
    nearLegX: 16,
    nearLegY: -4,
    nearLegTurn: -0.2 + Math.sin(time * 0.42) * 0.45,
    farLegX: -16,
    farLegY: -6,
    farLegTurn: 0.2 + Math.sin(time * 0.42) * 0.45,
  }),
  // Shoulder to it, and through.
  dashing: {
    lean: 0.24,
    tall: 0.92,
    ...hold(54, -58, -1.5),
    farHandX: 30,
    farHandY: -78,
    nearLegX: -4,
    nearLegY: -4,
    nearLegTurn: 0.8,
    farLegX: -34,
    farLegY: -8,
    farLegTurn: 1.1,
  },
  swings: [
    {
      windup: {
        lean: -0.2,
        tall: 1.06,
        bodyTurn: -0.14,
        ...holdBoth(-12, -128, -2.6),
        nearLegX: 34,
        nearLegY: -10,
        nearLegTurn: -0.5,
      },
      // Flat down on them, like a swatter.
      cuts: [
        {
          lean: 0.18,
          tall: 0.88,
          bodyX: 8,
          bodyY: 5,
          bodyTurn: 0.12,
          ...holdBoth(72, -78, -0.18),
          nearLegX: 42,
          nearLegTurn: -0.4,
          farLegX: -36,
          farLegTurn: 0.5,
        },
      ],
      ease: slam,
    },
    {
      windup: {
        lean: -0.08,
        tall: 0.94,
        bodyX: -10,
        bodyTurn: -0.2,
        ...holdBoth(-30, -78, -3),
        nearLegX: 30,
        nearLegTurn: -0.3,
        farLegX: -34,
      },
      // Then round, as if somebody had slammed it in their faces.
      cuts: [
        {
          lean: 0.06,
          tall: 1.04,
          bodyX: 10,
          ...holdBoth(72, -88, -0.42 - Math.PI * 2),
          nearLegX: 38,
          nearLegTurn: -0.3,
          farLegX: -38,
          farLegY: -4,
          farLegTurn: 0.6,
        },
      ],
      ease: slam,
    },
  ],
  plunging: {
    tall: 1.06,
    nearLegX: 24,
    nearLegY: -26,
    nearLegTurn: -0.9,
    farLegX: -16,
    farLegY: -22,
    farLegTurn: 0.7,
    ...holdBoth(4, -88, Math.PI / 2),
  },
  slammed: {
    bodyY: 10,
    nearLegX: 34,
    nearLegTurn: -0.45,
    farLegX: -32,
    farLegTurn: 0.4,
    ...holdBoth(56, -104, 1.3),
  },
  // Out he comes, with the door flung open before him.
  casting: {
    tall: 1.1,
    lean: -0.06,
    ...hold(58, -84, -1.25),
    farHandX: -62,
    farHandY: -122,
    nearLegX: 28,
    nearLegY: -10,
    nearLegTurn: -0.7,
    farLegX: -24,
    farLegY: -4,
    farLegTurn: 0.6,
  },
  fallen: fallenWith([64, -55, 0], undefined, 0.1),
  // He bows, as to a guest.
  proud: (time) => {
    const bow = once((time - 14) / 56)
    return {
      bodyTurn: 0.34 * bow,
      helmTurn: 0.2 * bow,
      ...hold(-36 + 14 * bow, -60 - 10 * bow, -1.6 - 0.34 * bow),
      nearHandX: 40,
      nearHandY: -74 + 24 * bow,
      farHandX: -48,
      farHandY: -58,
    }
  },
  // He knocks at his own door, and waits to be let in.
  bored: (time) => {
    const isKnocking = time > 16 && time < 58
    const knock = isKnocking ? Math.abs(Math.sin(time * 0.3)) : 0
    const listens = once((time - 60) / 70)
    return {
      bodyX: -4,
      bodyTurn: -0.04 - listens * 0.08,
      helmTurn: -0.14 - listens * 0.16,
      ...hold(-36, -60, -Math.PI / 2 - 0.02),
      nearHandX: 22,
      nearHandY: -44,
      farHandX: -66 + knock * 14,
      farHandY: -104 - knock * 8,
    }
  },
  boredSteps: 134,
}

/** Without the door he is quick, and stands up straight. */
const keyMoves: Partial<Moves> = {
  ...moves,
  idle: (time) => {
    const breath = Math.sin(time * 0.09)
    return {
      bodyY: 3 + breath * 2,
      lean: 0.03,
      nearLegX: 22,
      farLegX: -20,
      ...hold(62, -66 + breath * 2, -0.75 + breath * 0.04),
      farHandX: -48,
      farHandY: -84 + breath * 2,
    }
  },
  running: (stride) => {
    const swing = Math.sin(stride)
    const lift = Math.cos(stride)
    const bob = Math.abs(lift)
    return {
      lean: 0.2,
      bodyY: 2 - bob * 10,
      ...hold(48 - swing * 8, -70 - bob * 4, -2.3 + swing * 0.1),
      farHandX: -44 + swing * 20,
      farHandY: -72 - bob * 8,
      nearLegX: 8 + swing * 18,
      nearLegY: -Math.max(0, lift) * 16,
      nearLegTurn: -swing,
      farLegX: -6 - swing * 18,
      farLegY: -Math.max(0, -lift) * 16,
      farLegTurn: swing,
    }
  },
  stride: 160,
  rising: {
    lean: 0.08,
    ...hold(54, -100, -1.9),
    farHandX: -52,
    farHandY: -64,
    nearLegX: 20,
    nearLegY: -12,
    nearLegTurn: -0.6,
    farLegX: -14,
    farLegTurn: 0.7,
  },
  falling: (time) => ({
    ...hold(62, -92, -1.1),
    farHandX: -56,
    farHandY: -104 + Math.sin(time * 0.4) * 10,
    nearLegX: 18,
    nearLegY: -6,
    nearLegTurn: -0.3 + Math.sin(time * 0.42) * 0.4,
    farLegX: -18,
    farLegY: -8,
    farLegTurn: 0.3 + Math.sin(time * 0.42) * 0.4,
  }),
  dashing: {
    lean: 0.36,
    tall: 0.9,
    ...hold(70, -72, -0.3),
    farHandX: -58,
    farHandY: -70,
    nearLegX: 4,
    nearLegY: -8,
    nearLegTurn: 0.9,
    farLegX: -26,
    farLegY: -12,
    farLegTurn: 1.2,
  },
  swings: [
    {
      windup: {
        lean: -0.08,
        bodyX: -10,
        bodyTurn: -0.1,
        ...hold(-10, -88, -2.7),
      },
      // Straight in, as into a lock.
      cuts: [
        {
          lean: 0.18,
          tall: 0.93,
          bodyX: 22,
          ...hold(84, -76, -0.12),
          farHandX: -66,
          farHandY: -92,
          nearLegX: 48,
          nearLegTurn: -0.35,
          farLegX: -14,
          farLegTurn: 0.8,
        },
      ],
      ease: slam,
    },
    {
      windup: { lean: -0.04, bodyTurn: -0.12, ...hold(-22, -62, -3.3) },
      // And turned, once round.
      cuts: [
        {
          lean: 0.08,
          tall: 1.05,
          bodyX: 20,
          ...hold(84, -94, -0.45 - Math.PI * 2),
          farHandX: -60,
          farHandY: -60,
          nearLegX: 40,
          nearLegTurn: -0.3,
          farLegX: -12,
          farLegTurn: 0.6,
        },
      ],
      ease: slam,
    },
  ],
  plunging: { ...moves.plunging, ...holdBoth(6, -76, Math.PI / 2) },
  slammed: { ...moves.slammed, ...hold(64, -88, 1.35) },
  fallen: fallenWith([50, -33, 0], undefined, 0.1),
  // Turned in the lock, and away.
  casting: { lean: 0.1, ...hold(66, -84, -0.2) },
  // He spins it round a finger.
  proud: (time) => ({
    tall: 1.03,
    helmTurn: -0.1,
    ...hold(60, -98, -1.2 + time * 0.31),
    farHandX: -48,
    farHandY: -54,
  }),
  bored: (time) => ({
    // Where did he leave it?
    helmTurn: Math.sin(time * 0.09) * 0.16,
    bodyY: 3,
    ...hold(58, -58, -0.9),
    farHandX: 6,
    farHandY: -128 + Math.sin(time * 0.4) * 4,
  }),
}

/** What he is with the door and without it. */
const man = {
  anatomy: {
    neck: { x: 6, y: -86, turn: 0 },
    hat: { x: 2, y: -74 },
    eyes: { x: 22, y: -46 },
    nearShoulder: { x: 20, y: -82 },
    farShoulder: { x: -20, y: -82 },
    cape: { x: -14, y: -44 },
    hanging: [0.5, 0.35, 0.3].map((by) => Math.PI / 2 + by),
  },
  helm: [
    // As bald and as long as an egg.
    {
      points: [
        -28, -6, -34, -34, -28, -64, -6, -84, 20, -82, 38, -62, 42, -32, 34, -6,
        4, 4,
      ],
      colors: [SKIN],
      light: 1.1,
    },
    // An ear.
    { points: oval(-14, -36, 7, 9), colors: ["#f0a47c"], outer: 3 },
    // Whiskers that could sweep a floor.
    {
      points: [
        -26, -28, -12, -22, 6, -26, 24, -24, 40, -27, 58, -20, 74, -30, 66, -6,
        48, 2, 32, -8, 16, 4, -8, 10, -30, 8, -48, -6, -46, -24, -36, -16,
      ],
      colors: WHISKERS,
      light: 1.2,
      cut: (x) => Math.floor((x + 50) / 26),
    },
    { points: oval(36, -31, 12, 9), colors: ["#ff9a7a"], light: 1.1, outer: 4 },
    // His brows are of the same make.
    {
      points: [2, -62, 20, -66, 20, -58, 4, -54],
      colors: [WHISKERS[0]],
      light: 1.3,
      outer: 2.5,
    },
    {
      points: [28, -66, 42, -64, 42, -56, 28, -58],
      colors: [WHISKERS[0]],
      light: 1.3,
      outer: 2.5,
    },
  ],
  // A small round cap, on one side.
  hat: [
    {
      points: [-26, 2, -24, -22, 18, -26, 24, -4],
      colors: [DOOR[0], DOOR[1]],
      isSharp: true,
      light: 1.15,
      cut: (x) => (x < 0 ? 0 : 1),
    },
    {
      points: [-28, 4, -28, -5, 25, -11, 26, -2],
      colors: [BRASS],
      isSharp: true,
      outer: 3.5,
    },
    { points: oval(-4, -27, 6), colors: [BRASS], light: 1.2, outer: 3.5 },
  ],
  eyes: eyesOf({ apart: 10, across: 7, down: 8 }),
  body: [
    {
      points: [
        -25, -64, 27, -64, 34, -30, 44, 12, 22, 8, 4, 14, -40, 12, -30, -30,
      ],
      colors: COAT,
      light: 1.05,
      cut: (x, y) => (x < 6 ? 0 : 1) + (y < -26 ? 0 : 2),
    },
    {
      points: [8, -64, 26, -64, 22, -36, 10, -36],
      colors: ["#fff0c8"],
      isSharp: true,
      light: 1.25,
      outer: 3,
    },
    ...[-30, -18, -6].flatMap((y) => [
      { points: oval(12, y, 4), colors: [BRASS], light: 1.2, outer: 2 },
      { points: oval(27, y, 4), colors: [BRASS], light: 1.2, outer: 2 },
    ]),
    // Epaulettes.
    {
      points: [-34, -66, -14, -70, -12, -58, -34, -54],
      colors: [BRASS],
      light: 1.1,
      outer: 3.5,
    },
  ],
  nearArm: armOf(COAT[0], "#fff4dc"),
  farArm: armOf(DARK_COAT, "#d8ccb8"),
  nearLeg: legOf("#3a4468", "#7a4ab8"),
  farLeg: legOf("#2a3250", "#5c3890"),
  // The tails of his coat.
  cape: [
    {
      points: [0, -13, 24, -16, 50, -14, 40, 0, 50, 13, 24, 15, 0, 12],
      colors: [DARK_COAT, "#983c18"],
      isSharp: true,
      cut: (_: number, y: number) => (y < 0 ? 0 : 1),
    },
  ],
  ownColors: [COAT[0], WHISKERS[0], DOOR[0], BRASS],
} satisfies Partial<HeroGlass>

const withKey: HeroGlass = {
  ...man,
  moves: keyMoves,
  weapon: [
    // It is as long as his arm, and he has never lost it.
    {
      points: [6, -6, 89, -6, 89, 6, 6, 6],
      colors: [BRASS, "#ffc030"],
      isSharp: true,
      light: 1.25,
      outer: 4.5,
      cut: (x) => (x < 48 ? 0 : 1),
    },
    {
      points: [
        62, 4, 72, 4, 72, 26, 78, 26, 78, 14, 84, 14, 84, 32, 91, 32, 91, 4,
      ],
      colors: ["#ffdc6a"],
      isSharp: true,
      light: 1.25,
      outer: 4,
    },
    {
      points: oval(-8, 0, 21),
      colors: [BRASS, "#ffb93a"],
      light: 1.2,
      outer: 5,
      cut: (x) => (x < -8 ? 0 : 1),
    },
    { points: oval(-8, 0, 9), colors: [DOOR[0]], light: 1.5, outer: 3.5 },
  ],
  weaponLength: 90,
  bladeLight: ["#fff2b8", "#ffd45a", "#ffffff"],
}

/** The door on his back, for when he has something else in his hands. */
const BACK = { x: -34, y: -46, size: 0.8 }
const doorOnBack: Glass = door.map(({ points, cut, ...pane }) => ({
  ...pane,
  points: points.map((_, i) =>
    i % 2
      ? BACK.y - points[i - 1] * BACK.size
      : BACK.x + points[i + 1] * BACK.size,
  ),
  cut:
    cut &&
    ((x: number, y: number) =>
      cut((BACK.y - y) / BACK.size, (x - BACK.x) / BACK.size)),
}))

const isWithoutDoor = ({ hero }: Run) =>
  hero.knack?.of === "doorward" && !!hero.knack.door

const armed: HeroGlass = {
  ...withKey,
  body: [...doorOnBack, ...man.body],
  other: { glass: withKey, isNow: isWithoutDoor },
}

/** The keeper of the castle's front door, which is all that he saved of it. */
export const doorward: HeroGlass = {
  ...man,
  moves,
  armed,
  other: { glass: withKey, isNow: isWithoutDoor },
  isWeaponAtBack: true,
  weapon: door,
  weaponLength: OVER,
  bladeLight: ["#b8ffe8", "#5fe0ba", "#ffffff"],
}
