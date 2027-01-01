import type { Hero } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import {
  along,
  alongLines,
  between,
  line,
  ring,
  type Stroke,
  wash,
} from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { easeOut, overshoot } from "../pose"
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

const VEIL = "#7cc8c0"
const LAVENDER = "#8a4ed8"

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

/** There! And whoever has wings goes there. */
const pointing = ({ held }: Hero): Change => {
  const turn = held.up ? -1.3 : held.down ? 0.75 : -0.08
  return {
    bodyTurn: held.up ? -0.1 : 0.12,
    bodyX: 8,
    tall: 1.05,
    helmTurn: held.up ? -0.25 : 0.04,
    ...hold(80, held.up ? -118 : -84, turn),
    farHandX: -54,
    farHandY: -104,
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
  const { lift, flung, rest } = hero.knack
  if (rest > run.stats.beeRest - POINTS_FOR) {
    const isFlown = hero.move === "knack"
    const under = isFlown ? dangling(hero, clock.time) : legsNow(hero, clock)
    return aim(`pointing ${hero.swings}`, 3, overshoot, under, pointing(hero))
  }
  if (hero.move === "knack") {
    return aim("dangling", 5, overshoot, dangling(hero, clock.time))
  }
  if (hero.move !== "free") return null
  const legs = legsNow(hero, clock)
  if (run.finds.tallies.teacupStorm) {
    return aim("stirring", 5, overshoot, stirring(clock.time), legs)
  }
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

const HAT = {
  color: "#e8a83c",
  deep: "#8a3a34",
  high: "#fff0a0",
}
const LINEN = { color: "#e2bc78", deep: "#84465a", high: "#fff0b8" }
const HIVE = { color: "#d98a2a", deep: "#7a3434", high: "#ffc84a" }

/** Straw that is wound round and round, and sewn. */
const windings = (
  from: readonly number[],
  to: readonly number[],
  count: number,
): Stroke[] =>
  between(from, to, count, (points) => [
    line(points, 2.4, { strength: 0.75 }),
    ...along(points, 7, (x, y) =>
      line([x - 3, y - 5, x + 2, y - 11], 1.6, { strength: 0.45 }),
    ),
  ]).flat()

const hat: Glass = [
  {
    // A crown like a loaf.
    points: [
      -40, -6, -39, -28, -26, -44, 0, -50, 24, -45, 38, -30, 42, -8, 20, 0, -20,
      0,
    ],
    colors: [HAT.color],
    outer: 5,
    painted: {
      ...HAT,
      round: 24,
      strokes: windings(
        [-40, -14, 0, -8, 42, -16],
        [-26, -42, 0, -36, 28, -42],
        3,
      ),
    },
  },
  {
    points: [-41, -16, 0, -8, 42, -17, 43, -4, 0, 4, -42, -3],
    colors: [LAVENDER],
    outer: 3.6,
    painted: { deep: "#3a1470", high: "#d8b0ff", round: 6 },
  },
  {
    // The brim is wide enough for two, and has seen a lot of rain.
    points: [
      -96, 10, -80, -2, -46, -10, 0, -6, 48, -11, 84, -4, 100, 12, 76, 12, 44,
      9, 0, 14, -44, 10, -74, 14,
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
          [-86, 5, -40, -5, 0, -1, 44, -6, 90, 6],
          [-80, 11, -40, 5, 0, 9, 44, 4, 84, 10],
          3,
          (points) => line(points, 1.8, { strength: 0.6 }),
        ),
        wash([40, -8, 70, -5, 92, 6], 5, 0.5, "light"),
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

const helm: Glass = [
  {
    // One great veil from the brim to her shoulders, all round her head.
    points: [
      -52, -48, 0, -54, 62, -48, 62, -20, 68, 10, 60, 22, 44, 16, 28, 24, 8, 17,
      -12, 24, -32, 16, -52, 21, -60, 8, -54, -20,
    ],
    colors: [VEIL],
    outer: 5,
    inner: 2.2,
    cut: alongLines([-20, -56, -26, -20, -30, 26]),
    painted: {
      deep: "#24468a",
      high: "#e4fff0",
      round: 26,
      grain: 1.5,
      strokes: [
        ...between(
          [-44, -44, -48, -16, -54, 10],
          [-24, -44, -30, -14, -30, 14],
          4,
          (points) => line(points, 1.8, { paint: "#2a5a8a", strength: 0.6 }),
        ),
        ...between([-10, 2, -14, 16], [54, 2, 58, 16], 6, (points) =>
          line(points, 1.8, { paint: "#2a5a8a", strength: 0.6 }),
        ),
        wash(
          [-46, 14, -32, 10, -12, 18, 8, 11, 28, 18, 44, 10, 60, 15],
          5,
          0.5,
          "light",
        ),
      ],
    },
  },
  {
    // Where it is thin, one looks in, and she looks out.
    points: [
      -16, -46, 14, -51, 46, -46, 53, -30, 50, -10, 36, 3, 14, 6, -8, 1, -20,
      -14, -22, -32,
    ],
    colors: ["#2a1a44"],
    light: 0.7,
    outer: 3.6,
    painted: {
      deep: "#120c30",
      high: "#4a3464",
      round: 20,
      strokes: [
        // Only so much of her is seen in there: a smile, and that it is warm.
        wash([0, -12, 16, -8, 34, -11], 12, 0.4, "#9a5448"),
        line([9, -5, 18, 0, 28, -0.5, 35, -6], 2.4, {
          paint: "#ffb070",
          strength: 0.55,
        }),
        // The net itself.
        ...between([-14, -44, -16, 0], [50, -44, 48, 0], 7, (points) =>
          line(points, 1, { paint: "#b8f0e0", strength: 0.3 }),
        ),
        ...between(
          [-20, -40, 14, -38, 52, -40],
          [-14, 0, 14, 3, 42, 0],
          5,
          (points) => line(points, 1, { paint: "#b8f0e0", strength: 0.3 }),
        ),
      ],
    },
  },
]

const eyesIn = (look: Look): Glass =>
  [-11, 11].flatMap((x) =>
    lampEye(
      {
        x,
        y: 0,
        size: 9.5,
        color: "#ffc43a",
        high: "#fff8c8",
        inward: x < 0 ? 1 : -1,
        dark: "#3a1838",
        hasLash: true,
      },
      look,
    ),
  )

const body: Glass = [
  {
    // The hive, wound like a rope.
    points: [
      -30, 2, -56, 0, -76, -14, -84, -38, -78, -64, -62, -82, -42, -86, -24,
      -76, -12, -40,
    ],
    colors: [HIVE.color],
    light: 1.1,
    outer: 5,
    painted: {
      ...HIVE,
      round: 30,
      strokes: [
        ...windings(
          [-74, -10, -50, -4, -20, -4],
          [-66, -76, -44, -72, -22, -74],
          5,
        ),
      ],
    },
  },
  {
    // It is warm in there.
    points: ring(-62, -34, 9, 11).slice(0, 24),
    colors: ["#ffe27a"],
    light: 1.7,
    outer: 4,
    painted: { deep: "#ff9a2a", high: "#fffbd8" },
  },
  {
    points: [
      -24, -64, 0, -60, 26, -64, 36, -36, 50, 0, 44, 14, 22, 10, 4, 17, -16, 11,
      -38, 15, -42, 2, -31, -34,
    ],
    colors: [LINEN.color],
    outer: 5,
    inner: 2.4,
    cut: alongLines([4, -66, 2, -20, 6, 20]),
    painted: {
      ...LINEN,
      round: 22,
      hatch: 0.1,
      grain: 1.5,
      strokes: [
        ...between(
          [-18, -30, -28, -8, -32, 8],
          [24, -30, 34, -8, 40, 6],
          5,
          (points) => line(points, 2, { paint: "#84465a", strength: 0.55 }),
        ),
        // The shadow of her veil.
        wash([-22, -60, 2, -52, 26, -60], 16, 0.5),
        wash([-38, 9, -16, 6, 4, 12, 22, 5, 44, 9], 5, 0.45, "light"),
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

const sleeve = (color: string, glove: string): Glass => [
  {
    points: [33, -9, 44, -13, 57, -9, 62, 1, 56, 11, 43, 13, 33, 9],
    colors: [glove],
    outer: 4.5,
    painted: {
      deep: "#1c2c66",
      high: "#a8e8f0",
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
      ...LINEN,
      strokes: [
        line([33, -11, 35, 0, 33, 12], 4, { paint: LAVENDER, strength: 1 }),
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
      deep: "#1c2c66",
      high: "#a8e8f0",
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
    colors: [VEIL, "#6ab8b8"],
    outer: 5,
    inner: 2.2,
    cut: (x) => Math.floor(x / 33),
    painted: {
      deep: "#24468a",
      high: "#e4fff0",
      round: 13,
      depth: 0.8,
      strokes: [
        ...between(
          [2, -7, 44, -12, 82, -16],
          [2, 6, 44, 11, 82, 16],
          4,
          (points) => line(points, 1.8, { paint: "#2a5a8a", strength: 0.55 }),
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
  tip: { glass: sprig, x: -30, y: -14 },
  cape: train,
  eyes: {
    calm: eyesIn("calm"),
    tired: eyesIn("tired"),
    fierce: eyesIn("angry"),
    hurt: eyesIn("shut"),
  },
  body,
  nearArm: sleeve("#ecc884", "#3f7fa8"),
  farArm: sleeve("#b08a5c", "#2c5a80"),
  nearLeg: bootOf("#3f7fa8", "#c8a064"),
  farLeg: bootOf("#2c5a80", "#98764c"),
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
  ownColors: [HAT.color, LINEN.color, HIVE.color, VEIL],
}
