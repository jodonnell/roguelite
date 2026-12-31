import { isAtFullTilt, isGalloping } from "@/src/sim/heroes/knacks/warhorse"
import type { Glass } from "../glass/paintPart"
import { eyesOf, line, oval } from "./faces"
import type { HeroGlass } from "./figure"
import { easeOut, overshoot, swingOver } from "../pose"
import { aim, type Change, fallenWith, hold, type Moves, once } from "./moves"

const COAT = ["#c8642c", "#b9561f"]
const DARK_COAT = "#8f3f1a"
const CREAM = ["#fff0cc", "#ffe6b4"]
const COBALT = ["#2f62e0", "#2852c8"]
const GOLD = "#ffcf4a"
const STEEL = ["#dcecf8", "#c4d8ea"]
const HOOF = "#4a3440"
const LEATHER = "#7a3f2a"

/** The lance under its arm, and the other hoof out for balance. */
const couched = (y: number, turn: number): Change => ({
  ...hold(44, y, turn),
  farHandX: -52,
  farHandY: -92,
})

/** It trots on its hind legs, knees high and nose up, as on parade. */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const bob = Math.abs(lift)
  return {
    lean: 0.1,
    bodyY: 4 - bob * 12,
    bodyTurn: swing * 0.04,
    helmX: Math.sin(stride * 2) * 4,
    helmTurn: -0.06 + Math.sin(stride * 2 - 0.6) * 0.09,
    ...hold(56, -72 - bob * 4, -0.92 + swing * 0.06),
    farHandX: -34 + swing * 16,
    farHandY: -84 - bob * 8,
    nearLegX: 14 + swing * 16,
    nearLegY: -Math.max(0, lift) * 22,
    nearLegTurn: -swing * 0.7 - Math.max(0, lift) * 0.4,
    farLegX: -12 - swing * 16,
    farLegY: -Math.max(0, -lift) * 22,
    farLegTurn: swing * 0.7 - Math.max(0, -lift) * 0.4,
  }
}

/**
 * Nose down and lance level: both forelegs reach out, and then both are under it.
 * At full tilt it lies even lower.
 */
const galloping = (stride: number, low: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const lean = 0.3 + low * 0.1
  return {
    lean,
    tall: 0.96 + lift * 0.05,
    y: -Math.max(0, lift) * 16,
    bodyX: 6,
    bodyTurn: 0.04,
    helmX: 5 + swing * 4,
    helmTurn: -0.16 + swing * 0.08,
    // The lance stays level, whatever goes on under it.
    ...hold(50, -66, -lean - 0.04),
    farHandX: 40 + swing * 12,
    farHandY: -86,
    nearLegX: 14 + swing * 24,
    nearLegY: -8 - Math.max(0, lift) * 10,
    nearLegTurn: -swing * 1.15,
    farLegX: -8 + swing * 22,
    farLegY: -6 - Math.max(0, lift) * 8,
    farLegTurn: 0.3 - swing * 1.15,
  }
}
/** It stands on its hind legs and strikes the air with the others. */
const rearing = (time: number): Change => {
  const paw = Math.sin(time * 0.8)
  return {
    lean: -0.42,
    tall: 1.1,
    helmTurn: -0.1,
    helmY: -4,
    ...hold(48 + paw * 8, -122 - paw * 8, -0.7),
    farHandX: 56 - paw * 8,
    farHandY: -108 + paw * 10,
    nearLegX: 24,
    nearLegTurn: 0.35,
    farLegX: -14,
    farLegTurn: 0.45,
  }
}
/** It already looks the other way, and slides on with its hooves dug in. */
const wheeling: Change = {
  lean: 0.44,
  tall: 0.86,
  bodyY: 8,
  helmTurn: -0.3,
  ...hold(48, -76, -0.5),
  farHandX: 30,
  farHandY: -98,
  nearLegX: 6,
  nearLegTurn: 0.7,
  farLegX: -34,
  farLegTurn: 0.95,
}
/** On its hind parts, with all four in the air. */
const stumbling: Change = {
  lean: -0.52,
  tall: 0.9,
  bodyY: 10,
  helmTurn: 0.3,
  ...hold(56, -96, -1.3),
  farHandX: 46,
  farHandY: -118,
  nearLegX: 34,
  nearLegY: -10,
  nearLegTurn: -1.2,
  farLegX: 6,
  farLegY: -6,
  farLegTurn: -0.8,
}

