import type { Hero } from "@/src/sim/hero"
import type { DipperAim } from "@/src/sim/heroes/knacks/bees/bee"
import { RISE_STEPS } from "@/src/sim/heroes/knacks/bees/swoop"
import type { Run } from "@/src/sim/state"
import { alongLines, between, line, round, spot, wash } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { easeOut, overshoot } from "../pose"
import {
  beekeeperFaces,
  beekeeperLife,
  looseOnBeekeeper,
} from "./beekeeperLife"
import { oval } from "./faces"
import type { HeroGlass } from "./figure"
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

const VEIL = "#f6e4b8"
const VEIL_DEEP = "#7460b0"
const VEIL_LINE = "#8a76b8" as const
const LAVENDER = "#8a5ae0"
const SKIN = "#c8743e"
const SKIN_DEEP = "#6a2a4a"

/** Where the middle of the dipper's head is, and how far it reaches. */
const HEAD_AT = 102
const HEAD_LONG = 31

/** She bustles: her skirts swing one way, and her hive the other. */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const bob = Math.abs(lift)
  return {
    lean: 0.15,
    tall: 0.97 + bob * 0.05,
    bodyY: 4 - bob * 11,
    bodyTurn: swing * 0.13,
    helmTurn: -swing * 0.1,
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

/**
 * There! And whoever has wings goes there. All of her goes after her dipper, with the hive
 * on top: once down from over her head, and once up from below.
 */
const pointing = ({ swings }: Hero, { way }: DipperAim): Change => {
  const isBack = swings % 2 === 0
  if (way === "up") {
    return {
      bodyTurn: isBack ? 0.06 : -0.14,
      bodyX: 4,
      tall: 1.12,
      helmTurn: -0.28,
      ...hold(isBack ? 24 : 62, -132, isBack ? -2.2 : -0.95),
      farHandX: -54,
      farHandY: -66,
    }
  }
  if (way === "down") {
    return {
      bodyTurn: 0.26,
      bodyX: 10,
      tall: 0.94,
      helmTurn: 0.14,
      ...hold(isBack ? 20 : 66, -50, isBack ? 2 : 1.1),
      farHandX: -58,
      farHandY: -126,
    }
  }
  return {
    bodyTurn: isBack ? 0.05 : 0.13,
    bodyX: 18,
    lean: isBack ? 0.06 : 0.14,
    tall: isBack ? 1.06 : 0.92,
    helmTurn: isBack ? -0.12 : 0.08,
    ...hold(88, isBack ? -104 : -76, isBack ? -0.55 : 0.1),
    farHandX: -60,
    farHandY: isBack ? -60 : -110,
  }
}
const POINTS_FOR = 11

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

const calling: Change = {
  lean: -0.16,
  tall: 1.1,
  bodyTurn: -0.1,
  helmTurn: -0.22,
  ...holdBoth(6, -142, -1.9),
}

/** She stirs all that weather with her dipper, over her head. */
const stirring = (time: number): Change => {
  const turn = time * 0.3
  return {
    tall: 1.05,
    lean: Math.cos(turn) * 0.06,
    bodyTurn: Math.cos(turn) * 0.06,
    helmTurn: -0.1 - Math.cos(turn) * 0.05,
    ...hold(
      20 + Math.cos(turn) * 26,
      -138,
      -Math.PI / 2 + Math.cos(turn) * 0.7,
    ),
    farHandX: -54,
    farHandY: -96 + Math.sin(turn) * 12,
  }
}

const byKnack = (run: Run, clock: Clock) => {
  const { hero } = run
  if (hero.knack?.of !== "beekeeper") return null
  const { lift, flung, rest, swoop } = hero.knack
  if (rest > run.stats.beeRest - POINTS_FOR) {
    const isFlown = hero.move === "knack"
    const under = isFlown ? dangling(hero, clock.time) : legsNow(hero, clock)
    return aim(
      `pointing ${hero.swings}`,
      2,
      overshoot,
      under,
      pointing(hero, hero.knack.aim),
    )
  }
  if (hero.move === "knack") {
    return aim("dangling", 5, overshoot, dangling(hero, clock.time))
  }
  if (hero.move !== "free") return null
  const legs = legsNow(hero, clock)
  if (run.finds.tallies.teacupStorm) {
    return aim("stirring", 5, overshoot, stirring(clock.time), legs)
  }
  // Her dipper is up with them, and comes down as they do.
  if (swoop && swoop.steps <= RISE_STEPS) {
    return aim("calling", 6, easeOut, calling, legs)
  }
  if (swoop) return aim("down", 2, easeOut, flinging, legs)
  if (flung) return aim("flinging", 3, easeOut, flinging, legs)
  return lift
    ? aim("conducting", 5, overshoot, conducting(hero, clock.time), legs)
    : null
}

/** She lies on her hive, and not in the floor with it: ahead of her is up then. */
const HIVE_THICK = 9
const onHive = (fallen: Change): Change => ({
  ...fallen,
  bodyX: HIVE_THICK,
  weaponX: (fallen.weaponX ?? 0) - HIVE_THICK,
  nearLegX: (fallen.nearLegX ?? 0) + HIVE_THICK * 0.6,
  farLegX: (fallen.farLegX ?? 0) + HIVE_THICK * 0.6,
})

const moves: Partial<Moves> = {
  knack: byKnack,
  idle: (time) => {
    const breath = Math.sin(time * 0.055)
    return {
      bodyY: 1.5 + breath * 1.6,
      // She hums, and sways to it.
      bodyX: Math.sin(time * 0.0275) * 2,
      bodyTurn: Math.sin(time * 0.0275) * 0.045,
      helmTurn: Math.sin(time * 0.0275 - 0.9) * 0.075,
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
  // The hive pulls her over backwards, and she rows with both arms.
  hurt: {
    lean: -0.46,
    tall: 0.96,
    bodyY: 4,
    helmTurn: 0.06,
    ...hold(72, -96, -1.05),
    farHandX: -50,
    farHandY: -128,
    nearLegX: 32,
    nearLegY: -14,
    nearLegTurn: -0.9,
    farLegX: 0,
    farLegTurn: -0.35,
  },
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
  fallen: onHive(fallenWith([50, -26, 0.02], undefined, 0.24)),
  // A twirl of the dipper, as if she led a band, and a hop from one foot to the other.
  proud: (time) => ({
    y: -Math.abs(Math.sin(time * 0.16)) * 9,
    lean: Math.sin(time * 0.16) * 0.07,
    tall: 0.98 + Math.abs(Math.sin(time * 0.16)) * 0.07,
    helmTurn: -0.1 - Math.sin(time * 0.16) * 0.1,
    nearLegTurn: -Math.max(0, Math.sin(time * 0.16)) * 0.5,
    farLegTurn: Math.max(0, -Math.sin(time * 0.16)) * 0.5,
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

const HAT = {
  color: "#e8a83c",
  deep: "#8a3a34",
  high: "#fff0a0",
}
const DRESS = { color: LAVENDER, deep: "#2a1468", high: "#d4b4ff" }
const LINEN = { color: "#f2dcae", deep: "#8a5a88", high: "#fff6d8" } as const
const HIVE = { color: "#e0922a", deep: "#84363a", high: "#ffd25a" } as const

const hat: Glass = [
  {
    // It is wound of straw as a hive is, and one sees it from its outline.
    points: [
      -42, -6, -46, -14, -40, -24, -42, -32, -34, -40, -34, -48, -20, -56, -14,
      -64, 2, -68, 18, -64, 23, -56, 36, -48, 36, -40, 44, -32, 42, -24, 48,
      -14, 44, -6, 20, 0, -20, 0,
    ],
    colors: [HAT.color],
    light: 1.06,
    outer: 5,
    painted: {
      ...HAT,
      round: 26,
      strokes: [
        line([-42, -25, 0, -19, 44, -25], 3, { strength: 0.8 }),
        line([-36, -41, 0, -35, 38, -41], 3, { strength: 0.8 }),
        line([-20, -56, 2, -52, 23, -56], 2.6, { strength: 0.75 }),
        wash([24, -50, 32, -34, 36, -22], 8, 0.4, "light"),
      ],
    },
  },
  {
    points: [-41, -16, 0, -8, 42, -17, 43, -4, 0, 4, -42, -3],
    colors: [LAVENDER],
    outer: 3.6,
    painted: { deep: "#3a1470", high: "#d8b0ff", round: 6 },
  },
  {
    // The brim has seen a lot of rain, and hangs down at both ends.
    points: [
      -88, 22, -76, 4, -46, -9, 0, -6, 48, -10, 78, 2, 92, 20, 72, 17, 44, 10,
      0, 14, -44, 11, -70, 19,
    ],
    colors: [HAT.color],
    light: 1.1,
    outer: 5,
    inner: 2.4,
    cut: alongLines([-36, -20, -30, 20], [40, -20, 34, 20]),
    painted: {
      ...HAT,
      round: 9,
      strokes: [
        ...between(
          [-80, 13, -42, -3, 0, 0, 44, -4, 84, 11],
          [-76, 16, -42, 5, 0, 9, 44, 4, 80, 15],
          2,
          (points) => line(points, 1.8, { strength: 0.6 }),
        ),
        wash([40, -7, 64, -3, 84, 12], 5, 0.5, "light"),
      ],
    },
  },
]

/** A sprig of what her bees like best, which nods at each step. */
const sprig: Glass = [
  [-34, -16, -0.75],
  [-26, -14, -0.35],
].map(([x, y, turn]): Shape => {
  const at = (up: number, aside: number) => [
    x + Math.sin(turn) * up + Math.cos(turn) * aside,
    y - Math.cos(turn) * up + Math.sin(turn) * aside,
  ]
  return {
    points: [
      ...at(0, -3),
      ...at(12, -7),
      ...at(28, -7),
      ...at(44, 0),
      ...at(28, 7),
      ...at(12, 7),
      ...at(0, 3),
    ],
    colors: [LAVENDER],
    light: 1.2,
    outer: 3.4,
    painted: {
      deep: "#3a1470",
      high: "#e8c4ff",
      strokes: [12, 21, 30].map((up) =>
        line([...at(up + 3, -7), ...at(up, 0), ...at(up + 3, 7)], 1.8, {
          strength: 0.7,
        }),
      ),
    },
  }
})

const veil: Glass = [
  {
    // One great veil from the brim to her elbows, and the light is in it.
    points: [
      -50, -48, 0, -56, 60, -48, 64, -18, 72, 10, 64, 24, 50, 19, 36, 30, 18,
      21, 2, 31, -14, 22, -30, 30, -42, 20, -56, 22, -58, 4, -52, -20,
    ],
    colors: [VEIL],
    light: 1.1,
    outer: 5,
    inner: 2.2,
    cut: alongLines([-24, -56, -28, -20, -32, 36]),
    painted: {
      deep: VEIL_DEEP,
      high: "#fffbe4",
      round: 28,
      depth: 0.6,
      grain: 1.5,
      strokes: [
        ...between(
          [-44, -44, -46, -16, -50, 12],
          [-30, -44, -35, -14, -38, 16],
          2,
          (points) => line(points, 1.8, { paint: VEIL_LINE, strength: 0.6 }),
        ),
        ...between([-14, 6, -24, 22], [58, 2, 66, 18], 6, (points) =>
          line(points, 1.8, { paint: VEIL_LINE, strength: 0.6 }),
        ),
        // It is of tulle, with a dot wherever two threads meet.
        ...[
          [-44, -30],
          [-38, -12],
          [-47, 2],
          [-37, 12],
          [-20, 14],
          [-4, 20],
          [12, 16],
          [30, 20],
          [44, 10],
          [60, 14],
          [58, -6],
        ].map(([x, y]) =>
          spot(round(x, y, 2.1), HIVE.color, { strength: 0.75 }),
        ),
        // The shade of her brim, and of her round face.
        wash([-52, -46, 0, -50, 58, -46], 12, 0.4),
        wash([-16, 6, 14, 15, 48, 2], 9, 0.35),
      ],
    },
  },
]
const helm: Glass = [
  {
    // It is put aside for her face, which is as round as a bun.
    points: [
      -18, -46, 14, -52, 46, -46, 54, -28, 51, -8, 36, 7, 14, 10, -9, 4, -22,
      -12, -25, -30,
    ],
    colors: [SKIN],
    light: 1.12,
    outer: 4.2,
    painted: {
      deep: SKIN_DEEP,
      high: "#ffc486",
      round: 22,
      strokes: [
        wash([-20, -42, 14, -45, 50, -41], 17, 0.55),
        ...[-5, 43].map((x) =>
          spot(round(x, -11, 9, 7), "#f0685a", { strength: 0.55, soft: 7 }),
        ),
        // A smile that goes up to her cheeks.
        line([5, -5, 12, 1.5, 22, 3, 32, 1, 38, -6], 3),
        wash([12, 6.5, 22, 8, 32, 6], 4, 0.5, "light"),
      ],
    },
  },
  {
    // A nose like a berry.
    points: round(25, -14, 7, 6),
    colors: ["#e0804e"],
    light: 1.15,
    outer: 2.6,
    painted: { deep: SKIN_DEEP, high: "#ffd8a8" },
  },
]

const eyesIn = (look: Look): Glass =>
  [-16, 14].flatMap((x) =>
    lampEye(
      {
        x,
        y: 0,
        size: 8.4,
        color: "#ffc43a",
        high: "#fff8c8",
        inward: x < 0 ? 1 : -1,
        hasLash: true,
      },
      look,
    ),
  )

/** For once she doesn't smile. */
const wail: Shape = {
  points: [-16, 18, -6, 15, 8, 15, 18, 18, 16, 28, 8, 33, -6, 33, -14, 28],
  colors: ["#5a1a34"],
  light: 0.7,
  outer: 2.6,
  painted: {
    deep: "#2a0c24",
    high: "#c04a50",
    strokes: [wash([-8, 30, 1, 27, 11, 30], 5, 0.7, "#f07a70")],
  },
}

/** Her dress, with the strap and the jar: all that hangs from her shoulders. */
const dress: Glass = [
  {
    points: [
      -24, -64, 0, -60, 26, -64, 36, -36, 50, 0, 44, 14, 22, 10, 4, 17, -16, 11,
      -38, 15, -42, 2, -31, -34,
    ],
    colors: [DRESS.color],
    outer: 5,
    inner: 2.4,
    cut: alongLines([4, -66, 2, -20, 6, 20]),
    painted: {
      ...DRESS,
      round: 22,
      hatch: 0.1,
      grain: 1.5,
      strokes: [
        ...between(
          [-18, -30, -28, -8, -32, 8],
          [24, -30, 34, -8, 40, 6],
          5,
          (points) => line(points, 2, { paint: "#2a1468", strength: 0.6 }),
        ),
        // The shadow of her veil.
        wash([-22, -60, 2, -52, 26, -60], 16, 0.5),
        // Its hem is of the linen of her veil.
        line([-40, 5, -16, 2, 4, 8, 22, 1, 47, 5], 5, {
          width: [5],
          paint: LINEN.color,
        }),
      ],
    },
  },
  {
    // The strap that holds the hive.
    points: [16, -64, 28, -60, -20, -16, -32, -24],
    colors: ["#7a4a34"],
    isSharp: true,
    outer: 3.6,
    painted: {
      high: "#e8a060",
      strokes: [line([20, -58, -24, -22], 1.6, { strength: 0.5 })],
    },
  },
  {
    // A jar at her hip, and it is always full.
    points: [12, -20, 32, -21, 36, -14, 36, 2, 30, 7, 15, 7, 9, 2, 9, -14],
    colors: ["#ffb42a"],
    light: 1.6,
    outer: 4,
    painted: {
      deep: "#d8601c",
      high: "#fff2a0",
      strokes: [
        line([10, -13, 22, -11, 35, -13], 3.4, { paint: "#7a4a34" }),
        wash([29, -8, 30, 1], 4, 0.6, "#fffbd8"),
      ],
    },
  },
]
const hive: Glass = [
  {
    // The hive, wound like a rope, and one sees each turn of it.
    points: [
      -30, 4, -56, 2, -71, -3, -76, -12, -85, -20, -83, -34, -88, -45, -83, -57,
      -82, -69, -71, -78, -63, -89, -44, -92, -26, -82, -12, -40,
    ],
    colors: [HIVE.color],
    light: 1.1,
    outer: 5,
    painted: {
      ...HIVE,
      round: 30,
      strokes: [
        ...between(
          [-84, -16, -50, -9, -20, -8],
          [-74, -75, -48, -71, -22, -73],
          4,
          (points) => line(points, 3, { strength: 0.8 }),
        ),
        wash([-80, -62, -72, -74, -52, -84], 7, 0.35, "light"),
      ],
    },
  },
  {
    // It is warm in there.
    points: round(-67, -34, 9, 11),
    colors: ["#ffe27a"],
    light: 1.7,
    outer: 4,
    painted: { deep: "#ff9a2a", high: "#fffbd8" },
  },
]

const sleeve = (color: string, glove: string): Glass => [
  {
    points: [33, -9, 44, -13, 57, -9, 62, 1, 56, 11, 43, 13, 33, 9],
    colors: [glove],
    outer: 4.5,
    painted: {
      deep: LINEN.deep,
      high: LINEN.high,
      strokes: [
        line([49, -6, 58, -4], 1.7, { strength: 0.6 }),
        line([49, 2, 59, 3], 1.7, { strength: 0.6 }),
      ],
    },
  },
  {
    points: [
      -11, -11, 8, -15, 26, -14, 38, -11, 41, 0, 38, 12, 24, 15, 6, 13, -11, 11,
    ],
    colors: [color],
    outer: 4.5,
    painted: {
      ...DRESS,
      strokes: [
        line([33, -11, 35, 0, 33, 12], 4, { paint: LINEN.color, strength: 1 }),
        line([4, -8, 16, -2, 24, -3], 1.8, { strength: 0.5 }),
      ],
    },
  },
]

const bootOf = (color: string, stocking: string): Glass => [
  {
    points: [-11, -8, 11, -8, 11, 16, -12, 16],
    colors: [stocking],
    outer: 4,
    painted: { ...LINEN },
  },
  {
    points: [-15, 8, 11, 8, 14, 18, 28, 21, 36, 31, 34, 40, -14, 40, -17, 26],
    colors: [color],
    outer: 4.5,
    painted: {
      deep: "#4a1c3c",
      high: "#ffb878",
      strokes: [
        line([-14, 34, 10, 35, 33, 34], 2, { strength: 0.7 }),
        line([-14, 14, 11, 14], 2, { strength: 0.6 }),
      ],
    },
  },
]

/** The end of her veil goes its own way, as long as she is high. */
const train: Glass = [
  {
    points: [
      0, -14, 24, -19, 52, -23, 78, -25, 92, -19, 88, -9, 98, -1, 92, 9, 96, 20,
      80, 24, 52, 20, 24, 16, 0, 12,
    ],
    colors: [VEIL, "#e6d4c0"],
    outer: 5,
    inner: 2.2,
    cut: (x) => Math.floor(x / 33),
    painted: {
      deep: VEIL_DEEP,
      high: "#fffbe4",
      round: 13,
      depth: 0.8,
      strokes: [
        ...between(
          [2, -7, 44, -12, 82, -16],
          [2, 6, 44, 11, 82, 16],
          4,
          (points) => line(points, 1.8, { paint: VEIL_LINE, strength: 0.55 }),
        ),
        wash([10, -11, 44, -15, 76, -18], 5, 0.4, "light"),
      ],
    },
  },
]

/** Whoever looks for her sees a hat, a veil, and a hive that has a light on. */
export const beekeeper: HeroGlass = {
  moves,
  isBoredInFront: true,
  anatomy: {
    neck: { x: 8, y: -84, turn: 0 },
    hat: { x: 6, y: -50 },
    eyes: { x: 20, y: -25 },
    nearShoulder: { x: 26, y: -76 },
    farShoulder: { x: -20, y: -78 },
    cape: { x: -30, y: -112 },
    hanging: [0.75, 0.35, 0.12, 0, -0.12].map((by) => Math.PI / 2 + by),
  },
  helm,
  hat,
  life: beekeeperLife,
  loose: looseOnBeekeeper({ veil, dress }),
  faces: beekeeperFaces,
  tip: { glass: sprig, x: -30, y: -14 },
  cape: train,
  eyes: {
    calm: eyesIn("calm"),
    tired: eyesIn("tired"),
    fierce: eyesIn("angry"),
    hurt: [...eyesIn("shut"), wail],
  },
  body: hive,
  nearArm: sleeve(LAVENDER, "#f2dcae"),
  farArm: sleeve("#6a40b8", "#c8ae8c"),
  nearLeg: bootOf("#a8643a", "#d8c094"),
  farLeg: bootOf("#7a4430", "#a08a74"),
  weapon: [
    {
      points: [-34, -5, 78, -6, 78, 6, -34, 5],
      colors: ["#8a5a34"],
      isSharp: true,
      outer: 4,
      painted: {
        high: "#ffcf8a",
        strokes: between([-32, -2, 74, -3], [-32, 2, 74, 3], 2, (points) =>
          line(points, 1.4, { strength: 0.6 }),
        ),
      },
    },
    {
      points: oval(HEAD_AT, 0, HEAD_LONG, 28),
      colors: ["#ffb02a"],
      light: 1.45,
      outer: 5,
      painted: {
        deep: "#c8501c",
        high: "#fff0a0",
        round: 24,
        // Grooves all round, full of honey.
        strokes: [
          ...[-18, -7, 4, 15].map((x) => {
            const y = 28 * Math.sqrt(1 - (x / HEAD_LONG) ** 2)
            const at = HEAD_AT + x
            return line([at, -y, at + 5, 0, at, y], 4, {
              paint: "#7a3014",
              strength: 0.85,
            })
          }),
          wash([88, -14, 104, -17, 118, -11], 6, 0.6, "#fffbd8"),
        ],
      },
    },
  ],
  weaponLength: HEAD_AT + HEAD_LONG,
  glow: {
    color: "#c87a28",
    floor: "#ffb84a",
    lamp: { x: 102, y: 0, reach: 70, color: "#ffb02a" },
  },
  bladeLight: ["#ffd45a", "#ffb52a", "#fff0b0"],
  ownColors: [HAT.color, LAVENDER, HIVE.color, VEIL],
}
