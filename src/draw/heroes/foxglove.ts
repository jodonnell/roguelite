import {
  along,
  alongLines,
  between,
  line,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import {
  SWAP_REST,
  SWAP_STEPS,
  THROW_REST,
} from "@/src/sim/heroes/knacks/foxglove"
import {
  gatherSteps,
  IN_A_ROW,
  isGathered,
  wayOfLight,
} from "@/src/sim/heroes/styles/foxglove"
import type { Run } from "@/src/sim/state"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, easeOut, overshoot } from "../pose"
import type { HeroGlass } from "./figure"
import { darkLantern } from "./knacks/foxgloveGlass"
import {
  aim,
  type Change,
  fallenWith,
  hold,
  holdBoth,
  uppercut,
  type Moves,
} from "./moves"

const SKIN = "#c06a36"
const SKIN_LIGHT = "#ffb87a"
const SKIN_DEEP = "#5a2040"
const HAIR = "#4a2478"
const BLOOM = "#cc3cc4"
const BLOOM_LIGHT = "#ff8ae0"
const BLOOM_DEEP = "#4c0e70"
const PLUM = "#8a2470"
const LEAF = "#4a8a34"
const LEAF_LIGHT = "#d8f07a"
const LEAF_DEEP = "#123c34"
const GLOW = "#a8f03a"
const GOLD = "#e8b84a"
const WOOD = "#8a5a34"
/** What she puts around her eyes. */
const SOOT = "#6a1c50"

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

/** After three small lights the lantern catches its breath. */
const isBreathing = ({ hero, stats }: Run) =>
  stats.ownAttack === "foxglove" &&
  hero.move === "swing" &&
  hero.chain === IN_A_ROW &&
  hero.moveSteps > stats.windup + stats.active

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

/** The staff is behind her, and her free hand holds what gathers there. */
const gathering = (part: number, time: number, high: number): Change => ({
  lean: -0.06 - part * 0.05,
  tall: 1 - part * 0.05,
  bodyY: 3 * part,
  bodyTurn: -0.06 - 0.1 * high,
  helmTurn: -0.14 * high,
  ...hold(-34, -78 - part * 10, -1.95 + Math.sin(time * 0.3) * 0.03),
  farHandX: 50 - Math.abs(high) * 22,
  farHandY: -84 - high * 36,
})
/** The staff goes the way of the light, which is up, down or slanting. */
const throwing = (across: number, along: number): Change => ({
  lean: across * 0.06,
  tall: along < 0 ? 1.12 : 0.96,
  bodyTurn: along * 0.1,
  helmTurn: along * 0.16,
  ...hold(
    12 + across * 30,
    -78 + along * (along < 0 ? 12 : 26),
    Math.atan2(along, across),
  ),
  farHandX: -56,
  farHandY: -76 + along * 20,
})
/** What a large light does to her. */
const kicked: Change = {
  lean: -0.28,
  bodyX: -10,
  bodyTurn: -0.14,
  helmTurn: 0.08,
  ...hold(36, -92, -0.42),
  farHandX: -66,
  farHandY: -112,
  // It nearly has her off her feet.
  nearLegX: 30,
  nearLegY: -6,
  nearLegTurn: -0.6,
  farLegX: -22,
  farLegTurn: -0.2,
}
const KICK_STEPS = 12

/** How she throws light, unless it goes straight ahead: that is a blow as any. */
const casting: Moves["knack"] = (run, { time }) => {
  const { hero, stats, rooms, at } = run
  if (stats.ownAttack !== "foxglove" || hero.move !== "swing") return null
  const way = wayOfLight(hero, rooms[at].grid)
  const [across, along] = [Math.abs(way.x), way.y]
  const cut = hero.moveSteps - stats.windup
  if (hero.charge > 0 && cut < 0) {
    const part = Math.min(1, hero.charge / gatherSteps(stats))
    return aim("gathering", 8, easeOut, gathering(part, time, -along))
  }
  const isKicked = isGathered(hero, stats) && cut >= stats.active
  if (isKicked && cut < stats.active + KICK_STEPS) {
    return aim("kicked", 3, overshoot, kicked)
  }
  if (along === 0 || cut < 0 || cut >= stats.active) return null
  return aim(`throwing ${hero.swings}`, 2, easeOut, throwing(across, along))
}