/** Nearly there at once, and then it leans on it. */
const ram = (part: number) => 1 - (1 - part) ** 5

const moves: Partial<Moves> = {
  // It dozes on its feet, and nods.
  idle: (time) => {
    const breath = Math.sin(time * 0.05)
    return {
      bodyY: 2 + breath * 2,
      helmY: breath * 1.5,
      helmTurn: 0.02 + Math.sin(time * 0.05 - 0.9) * 0.05,
      nearLegX: 24,
      farLegX: -24,
      ...hold(68, -62 + breath, -1.2 + breath * 0.015),
      farHandX: -56,
      farHandY: -50 + breath * 1.5,
    }
  },
  running,
  stride: 170,
  // As over a fence: forelegs tucked in, and the lance along its back.
  rising: {
    lean: -0.16,
    helmTurn: 0.1,
    ...hold(52, -92, -0.75),
    farHandX: 40,
    farHandY: -96,
    nearLegX: 12,
    nearLegY: 0,
    nearLegTurn: 0.6,
    farLegX: -14,
    farLegTurn: 0.95,
  },
  falling: (time) => ({
    lean: 0.1,
    helmTurn: -0.14,
    ...hold(60, -98, -1.05),
    farHandX: -62,
    farHandY: -110 + Math.sin(time * 0.5) * 8,
    nearLegX: 30,
    nearLegY: -10,
    nearLegTurn: -0.7 + Math.sin(time * 0.5) * 0.25,
    farLegX: -20,
    farLegY: -8,
    farLegTurn: 0.35 + Math.sin(time * 0.5) * 0.25,
  }),
  dashing: {
    lean: 0.5,
    tall: 0.86,
    helmTurn: -0.35,
    ...couched(-70, -0.5),
    nearLegX: 4,
    nearLegY: -10,
    nearLegTurn: 1,
    farLegX: -22,
    farLegY: -12,
    farLegTurn: 1.35,
  },
  swings: [
    {
      // Up on its hocks, with the lance far back.
      windup: {
        lean: -0.2,
        tall: 1.06,
        bodyX: -10,
        helmTurn: 0.12,
        ...hold(-14, -108, -2.7),
        farHandX: 44,
        farHandY: -112,
        nearLegX: 34,
        nearLegY: -20,
        nearLegTurn: -0.9,
      },
      cuts: [
        {
          lean: 0.2,
          tall: 0.92,
          bodyX: 16,
          bodyY: 5,
          helmTurn: -0.12,
          ...hold(66, -70, -0.2),
          farHandX: -64,
          farHandY: -92,
          nearLegX: 50,
          nearLegTurn: -0.35,
          farLegX: -34,
          farLegTurn: 0.7,
        },
      ],
      ease: ram,
    },
    {
      windup: {
        lean: -0.08,
        tall: 0.93,
        bodyX: -10,
        bodyTurn: -0.14,
        helmTurn: 0.08,
        ...hold(-32, -64, -3.2),
        farHandX: 36,
        farHandY: -80,
      },
      // And it tosses its head as the lance goes up.
      cuts: [
        {
          lean: 0.06,
          tall: 1.05,
          bodyX: 18,
          helmTurn: -0.24,
          ...hold(68, -88, -0.46 - Math.PI * 2),
          farHandX: -58,
          farHandY: -60,
          nearLegX: 40,
          nearLegTurn: -0.3,
          farLegX: -28,
          farLegTurn: 0.5,
        },
      ],
      ease: ram,
    },
  ],
  slammed: {
    lean: 0.06,
    bodyY: 13,
    helmTurn: 0.12,
    nearLegX: 36,
    nearLegTurn: -0.45,
    farLegX: -34,
    farLegTurn: 0.4,
    ...hold(72, -104, Math.PI / 2 - 0.05),
    farHandX: -60,
    farHandY: -96,
  },
  // It puts its nose in the air, and paws at it.
  casting: {
    lean: -0.2,
    tall: 1.08,
    helmTurn: -0.3,
    ...hold(54, -108, -0.9),
    farHandX: 52,
    farHandY: -120,
    nearLegX: 26,
    nearLegY: -14,
    nearLegTurn: -0.8,
  },
  fallen: fallenWith([52, -29, 0.02], undefined, 0.2),
  // Up on its hind legs, more than it is anyway, with both hooves going.
  proud: (time) => {
    const paw = Math.sin(time * 0.42)
    return {
      lean: -0.24 * once((time + 14) / 100),
      tall: 1.05,
      helmTurn: -0.28,
      ...hold(50 + paw * 6, -120 - paw * 8, -1.2 + paw * 0.1),
      farHandX: 50 - paw * 6,
      farHandY: -116 + paw * 8,
      nearLegX: 26,
      farLegX: -20,
    }
  },
  // It scrapes the floor with a hoof, and looks round for its rider.
  bored: (time) => {
    const isScraping = time < 78
    const scrape = isScraping ? Math.sin(time * 0.24) : 0
    const looks = isScraping ? 0 : once((time - 78) / 62)
    return {
      bodyY: 4,
      helmX: -looks * 10,
      helmTurn: isScraping ? 0.24 + scrape * 0.04 : -looks * 0.34,
      nearLegX: 24 - scrape * 13,
      nearLegY: -Math.max(0, Math.cos(time * 0.24)) * (isScraping ? 11 : 0),
      nearLegTurn: scrape * 0.45,
      ...hold(68, -62, -1.2),
      farHandX: -56 - looks * 6,
      farHandY: -50 - looks * 44,
    }
  },
  boredSteps: 140,
  knack({ hero }, { time, stride }) {
    const { knack } = hero
    if (knack?.of !== "warhorse") return null
    if (hero.move === "knack") {
      if (knack.phase === "rear") {
        return aim("rear", 9, overshoot, rearing(time))
      }
      return knack.phase === "wheel"
        ? aim("wheel", 5, easeOut, wheeling)
        : aim("stumble", 7, overshoot, stumbling)
    }
    if (!isGalloping(knack) || hero.move !== "free") return null
    // In the air it stretches out, as over a fence.
    const at = hero.isGrounded ? stride : Math.PI / 2
    return aim(
      "gallop",
      7,
      swingOver,
      galloping(at, isAtFullTilt(knack) ? 1 : 0),
    )
  },
}

