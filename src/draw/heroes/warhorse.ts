import {
  GALLOP_PACE,
  isGalloping,
  STAMP_AT,
} from "@/src/sim/heroes/knacks/warhorse"
import { isKicking } from "@/src/sim/heroes/styles/warhorse"
import { along, between, line, round, spot, wash } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import type { HeroGlass } from "./figure"
import { smooth } from "../between"
import { easeOut, overshoot, swingOver } from "../pose"
import {
  COAT,
  DARK_COAT,
  COAT_DEEP,
  COAT_LIGHT,
  CREAM,
  CREAM_DEEP,
  CREAM_LIGHT,
  COBALT,
  COBALT_DEEP,
  COBALT_LIGHT,
  GOLD,
  STEEL,
  STEEL_LIGHT,
  HOOF,
  EYE,
} from "./warhorseColors"
import { onFour } from "./warhorseOnFour"
import { aim, type Change, fallenWith, hold, type Moves, once } from "./moves"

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

/** It stands on its hind legs and strikes the air with the others. */
const rearing = (time: number): Change => {
  const paw = Math.sin(time * 0.8)
  return {
    lean: -0.42,
    tall: 1.1,
    helmTurn: -0.1,
    helmY: -4,
    // Both low enough to leave its face free.
    ...hold(66 + paw * 8, -72 - paw * 8, -0.7),
    farHandX: 72 - paw * 8,
    farHandY: -58 + paw * 10,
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
/** Off it hops, and both forehooves say what it thinks of that. */
const shying: Change = {
  lean: -0.3,
  tall: 1.04,
  helmTurn: 0.12,
  helmX: -8,
  ...hold(70, -92, -0.95),
  farHandX: 74,
  farHandY: -74,
  nearLegX: 34,
  nearLegY: -14,
  nearLegTurn: -0.9,
  farLegX: -6,
  farLegY: -4,
  farLegTurn: -0.3,
}
/** All hooves against it, and yet it goes on. */
const skidding = (time: number): Change => ({
  lean: -0.3,
  tall: 0.88,
  bodyY: 8,
  helmTurn: -0.2 + Math.sin(time * 1.1) * 0.04,
  helmX: -6,
  ...hold(56, -92, -0.9),
  farHandX: -50,
  farHandY: -104,
  nearLegX: 40,
  nearLegTurn: -0.5,
  farLegX: 8,
  farLegTurn: -0.4,
})
/** All that it weighs is on the floor at once, and its nose nearly too. */
const stamping: Change = {
  lean: 0.3,
  tall: 0.78,
  bodyY: 14,
  helmTurn: 0.2,
  helmY: 6,
  ...hold(64, -44, -0.2),
  farHandX: 66,
  farHandY: -22,
  nearLegX: 36,
  nearLegTurn: -0.3,
  farLegX: -36,
  farLegTurn: 0.35,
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

/** Down on its forehooves, with its tail to them, and both hind legs drawn up. */
const drawnUp: Change = {
  lean: 0.3,
  tall: 0.88,
  bodyY: 8,
  helmX: -4,
  helmTurn: -0.34,
  ...hold(52, -54, -0.32),
  farHandX: 58,
  farHandY: -36,
  nearLegX: 26,
  nearLegY: -16,
  nearLegTurn: -0.5,
  farLegX: 6,
  farLegY: -10,
  farLegTurn: -0.3,
}
/** And out they go, both at once, as far as they get. */
const kickedOut: Change = {
  lean: 0.86,
  tall: 1.1,
  y: -30,
  helmX: 6,
  helmTurn: -0.5,
  ...hold(62, -34, -0.86),
  farHandX: 66,
  farHandY: -20,
  nearLegX: -78,
  nearLegY: -44,
  nearLegTurn: 1.35,
  farLegX: -88,
  farLegY: -16,
  farLegTurn: 1.15,
}

const KNEELS_FROM = 140
const KNEELS_FOR = 150
/** Down on one knee, with its neck bent and one eye on where he ought to be. */
const kneeling = (time: number): Change => {
  const down = smooth(time / 30) * (1 - smooth((time - 118) / 30))
  // It waits, looks again, and then lets its head hang.
  const looks = once((time - 40) / 44)
  const sighs = smooth((time - 84) / 16) * (1 - smooth((time - 118) / 30))
  return {
    lean: 0.2 * down,
    bodyY: 2 + 22 * down,
    helmX: -looks * 10,
    helmY: 5 * down + 5 * sighs,
    helmTurn: 0.02 + 0.12 * down - looks * 0.46 + sighs * 0.2,
    nearLegX: 24 + 14 * down,
    nearLegTurn: -0.95 * down,
    farLegX: -24 - 10 * down,
    farLegTurn: 0.5 * down,
    ...hold(68, -62 - 18 * down, -1.2 - 0.12 * down),
    farHandX: -56 + 12 * down,
    farHandY: -50 + 4 * down,
  }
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
    helmTurn: 0.04,
    ...hold(70, -66, -0.75),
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
    ...hold(72, -66, -1.05),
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
  // It rears, and has the lance go up with it.
  highSwing: {
    windup: {
      lean: 0.14,
      tall: 0.88,
      bodyY: 12,
      helmTurn: 0.2,
      ...hold(28, -46, -1.2),
      farHandX: 48,
      farHandY: -40,
      nearLegX: 30,
      nearLegTurn: -0.4,
      farLegX: -30,
      farLegTurn: 0.4,
    },
    cuts: [
      {
        lean: -0.2,
        tall: 1.16,
        bodyX: 20,
        helmTurn: 0.06,
        ...hold(14, -132, -1.4),
        farHandX: 58,
        farHandY: -112,
        nearLegX: 10,
        nearLegTurn: 0.3,
        farLegX: -26,
        farLegTurn: 0.5,
      },
    ],
    ease: ram,
  },
  swingOf: (run) =>
    isKicking(run) ? { windup: drawnUp, cuts: [kickedOut], ease: ram } : null,
  isTurned: isKicking,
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
      // Low enough to leave its face free.
      ...hold(74 + paw * 7, -66 - paw * 9, -1.2 + paw * 0.1),
      farHandX: 76 - paw * 7,
      farHandY: -62 + paw * 9,
      nearLegX: 26,
      farLegX: -20,
    }
  },
  // It prances from one leg to the other, and throws its head about.
  cheering: (time) => {
    const prance = Math.sin(time * 0.15)
    const hop = Math.abs(prance)
    return {
      y: -hop * 20,
      lean: -0.14,
      tall: 0.97 + hop * 0.08,
      helmTurn: -0.16 + Math.sin(time * 0.3 - 0.6) * 0.12,
      ...hold(74, -66 - prance * 8, -1.25),
      farHandX: 74,
      farHandY: -62 + prance * 8,
      nearLegX: 24,
      nearLegY: -Math.max(0, prance) * 16,
      nearLegTurn: -Math.max(0, prance) * 0.6,
      farLegX: -22,
      farLegY: -Math.max(0, -prance) * 16,
      farLegTurn: -Math.max(0, -prance) * 0.6,
    }
  },
  // It shies: its head goes up and away from it, and all hooves are against it.
  hurt: {
    lean: -0.36,
    tall: 1.05,
    bodyX: -8,
    helmX: -12,
    helmY: -4,
    helmTurn: -0.42,
    ...hold(70, -64, -0.95),
    farHandX: 62,
    farHandY: -52,
    nearLegX: 36,
    nearLegY: -8,
    nearLegTurn: -0.8,
    farLegX: -2,
    farLegTurn: -0.3,
  },
  // It scrapes the floor with a hoof, looks round for its rider, and kneels, so that he
  // can get on. Nobody does.
  bored: (time) => {
    if (time >= KNEELS_FROM) return kneeling(time - KNEELS_FROM)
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
  boredSteps: KNEELS_FROM + KNEELS_FOR,
  knack({ hero }, { time, stride }) {
    const { knack } = hero
    if (knack?.of !== "warhorse") return null
    if (hero.move === "knack" || hero.move === "dash") {
      if (knack.phase === "rear") {
        return aim("rear", 9, overshoot, rearing(time))
      }
      if (knack.phase === "stamp") {
        return knack.steps < STAMP_AT
          ? aim("digIn", STAMP_AT, easeOut, rearing(time))
          : aim("stamp", 3, overshoot, stamping)
      }
      if (knack.phase === "shy") return aim("shy", 4, overshoot, shying)
      return knack.phase === "wheel"
        ? aim("wheel", 5, easeOut, wheeling)
        : aim("stumble", 7, overshoot, stumbling)
    }
    if (hero.move !== "free") return null
    if (knack.isSliding && hero.isGrounded) {
      return aim("skid", 4, easeOut, skidding(time))
    }
    if (!isGalloping(knack)) {
      // The faster it gets, the lower come its nose and its lance.
      const near = (knack.pace - 1) / (GALLOP_PACE - 1)
      if (near <= 0 || !hero.isGrounded) return null
      const slow = running(stride)
      return aim("trot", 5, swingOver, slow, {
        lean: 0.1 + near * 0.16,
        helmTurn: (slow.helmTurn ?? 0) - near * 0.1,
        ...hold(56 - near * 4, -72, -0.92 + near * 0.55),
      })
    }
    // It is on all four then, which is another picture of it.
    return null
  },
}

/** A leg with a tuft of cream over a dark hoof. */
const legOf = (coat: string): Glass => [
  {
    points: [-14, -10, 14, -10, 14, 18, -13, 18],
    colors: [coat],
    outer: 4.5,
    painted: { deep: COAT_DEEP, high: COAT_LIGHT },
  },
  {
    points: [-15, 27, 18, 27, 26, 41, -17, 41],
    colors: [HOOF],
    isSharp: true,
    outer: 4.5,
    painted: {
      high: "#c89ae8",
      strokes: [line([-14, 35, 22, 35], 2, { strength: 0.6 })],
    },
  },
  {
    points: [
      -17, 9, 0, 6, 17, 9, 24, 27, 15, 25, 7, 33, -2, 26, -12, 32, -20, 24,
    ],
    colors: [CREAM],
    outer: 4,
    painted: {
      deep: CREAM_DEEP,
      high: CREAM_LIGHT,
      strokes: between([-12, 12, -15, 27], [14, 12, 18, 25], 4, (points) =>
        line(points, 2, { strength: 0.55 }),
      ),
    },
  },
]
const armOf = (coat: string): Glass => [
  {
    points: [38, -12, 52, -15, 62, -8, 62, 8, 52, 15, 38, 12],
    colors: [HOOF],
    outer: 4.5,
    painted: { high: "#c89ae8" },
  },
  {
    points: [
      -12, -14, 14, -16, 32, -11, 44, -13, 44, 13, 32, 11, 14, 16, -12, 14,
    ],
    colors: [coat],
    outer: 4.5,
    painted: {
      deep: COAT_DEEP,
      high: COAT_LIGHT,
      strokes: [
        line([36, -11, 34, 0, 36, 11], 2.2, { strength: 0.6 }),
        line([8, 11, 22, 8, 32, 9], 2, { strength: 0.45 }),
      ],
    },
  },
]

const eyesIn = (look: Look): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 11,
        y: 0,
        size: side < 0 ? 7.2 : 6.6,
        color: EYE,
        high: "#c8f8ff",
        inward: side < 0 ? 1 : -1,
      },
      look,
    ),
  )