const knack: Moves["knack"] = (run, clock) => {
  const { stride } = clock
  const garden = gardenOf(run)
  const { hero } = run
  const isBlinking = hero.move === "dash" && run.stats.ownDash === "foxglove"
  if (isBlinking) return aim("blinking", 4, overshoot, arriving)
  const cast = casting(run, clock)
  if (cast) return cast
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
          ...hold(34, -74, -0.12),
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
          ...hold(38, -98, -0.6 - Math.PI * 2),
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
  // She holds her lantern up to it, and is off the ground for that.
  highSwing: {
    windup: {
      tall: 0.9,
      bodyY: 6,
      helmTurn: -0.14,
      ...holdBoth(30, -50, -1.3),
    },
    cuts: [
      {
        y: -14,
        lean: -0.04,
        tall: 1.12,
        helmTurn: -0.24,
        ...hold(16, -112, -1.55),
        farHandX: -62,
        farHandY: -76,
        nearLegX: 8,
        nearLegTurn: 0.35,
        farLegX: -12,
        farLegY: -4,
        farLegTurn: 0.65,
      },
    ],
    ease: uppercut,
  },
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
  // She weighs no more than a flower does, and is blown back with her toes in the air.
  hurt: {
    lean: -0.34,
    tall: 1.06,
    y: -10,
    helmTurn: -0.04,
    ...hold(58, -92, -1.1),
    farHandX: -64,
    farHandY: -112,
    nearLegX: 26,
    nearLegY: -8,
    nearLegTurn: -0.95,
    farLegX: 2,
    farLegY: -4,
    farLegTurn: -0.5,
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

/** A freckle inside a foxglove: a dark drop with a pale rim. */
const freckle = (x: number, y: number, size: number): Stroke[] => [
  spot(round(x, y, size, size * 1.15), "#ffd6f4", {
    strength: 0.95,
  }),
  spot(round(x, y + size * 0.1, size * 0.5, size * 0.62), "#5a0f58"),
]

/** Two edges of its petals, from the tip down to the brim. */
const PETALS = [
  [
    -72, -100, -50, -120, -24, -124, -8, -108, -8, -84, -20, -56, -34, -26, -52,
    14,
  ],
  [26, -130, 14, -100, 12, -78, 22, -44, 36, -14, 50, 14],
] as const

const hat: Glass = [
  {
    // The dark inside of the flower, which looks out under its brim.
    points: [
      -60, 2, -30, 8, 10, 6, 40, 6, 62, 2, 44, 17, 20, 23, -14, 23, -42, 16,
    ],
    colors: ["#5a1a6a"],
    light: 0.6,
    outer: 3,
    painted: {
      strokes: between([-46, 6, -36, 16], [50, 6, 42, 16], 9, (points) =>
        line(points, 3, { paint: "#e79ae0", strength: 0.7 }),
      ),
    },
  },
  {
    // One great bloom, that hangs over her as over a bee.
    points: [
      -74, 6, -58, -6, -44, -24, -32, -56, -21, -77, -12, -82, 0, -84, 12, -82,
      20, -75, 31, -46, 42, -24, 56, -8, 74, 5, 66, 13, 52, 9, 38, 17, 22, 11,
      4, 18, -14, 11, -32, 17, -46, 9, -62, 14,
    ],
    colors: [BLOOM],
    light: 1.08,
    outer: 5,
    inner: 2.4,
    cut: alongLines(...PETALS),
    painted: {
      deep: BLOOM_DEEP,
      high: BLOOM_LIGHT,
      round: 60,
      hatch: 0.12,
      grain: 1.45,
      strokes: [
        // Its lips turn up, and are pale where they do.
        wash(
          [-70, 5, -46, 5, -32, 12, -14, 6, 4, 13, 22, 6, 38, 12, 52, 5, 70, 5],
          5,
          0.4,
          "light",
        ),
        ...between(
          [-60, -110, -36, -127, -8, -118, -12, -88, -26, -46, -46, 0],
          [-56, -112, -32, -130, 6, -122, 16, -88, 28, -46, 48, 0],
          8,
          (points, i) =>
            line(points, i % 2 ? 1.8 : 1.1, {
              paint: "#5a1290",
              strength: 0.55,
            }),
        ),
        wash([20, -96, 25, -62, 36, -30], 9, 0.36, "light"),
        ...freckle(-2, -14, 5.4),
        ...freckle(12, -30, 4.2),
        ...freckle(-14, -32, 4.4),
        ...freckle(3, -48, 3.4),
        ...freckle(24, -10, 4.4),
        ...freckle(-28, -8, 4),
      ],
    },
  },
]

/** Where its end hangs on to it. */
const BENDS = { x: 0, y: -80 }

/** The end of the bloom curls over, and bobs after her. */
const tip: Glass = [
  {
    points: [
      -24, -72, -19, -84, -14, -97, -26, -112, -47, -112, -65, -98, -62, -118,
      -36, -136, -4, -134, 14, -112, 19, -84, 23, -69, 12, -65, 0, -71, -12,
      -67,
    ],
    colors: [BLOOM],
    light: 1.08,
    outer: 5,
    inner: 2.4,
    cut: alongLines(...PETALS),
    painted: {
      deep: BLOOM_DEEP,
      high: BLOOM_LIGHT,
      round: 30,
      hatch: 0.12,
      grain: 1.45,
      strokes: [
        ...between(
          [-60, -110, -36, -127, -8, -118, -16, -72],
          [-56, -112, -32, -130, 6, -122, 17, -72],
          5,
          (points, i) =>
            line(points, i % 2 ? 1.8 : 1.1, {
              paint: "#5a1290",
              strength: 0.55,
            }),
        ),
        wash([-54, -119, -34, -129, -6, -126, 8, -110], 7, 0.4, "light"),
      ],
    },
  },
  // The green leaves around its end, and the stalk that it hung from.
  ...(
    [
      [-60, -98, -72, -92, -78, -80, -70, -78, -62, -88, -57, -98],
      [-52, -124, -68, -122, -78, -106, -76, -94, -66, -100, -54, -110],
      [-52, -110, -62, -108, -70, -98, -66, -88, -56, -96, -47, -106],
    ] as const
  ).map((points, i): Shape => ({
    points,
    colors: [i === 2 ? "#74b03c" : LEAF],
    outer: 3.4,
    painted: {
      deep: LEAF_DEEP,
      high: LEAF_LIGHT,
      strokes: [
        line([points[0] - 2, points[1], points[4] + 4, points[5] + 1], 1.8, {
          strength: 0.6,
        }),
      ],
    },
  })),
]

const helm: Glass = [
  {
    // The hair around her face.
    points: [
      -36, -54, 4, -66, 44, -56, 47, -30, 38, -8, 30, -40, -8, -38, -12, -8,
      -18, 8, -34, 2, -42, -20,
    ],
    colors: [HAIR],
    outer: 4.5,
    painted: {
      high: "#c886f0",
      strokes: [
        ...between(
          [-34, -46, -38, -20, -30, 0],
          [-12, -46, -14, -20, -18, 4],
          5,
          (points) => line(points, 2, { strength: 0.7 }),
        ),
        line([-26, -44, -30, -18, -25, 0], 2.4, {
          paint: "light",
          strength: 0.5,
        }),
      ],
    },
  },
  {
    points: [
      -15, -46, 12, -52, 40, -46, 45, -24, 38, -4, 16, 9, -6, 2, -16, -18,
    ],
    colors: [SKIN],
    light: 1.1,
    outer: 4,
    painted: {
      deep: SKIN_DEEP,
      high: SKIN_LIGHT,
      round: 24,
      strokes: [
        ...[9, 32].map((x) =>
          wash([x - 5, -22, x, -24, x + 5, -22], 17, 0.75, SOOT),
        ),
        // Her hat keeps the light off all but her cheeks.
        wash([-18, -42, 14, -44, 46, -40], 18, 0.36),
        wash([8, 5, 22, 6, 36, -2], 9, 0.45, "light"),
        wash([-14, -26, -8, -6], 14, 0.3),
        spot(round(0, -5, 8, 5), "#d0486a", {
          strength: 0.5,
          soft: 7,
        }),
        spot(round(38, -8, 5, 4), "#d0486a", {
          strength: 0.45,
          soft: 5,
        }),
        // A nose like a button, and a smile that keeps something back.
        line([27, -13, 32, -9, 29, -6, 25, -7], 2, { strength: 0.75 }),
        line([13, -2, 19, 2, 27, 1.5, 34, -4], 2.6),
        line([34, -6, 36, -3], 2, { strength: 0.7 }),
        wash([15, 4, 25, 3], 4, 0.4, "light"),
        ...[-7, -1, 5].map((x, i) =>
          spot(round(x, -8 + (i % 2) * 3, 1.1), "#6a2a20", {
            strength: 0.7,
          }),
        ),
      ],
    },
  },
]

const eyesIn = (look: Look): Glass => [
  ...lampEye(
    {
      x: -11,
      // It shuts them below the brim of its hat, which slips down.
      y: look === "shut" ? 6 : 0,
      size: 7.6,
      color: GLOW,
      high: "#fbffd0",
      inward: 1,
      hasLash: true,
    },
    look,
  ),
  ...lampEye(
    {
      x: 12,
      y: look === "shut" ? 6 : 0,
      size: 7.6,
      color: GLOW,
      high: "#fbffd0",
      inward: -1,
      hasLash: true,
    },
    look,
  ),
]

/** The petals of her skirt. Those in front lie on top. */
const skirt = (
  x: number,
  wide: number,
  down: number,
  color: string,
): Shape => ({
  points: [
    x * 0.45 - wide * 0.45,
    -34,
    x * 0.45 + wide * 0.45,
    -34,
    x + wide,
    down - 14,
    x + wide * 0.55,
    down,
    x,
    down + 5,
    x - wide * 0.55,
    down,
    x - wide,
    down - 14,
  ],
  colors: [color],
  outer: 4,
  painted: {
    deep: "#36083e",
    high: "#ff78c0",
    round: 12,
    strokes: [
      ...between(
        [x * 0.5 - wide * 0.2, -28, x - wide * 0.55, down - 4],
        [x * 0.5 + wide * 0.2, -28, x + wide * 0.55, down - 4],
        3,
        (points) => line(points, 2, { strength: 0.6 }),
      ),
      wash(
        [x - wide * 0.5, down - 1, x + wide * 0.5, down - 1],
        5,
        0.4,
        "light",
      ),
    ],
  },
})

const sleeve = (color: string): Glass => [
  {
    points: [35, -8, 46, -11, 57, -6, 59, 4, 50, 11, 37, 9],
    colors: [SKIN],
    outer: 4,
    painted: {
      deep: SKIN_DEEP,
      high: SKIN_LIGHT,
      strokes: [
        line([50, -5, 56, -3], 1.6, { strength: 0.6 }),
        line([50, 1, 57, 2], 1.6, { strength: 0.6 }),
      ],
    },
  },
  {
    // It hangs open like one more flower.
    points: [
      -10, -11, 12, -12, 34, -13, 43, -15, 40, -5, 43, 3, 39, 10, 42, 17, 30,
      14, 12, 13, -10, 11,
    ],
    colors: [color],
    outer: 4.5,
    painted: {
      deep: "#36083e",
      high: "#ff78c0",
      strokes: [
        ...between(
          [4, -6, 22, -6, 38, -9],
          [4, 6, 22, 8, 38, 12],
          3,
          (points) => line(points, 2, { strength: 0.6 }),
        ),
        wash([38, -12, 38, 12], 5, 0.4, "light"),
      ],
    },
  },
]

const bootOf = (color: string): Glass => [
  {
    points: [-10, -8, 10, -8, 10, 16, -12, 16],
    colors: ["#33204e"],
    outer: 4,
    painted: {},
  },
  {
    points: [
      -14, 10, 10, 10, 15, 20, 28, 22, 36, 14, 38, 28, 28, 40, -13, 40, -16, 26,
    ],
    colors: [color],
    outer: 4.5,
    painted: {
      high: "#d8a0ff",
      strokes: [
        line([-13, 34, 8, 35, 30, 32], 2, { strength: 0.7 }),
        line([-12, 16, 10, 17], 1.8, { strength: 0.6 }),
      ],
    },
  },
]

/** A witch who wears a foxglove, with fireflies in the lantern on her staff. */
export const foxglove: HeroGlass = {
  moves,
  anatomy: {
    neck: { x: 6, y: -86, turn: 0 },
    hat: { x: 6, y: -50 },
    eyes: { x: 20, y: -20 },
    nearShoulder: { x: 20, y: -80 },
    farShoulder: { x: -20, y: -80 },
    cape: { x: -16, y: -108 },
    hanging: [0.75, 0.35, 0.2, 0.45, 0.7].map((by) => Math.PI / 2 + by),
  },
  helm,
  hat,
  tip: { glass: tip, ...BENDS },
  eyes: {
    calm: eyesIn("calm"),
    tired: eyesIn("tired"),
    fierce: eyesIn("angry"),
    hurt: eyesIn("shut"),
  },
  body: [
    skirt(-29, 13, 6, "#6e1c62"),
    skirt(30, 13, 6, "#6e1c62"),
    skirt(-14, 15, 11, PLUM),
    skirt(15, 15, 11, PLUM),
    skirt(0, 13, 13, "#a42c80"),
    {
      points: [-23, -62, 0, -58, 24, -62, 27, -32, 0, -26, -26, -32],
      colors: [LEAF],
      outer: 4.5,
      painted: {
        deep: LEAF_DEEP,
        high: LEAF_LIGHT,
        strokes: [
          line([1, -58, 2, -28], 2.4),
          ...[-52, -43, -35].flatMap((y) => [
            line([2, y, -8, y - 5, -20, y - 6], 1.6, { strength: 0.6 }),
            line([2, y, 11, y - 5, 22, y - 6], 1.6, { strength: 0.6 }),
          ]),
        ],
      },
    },
    {
      points: [-27, -35, 0, -30, 28, -35, 28, -28, 0, -22, -28, -28],
      colors: [GOLD],
      outer: 3.4,
      painted: {
        strokes: along([-26, -31, 0, -26, 27, -31], 9, (x, y, way) =>
          line([x - 2, y + 4, x + 2 + way, y - 4], 1.6, { strength: 0.7 }),
        ),
      },
    },
  ],
  nearArm: sleeve("#a42c80"),
  farArm: sleeve("#6e1c62"),
  nearLeg: bootOf("#6a3a9c"),
  farLeg: bootOf("#4c2a78"),
  // Her hair, tied behind.
  cape: [
    {
      points: [
        0, -10, 18, -19, 32, -12, 48, -21, 64, -12, 80, -14, 98, 0, 82, 10, 66,
        10, 50, 19, 34, 11, 18, 17, 0, 9,
      ],
      colors: [HAIR],
      outer: 4.5,
      cut: (x) => (x < 32 ? 0 : x < 65 ? 1 : 2),
      painted: {
        high: "#c886f0",
        strokes: [
          ...between(
            [0, -5, 18, -12, 33, -7, 49, -14, 65, -7, 90, 0],
            [0, 5, 18, 12, 33, 7, 49, 13, 65, 6, 90, 1],
            5,
            (points) => line(points, 2, { strength: 0.7 }),
          ),
          ...[32, 65].map((x) =>
            line([x, -12, x + 2, 0, x, 11], 6, { paint: LEAF, strength: 1 }),
          ),
        ],
      },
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
      outer: 4,
      painted: {
        high: "#ffcf8a",
        strokes: [
          ...between(
            [-56, -2, 40, -1, 112, -2],
            [-56, 2, 40, 2, 112, 2],
            2,
            (points) => line(points, 1.4, { strength: 0.6 }),
          ),
          ...[-34, -26, 58, 66].map((x) =>
            line([x, -5, x + 5, 5], 3, { paint: LEAF_LIGHT, strength: 0.9 }),
          ),
        ],
      },
    },
    {
      points: [114, 16, 114, 54, 90, 60, 72, 50, 72, 20, 90, 10],
      colors: [GLOW],
      light: 1.7,
      outer: 4.5,
      inner: 2.4,
      cut: (_, y) => Math.floor((y - 28) / 14),
      painted: {
        deep: "#6cc430",
        high: "#dcff5a",
        strokes: (
          [
            [98, 28, 5],
            [84, 40, 4],
            [104, 46, 3.4],
          ] as const
        ).flatMap(([x, y, r]) => [
          wash([x, y, x + 0.5, y], r * 2.4, 0.9, "#fffbd0"),
          spot(round(x + 1, y, r * 0.5, r * 0.34), "#3a4a1a"),
        ]),
      },
    },
    {
      points: [125, 17, 125, 53, 112, 57, 112, 13],
      colors: [GOLD],
      isSharp: true,
      outer: 3.6,
      painted: {
        strokes: along([118, 18, 118, 53], 5, (x, y) =>
          line([x - 5, y, x + 5, y], 1.8, { strength: 0.7 }),
        ),
      },
    },
  ],
  weaponLength: 143,
  glow: {
    color: "#8a3ab8",
    floor: "#d878ff",
    lamp: { x: 94, y: 35, reach: 82, color: "#8ae83a" },
  },
  // Nobody is in the lantern while they are out, and it is dark while it rests.
  cover: {
    glass: darkLantern,
    isShown: (run) => !!gardenOf(run)?.swarm || isBreathing(run),
  },
  bladeLight: ["#eaffae", "#c8ff5a", "#f6ffd6"],
  ownColors: [BLOOM, PLUM, GLOW, LEAF],
}