/** A leg with a tuft of cream over a dark hoof. */
const legOf = (coat: string): Glass => [
  { points: [-13, -10, 13, -10, 13, 16, -12, 16], colors: [coat] },
  {
    points: [-15, 28, 17, 28, 24, 41, -16, 41],
    colors: [HOOF],
    isSharp: true,
    outer: 5,
  },
  {
    points: [-17, 10, 17, 10, 22, 29, 12, 26, 4, 32, -4, 26, -12, 31, -18, 24],
    colors: CREAM,
    isSharp: true,
    outer: 4,
  },
]
const armOf = (coat: string): Glass => [
  {
    points: [-12, -14, 14, -15, 40, -10, 40, 10, 14, 15, -12, 14],
    colors: [coat],
    cut: (x) => (x < 16 ? 0 : 1),
  },
  {
    points: [38, -11, 56, -14, 61, 0, 56, 14, 38, 11],
    colors: [HOOF],
    isSharp: true,
  },
]

/** A knight's horse on its hind legs, with all that the knight left behind. */
export const warhorse: HeroGlass = {
  moves,
  isArmInFront: true,
  anatomy: {
    scale: 0.71,
    neck: { x: 2, y: -82, turn: 0 },
    hat: { x: -8, y: -92 },
    eyes: { x: 22, y: -62 },
    nearShoulder: { x: 26, y: -72 },
    farShoulder: { x: -22, y: -76 },
    cape: { x: -40, y: -52 },
    hanging: [1.25, 0.8, 0.45, 0.2, 0.05].map((by) => Math.PI / 2 + by),
  },
  helm: [
    // The mane, in tufts down its neck.
    {
      points: [
        -4, -100, -30, -98, -44, -84, -40, -78, -58, -62, -50, -55, -64, -36,
        -53, -32, -62, -8, -34, 8, -12, -20,
      ],
      colors: CREAM,
      isSharp: true,
      cut: (_, y) => Math.floor((y + 104) / 24),
    },
    // The far ear, and the near one behind the helmet.
    {
      points: [16, -86, 32, -124, 40, -82],
      colors: [DARK_COAT],
      isSharp: true,
    },
    // Neck, cheek and the long nose.
    {
      points: [
        -32, 8, -40, -34, -30, -76, -6, -96, 26, -92, 50, -66, 74, -46, 82, -24,
        70, -8, 44, -8, 30, 6, 6, 14,
      ],
      colors: COAT,
      cut: (x, y) => (y > -22 && x < 34 ? 0 : x < -6 ? 1 : 2),
    },
    // A pale muzzle, and a blaze up to between the eyes.
    {
      points: [48, -56, 70, -50, 86, -34, 88, -14, 72, -2, 52, -6, 46, -28],
      colors: [CREAM[0]],
      light: 1.1,
    },
    { points: oval(76, -32, 4, 5), colors: [HOOF], light: 0.4, outer: 2 },
    line([52, -14, 66, -11, 80, -17, 67, -7]),
    {
      points: [-34, -70, -46, -110, -20, -104, -10, -88],
      colors: COAT,
      isSharp: true,
    },
  ],
  // The knight's helmet, which is far too small, with its visor up.
  hat: [
    {
      points: [
        6, -32, -4, -54, -24, -64, -48, -56, -62, -34, -46, -42, -36, -36, -20,
        -40, -10, -28,
      ],
      colors: COBALT,
      cut: (x) => (x < -34 ? 0 : 1),
    },
    {
      points: [-20, 4, -20, -18, -6, -32, 14, -32, 30, -18, 32, 4, 6, 0],
      colors: STEEL,
      light: 1.05,
      cut: (x) => (x < 4 ? 0 : 1),
    },
    {
      points: [12, -10, 34, -26, 44, -16, 32, -2],
      colors: [GOLD],
      isSharp: true,
      outer: 4,
    },
  ],
  eyes: eyesOf({ apart: 11, across: 9, down: 11 }),
  body: [
    // An empty saddle on its back.
    {
      points: [-30, -66, -54, -72, -62, -58, -52, -48, -56, -30, -38, -22],
      colors: [LEATHER],
      light: 1.1,
    },
    // A cloth in the knight's colors.
    {
      points: [
        -34, -70, 30, -70, 46, -44, 50, 2, 38, 14, 24, 3, 12, 15, -2, 4, -14,
        15, -26, 3, -40, 12, -46, -14, -44, -46,
      ],
      colors: COBALT,
      cut: (x) => (x < 2 ? 0 : 1),
    },
    {
      points: [2, -68, 30, -69, 46, -44, 48, -30, 2, -30],
      colors: [CREAM[0]],
      light: 1.1,
      outer: 3,
    },
    {
      points: [-44, -30, 2, -30, 2, 6, -14, 13, -26, 3, -40, 11, -45, -12],
      colors: [CREAM[1]],
      light: 1.1,
      outer: 3,
    },
    // Its own shoe is its arms.
    {
      points: [
        10, -6, 6, -24, 16, -40, 32, -40, 42, -24, 38, -6, 29, -7, 32, -22, 27,
        -30, 21, -30, 16, -22, 19, -7,
      ],
      colors: [GOLD],
      light: 1.2,
      outer: 3.5,
    },
  ],
  nearArm: armOf(COAT[0]),
  farArm: armOf(DARK_COAT),
  nearLeg: legOf(COAT[0]),
  farLeg: legOf(DARK_COAT),
  // A tail that has been combed for a tournament.
  cape: [
    {
      points: [
        0, -8, 24, -17, 52, -22, 84, -18, 106, -4, 92, 0, 104, 14, 78, 16, 50,
        22, 22, 14, 0, 8,
      ],
      colors: CREAM,
      cut: (x, y) => Math.floor((x + Math.abs(y) * 0.6) / 36),
    },
  ],
  weapon: [
    {
      points: [-58, -9, -20, -6, 24, -10, 24, 10, -20, 6, -58, 9],
      colors: [LEATHER],
      isSharp: true,
      outer: 4.5,
    },
    {
      points: [30, -13, 186, -6, 186, 6, 30, 13],
      colors: [COBALT[0], CREAM[0]],
      isSharp: true,
      light: 1.15,
      inner: 3,
      // It is striped like a pole at a fair.
      cut: (x, y) => Math.floor((x + y * 0.9) / 21),
    },
    {
      points: [
        182, -11, 196, -16, 204, -12, 198, -4, 208, 0, 198, 4, 204, 12, 196, 16,
        182, 11,
      ],
      colors: STEEL,
      isSharp: true,
      light: 1.3,
      outer: 4,
    },
    {
      points: [12, 0, 18, -26, 34, -32, 42, 0, 34, 32, 18, 26],
      colors: [GOLD, "#e39a35"],
      light: 1.05,
      cut: (_, y) => Math.floor((y + 32) / 22),
    },
  ],
  weaponLength: 205,
  bladeLight: ["#dbe8ff", "#8fb4ff", "#fff0cc"],
  ownColors: [COBALT[0], CREAM[0], COAT[0], GOLD],
}