const MANE = [
  [-8, -100, -30, -100, -48, -84, -64, -58, -70, -28, -68, 4],
  [-6, -90, -18, -80, -28, -62, -34, -36, -38, -12, -44, 12],
] as const

/** The head of a chess piece, that has had enough of being moved. */
const head: Glass = [
  {
    // The far ear.
    points: [14, -90, 22, -114, 34, -126, 42, -108, 42, -86],
    colors: [DARK_COAT],
    outer: 4.5,
    painted: { deep: COAT_DEEP, high: COAT_LIGHT },
  },
  {
    // One arch, from the breast up over the poll and down to the nose.
    points: [
      -36, 12, -44, -28, -36, -70, -14, -97, 18, -100, 44, -82, 66, -58, 84,
      -40, 91, -20, 82, -4, 62, 1, 44, -6, 34, -10, 30, 4, 10, 17, -14, 18,
    ],
    colors: [COAT],
    light: 1.08,
    outer: 5.5,
    painted: {
      deep: COAT_DEEP,
      high: COAT_LIGHT,
      round: 34,
      hatch: 0.12,
      grain: 1.1,
      strokes: [
        // The jaw is round, and the neck goes in under it.
        wash([34, -8, 22, -12, 10, -22, 6, -38], 7, 0.3),
        line([33, -9, 20, -14, 9, -26, 7, -40], 2.6, { strength: 0.75 }),
        ...between(
          [-32, -40, -26, -10, -12, 12],
          [-12, -46, -6, -14, 12, 8],
          3,
          (points) => line(points, 2, { strength: 0.35 }),
        ),
        wash([-2, -8, 8, 0, 14, 8], 9, 0.35, "light"),
        // A pale nose, soft enough to be patted, though nobody dares.
        wash([64, -38, 78, -26, 80, -14], 24, 0.85, CREAM),
        line([90, -14, 76, -9, 62, -10, 54, -14], 2.8, { strength: 0.9 }),
        line([54, -14, 51, -18], 2, { strength: 0.7 }),
        spot(round(80, -28, 3.6, 5), "#4a1a40", { strength: 0.9 }),
      ],
    },
  },
  {
    // The mane is one great wave.
    points: [
      ...MANE[0],
      -58,
      14,
      -50,
      8,
      -40,
      16,
      -32,
      4,
      -34,
      -30,
      -26,
      -60,
      -10,
      -82,
      6,
      -92,
    ],
    colors: [CREAM],
    light: 1.12,
    outer: 5,
    painted: {
      deep: CREAM_DEEP,
      high: CREAM_LIGHT,
      round: 16,
      hatch: 0.1,
      strokes: [
        ...between([...MANE[0]], [...MANE[1]], 5, (points, i) =>
          line(points, i % 2 ? 2.8 : 1.8, { strength: 0.6 }),
        ),
        wash([-22, -94, -42, -78, -56, -54], 7, 0.4, "light"),
      ],
    },
  },
  {
    // The plate from its brow to its nose. It was made for a smaller horse.
    points: [
      4, -92, 16, -103, 32, -98, 50, -80, 68, -60, 78, -46, 70, -38, 56, -44,
      46, -40, 28, -38, 8, -44, 0, -64,
    ],
    colors: [STEEL],
    light: 1.1,
    outer: 4.5,
    painted: {
      deep: "#34246a",
      high: STEEL_LIGHT,
      round: 12,
      strokes: [
        line([26, -98, 40, -86, 60, -62, 74, -45], 2.4, { strength: 0.7 }),
        ...along([8, -48, 28, -42, 46, -44, 66, -42], 4, (x, y) =>
          spot(round(x, y, 1.9), GOLD),
        ),
      ],
    },
  },
  {
    points: [
      6, -76, 24, -82, 42, -76, 50, -63, 42, -51, 24, -48, 9, -52, 3, -64,
    ],
    colors: ["#1c1450"],
    light: 0.6,
    outer: 3.4,
    painted: { high: "#4a4aa8" },
  },
  {
    // The near ear, which is never still.
    points: [-24, -84, -30, -108, -26, -124, -10, -112, 2, -92, -6, -84],
    colors: [COAT],
    outer: 4.5,
    painted: {
      deep: COAT_DEEP,
      high: COAT_LIGHT,
      strokes: [wash([-22, -112, -16, -98, -12, -90], 7, 0.6)],
    },
  },
]

/** A knight's horse on its hind legs, with all that the knight left behind. */
const upright: HeroGlass = {
  moves,
  isArmInFront: true,
  anatomy: {
    scale: 0.71,
    neck: { x: 0, y: -80, turn: 0 },
    hat: { x: 12, y: -98 },
    eyes: { x: 25, y: -64 },
    nearShoulder: { x: 26, y: -70 },
    farShoulder: { x: -22, y: -74 },
    cape: { x: -42, y: -64 },
    hanging: [1.25, 0.8, 0.45, 0.2, 0.05].map((by) => Math.PI / 2 + by),
  },
  helm: head,
  // The plume of a knight who liked to be seen, though not by the enemy.
  hat: [
    {
      points: [
        6, 6, -4, 0, -8, -16, -22, -30, -42, -32, -58, -20, -64, 0, -72, -16,
        -66, -40, -46, -54, -20, -52, 2, -36, 14, -14, 14, 2,
      ],
      colors: [COBALT],
      light: 1.15,
      outer: 4.5,
      painted: {
        deep: COBALT_DEEP,
        high: COBALT_LIGHT,
        round: 12,
        strokes: [
          line([6, 0, 0, -22, -16, -40, -40, -44, -58, -32, -66, -14], 2.6, {
            strength: 0.7,
          }),
          ...along([2, -14, -14, -38, -40, -43, -58, -30], 6, (x, y, way) =>
            line(
              [
                x,
                y,
                x + Math.cos(way + 0.7) * 11,
                y + Math.sin(way + 0.7) * 11,
              ],
              1.6,
              {
                strength: 0.5,
              },
            ),
          ),
        ],
      },
    },
    {
      points: [-6, 6, -4, -5, 14, -6, 18, 5, 6, 10],
      colors: [GOLD],
      outer: 3.4,
      painted: {},
    },
  ],
  eyes: {
    calm: eyesIn("calm"),
    tired: eyesIn("tired"),
    fierce: eyesIn("angry"),
    hurt: eyesIn("shut"),
  },
  body: [
    {
      // The cloth of a tournament, which it wears as a coat.
      points: [
        -34, -68, 0, -72, 32, -68, 46, -44, 52, 0, 0, 8, -48, 0, -48, -42,
      ],
      colors: [COBALT],
      light: 1.08,
      outer: 5,
      painted: {
        deep: COBALT_DEEP,
        high: COBALT_LIGHT,
        round: 26,
        hatch: 0.12,
        grain: 1.5,
        strokes: [
          wash([-34, -58, 0, -56, 36, -58], 15, 0.45),
          ...between([-34, -44, -40, -4], [-4, -44, -8, 0], 4, (points) =>
            line(points, 2.2, { strength: 0.5 }),
          ),
          line([42, -40, 45, -4], 2.2, { strength: 0.5 }),
          // Its own shoe is its arms.
          line(
            [15, -12, 9, -24, 13, -37, 23, -41, 33, -37, 37, -24, 31, -12],
            8,
            { width: [6.5], paint: GOLD, strength: 1, soft: 0.5 },
          ),
          ...[
            [11, -21],
            [16, -35],
            [30, -35],
            [35, -21],
          ].map(([x, y]) => spot(round(x, y, 1.3), "#5a2050")),
        ],
      },
    },
    {
      points: [
        -50, -4, 0, 3, 54, -4, 55, 9, 43, 18, 32, 9, 21, 20, 10, 11, -2, 21,
        -13, 11, -25, 20, -36, 9, -46, 16, -52, 8,
      ],
      colors: [GOLD],
      light: 1.05,
      outer: 4,
      painted: {
        deep: "#7a2a5a",
        high: "#fff6a0",
        round: 8,
        strokes: [line([-48, 2, 0, 8, 52, 2], 1.8, { strength: 0.6 })],
      },
    },
  ],
  nearArm: armOf(COAT),
  farArm: armOf(DARK_COAT),
  nearLeg: legOf(COAT),
  farLeg: legOf(DARK_COAT),
  // A tail that has been combed for a tournament.
  cape: [
    {
      points: [
        0, -8, 24, -17, 52, -22, 84, -18, 108, -2, 92, 2, 100, 14, 78, 16, 50,
        22, 22, 14, 0, 8,
      ],
      colors: [CREAM],
      light: 1.1,
      outer: 5,
      painted: {
        deep: CREAM_DEEP,
        high: CREAM_LIGHT,
        round: 12,
        strokes: between(
          [0, -5, 26, -12, 54, -16, 100, -4],
          [0, 5, 26, 10, 54, 16, 96, 10],
          5,
          (points, i) => line(points, i % 2 ? 2.6 : 1.8, { strength: 0.6 }),
        ),
      },
    },
  ],
  weapon: [
    {
      points: [-58, -9, -20, -6, 24, -10, 24, 10, -20, 6, -58, 9],
      colors: ["#7a3f2a"],
      isSharp: true,
      outer: 4.5,
      painted: { high: "#ffb47a" },
    },
    {
      points: [30, -13, 186, -6, 186, 6, 30, 13],
      colors: [CREAM],
      isSharp: true,
      light: 1.12,
      outer: 4.5,
      painted: {
        deep: CREAM_DEEP,
        high: CREAM_LIGHT,
        round: 8,
        // One ribbon goes around it, up to the tip.
        strokes: [48, 78, 107, 134, 160].map((x, i) =>
          line([x - 12, 15 - i, x, 0, x + 12, i - 15], 12, {
            width: [12 - i],
            paint: COBALT,
            strength: 1,
            soft: 0.5,
          }),
        ),
      },
    },
    {
      points: [182, -10, 192, -15, 208, 0, 192, 15, 182, 10],
      colors: [STEEL],
      isSharp: true,
      light: 1.3,
      outer: 4,
      painted: { high: STEEL_LIGHT },
    },
    {
      points: [12, 0, 18, -26, 34, -32, 42, 0, 34, 32, 18, 26],
      colors: [GOLD],
      light: 1.05,
      outer: 4.5,
      painted: {
        deep: "#7a2a5a",
        high: "#fff6a0",
        strokes: between([16, -22, 36, -25], [16, 22, 36, 25], 4, (points) =>
          line(points, 1.8, { strength: 0.6 }),
        ),
      },
    },
  ],
  weaponLength: 205,
  glow: { color: "#a0501a", floor: "#ffb860" },
  bladeLight: ["#dbe8ff", "#8fb4ff", "#fff0cc"],
  ownColors: [COBALT, CREAM, COAT, GOLD],
}

export const warhorse: HeroGlass = { ...upright, other: onFour(upright) }
