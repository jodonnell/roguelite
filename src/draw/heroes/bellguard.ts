import {
  type BellguardKnack,
  MOST_TOLLS,
} from "@/src/sim/heroes/knacks/bellguard"
import type { Run } from "@/src/sim/state"
import { between, line, type Painted, spot, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { easeOut, overshoot } from "../pose"
import { NIGHT } from "./faces"
import type { HeroGlass } from "./figure"
import { guardMoves, loaded, rocking, ROCKS_FOR } from "./guardMoves"
import { bellguardLife } from "./life/bellguard"
import { armOf, legOf } from "./limbs"
import { aim, type Change, type Moves } from "./moves"

const BRONZE = "#e39a35"
const DARK_BRONZE = "#b8702c"
const BRONZE_DEEP = "#8a3a34"
const GOLD = "#ffcf4a"
const GOLD_DEEP = "#c0702a"
const TEAL = "#23a59a"
const LEATHER = "#7a3f2a"
const STEEL = ["#e4f2ff", "#d3e6fa"]
const HAND = "#a8683f"
const GLOW = "#ffe27a"

const eye = (points: readonly number[]): Shape => ({
  points,
  colors: [GLOW],
  isSharp: true,
  light: 1.7,
  outer: 2,
})

/** What grows on old bronze, wherever rain has stood. */
const VERDIGRIS = "#4fc0a8"
const ENGRAVED = "#6a2e2a"

/**
 * His panes are as they always were, and calmer than those of all others. Only
 * the light on them is finer, and a few strokes say what they are made of.
 */
const lit = (glass: Glass): Glass =>
  glass.map((shape) => ({
    ...shape,
    light: (shape.light ?? 0.92) * 0.88,
    painted: { relief: 0.7, depth: 0.55, round: 13, ...shape.painted },
  }))

/** A limb has two parts, and each is painted in its own way. */
const limb = (glass: Glass, ...paints: readonly Painted[]): Glass =>
  lit(glass.map((shape, i) => ({ ...shape, painted: paints[i] })))
const sleevePaint: Painted = {
  deep: "#144a78",
  high: "#7ae8d0",
  strokes: [
    line([4, -8, 10, 0, 6, 8], 1.7, { strength: 0.45 }),
    line([24, -8, 29, 0, 26, 8], 1.7, { strength: 0.45 }),
  ],
}
const mitt: Painted = {
  high: "#f0b080",
  round: 8,
  strokes: [line([47, 3, 52, 1, 57, 1], 1.7, { strength: 0.6 })],
}
const boot: Painted = {
  high: "#f0a068",
  round: 9,
  strokes: [
    line([-11, 34, 6, 35, 27, 34], 1.8, { strength: 0.6 }),
    wash([4, 19, 18, 23, 25, 28], 4, 0.4, "light"),
    line([-9, 18, 4, 19, 10, 17], 1.6, { strength: 0.45 }),
  ],
}

/** The big bronze bell that it wears, with a crack in it. */
const helm: Glass = [
  {
    points: [
      -11, -104, -15, -126, 4, -138, 23, -126, 19, -104, 9, -104, 11, -121, 4,
      -126, -4, -121, -2, -104,
    ],
    colors: [GOLD],
    painted: {
      deep: GOLD_DEEP,
      high: "#fff0a8",
      strokes: [wash([-8, -106, 0, -110, 14, -106], 6, 0.4, VERDIGRIS)],
    },
  },
  {
    points: [-50, -14, -42, -60, -28, -96, 4, -108, 36, -96, 50, -60, 57, -14],
    colors: [BRONZE],
    light: 1.05,
    cut: (x, y) => (y < -64 ? 0 : 3) + (x < -20 ? 0 : x < 30 ? 1 : 2),
    painted: {
      deep: BRONZE_DEEP,
      high: "#ffbc38",
      round: 34,
      relief: 0.9,
      depth: 0.75,
      strokes: [
        // One long light, as on anything that was cast in one piece.
        wash([24, -96, 34, -72, 41, -40, 45, -22], 8, 0.4, "#ffe88a"),
        // Two rings that the founder turned into it, above the rim.
        line([-49, -26, -20, -22, 4, -21, 30, -22, 54, -26], 1.8, {
          width: [1.8],
          paint: ENGRAVED,
          strength: 0.75,
        }),
        line([-50, -21, -20, -17, 4, -16, 30, -17, 55, -21], 1.4, {
          width: [1.4],
          paint: ENGRAVED,
          strength: 0.6,
        }),
        wash([-26, -95, -8, -103, 14, -104], 6, 0.26, VERDIGRIS),
        wash([-46, -22, -43, -42, -39, -56], 7, 0.26, VERDIGRIS),
        // The sword of somebody who isn't around any more.
        line([-36, -50, -31, -42, -29, -35], 1.6, {
          paint: ENGRAVED,
          strength: 0.6,
        }),
      ],
    },
  },
  {
    points: [
      -31, -88, -28, -87, -31, -78, -25, -72, -29, -63, -31, -64, -28, -72, -34,
      -78,
    ],
    colors: [NIGHT],
    isSharp: true,
    light: 0.4,
    outer: 2,
  },
  {
    points: [-66, 4, -52, -17, 4, -10, 58, -17, 74, 4, 4, 12],
    colors: [DARK_BRONZE],
    cut: (x) => Math.floor(x / 27),
    painted: {
      deep: BRONZE_DEEP,
      high: "#ffb860",
      round: 12,
      relief: 1,
      depth: 0.7,
      strokes: [
        wash([-50, -9, 4, -3, 60, -9], 5, 0.4, "light"),
        wash([-62, 4, -30, 7, 4, 9, 40, 6, 70, 4], 4, 0.4),
      ],
    },
  },
  {
    points: [-6, -58, 56, -58, 58, -31, -8, -29],
    colors: [NIGHT],
    light: 0.5,
    painted: { relief: 0.5, round: 9, deep: "#0e0620", high: "#2a1a58" },
  },
]

const bellOf = ({ hero }: Run): BellguardKnack | null =>
  hero.knack?.of === "bellguard" ? hero.knack : null

/** How many tolls ring in his sword, also while the blow that they went into cuts. */
export const tollsOf = (run: Run): number => {
  const knack = bellOf(run)
  if (!knack) return 0
  const key = run.hero.move === "swing" ? `swing ${run.hero.swings}` : ""
  // A blow that he has caught and not paid back yet rings in it as loud as can be.
  if (knack.owed > 0 || knack.paying?.key === key) return MOST_TOLLS
  const isCutting = knack.mighty?.key === key
  return Math.max(knack.tolls, isCutting ? (knack.mighty?.tolls ?? 0) : 0)
}

/** All of him is under the bell, but for the tips of his boots. */
const underBell: Change = {
  tall: 1.1,
  bodyY: 24,
  helmX: -8,
  helmY: 49,
  weaponX: -34,
  weaponY: -66,
  weaponTurn: -3.3,
  farHandX: -20,
  farHandY: -50,
  nearHandX: 14,
  nearHandY: -50,
  nearLegX: 32,
  farLegX: -24,
}
/** The bell leans back against the way that it slides. */
const sliding: Change = {
  ...underBell,
  y: -6,
  lean: 0.1,
  nearLegX: 44,
  nearLegY: -6,
}
/** It drops with him, and his boots hang out below. */
const dropping: Change = {
  ...underBell,
  helmY: 42,
  nearLegX: 20,
  nearLegTurn: 0.2,
  farLegTurn: -0.2,
  weaponTurn: -2.3,
  weaponY: -72,
}
/** It is down over his eyes, and he feels his way with a hand out. */
const blinded = (time: number): Change => {
  const sway = Math.sin(time * 0.2)
  return {
    lean: sway * 0.1,
    bodyY: 8,
    bodyTurn: sway * 0.08,
    helmX: -2 + sway * 6,
    helmY: 43,
    helmTurn: 0.12 + Math.sin(time * 0.2 + 1) * 0.2,
    weaponX: -44,
    weaponY: -40,
    weaponTurn: -3.24,
    farHandX: -44,
    farHandY: -40,
    nearHandX: 88,
    nearHandY: -44 + Math.sin(time * 0.31) * 16,
    nearLegX: 22 + Math.sin(time * 0.42) * 7,
    nearLegY: -Math.max(0, Math.cos(time * 0.42)) * 10,
    farLegX: -20 + Math.sin(time * 0.42) * 7,
    farLegY: -Math.max(0, -Math.cos(time * 0.42)) * 10,
  }
}

const isDazed = (run: Run) => bellOf(run)?.bell === "over"

const knack: Moves["knack"] = (run, clock) => {
  const { hero, freeze } = run
  const { time } = clock
  const bell = bellOf(run)
  // As it rings he is free already, but all stands still for a moment.
  const isRinging = freeze > 0 && bell?.bell === "worn" && bell.bellSteps === 0
  if (!isRinging && hero.move === "free" && bell?.bell === "worn") {
    const { answers, rest, bellSteps } = bell
    // However he comes out of it, it goes up first, and then finds its place again.
    if ((answers || rest > 0) && bellSteps < ROCKS_FOR)
      return aim("rocking", 3, easeOut, rocking(run, clock, bellSteps))
    // What he has caught is in his sword, and it is seen that he means to give it back.
    if (answers) return aim("loaded", 5, overshoot, loaded(run, clock))
  }
  if (hero.move !== "knack" && !isRinging) return null
  if (isDazed(run)) {
    return aim("blinded", 6, overshoot, blinded(time))
  }
  if (!hero.isGrounded) return aim("dropping", 3, easeOut, dropping)
  return Math.abs(hero.vx) > 6
    ? aim("sliding", 3, easeOut, sliding)
    : aim("under the bell", 3, overshoot, underBell)
}

/** How brightly the sword glows, by the tolls that ring in it. */
const GLOWS = [0, 0.55, 0.8, 1]

export const bellguard: HeroGlass = {
  moves: { knack, ...guardMoves },
  weaponGlow: { color: "#ffc62e", much: (run) => GLOWS[tollsOf(run)] },
  isBlind: isDazed,
  isCovered: (run) => (bellOf(run)?.bell ?? "worn") !== "worn",
  helm: lit(helm),
  eyes: {
    calm: [
      eye([-21, -8, -7, -9, -6, 7, -20, 8]),
      eye([8, -9, 21, -8, 20, 8, 8, 7]),
    ],
    tired: [
      eye([-22, 3, -7, -3, -6, 7, -20, 8]),
      eye([8, -3, 21, 3, 20, 8, 8, 7]),
    ],
    fierce: [
      eye([-25, -8, -4, -1, -6, 8, -22, 7]),
      eye([5, -1, 23, -8, 21, 7, 7, 8]),
    ],
    hurt: [
      eye([-24, -10, -5, 0, -24, 10, -22, 4, -14, 0, -22, -4]),
      eye([23, -10, 5, 0, 23, 10, 21, 4, 14, 0, 21, -4]),
    ],
  },
  faces: {
    glad: [
      eye([-24, 7, -20, -5, -14, -8, -8, -5, -4, 7, -10, 1, -14, -1, -18, 1]),
      eye([5, 7, 9, -5, 15, -8, 21, -5, 25, 7, 19, 1, 15, -1, 11, 1]),
    ],
    wide: [
      eye([-24, -12, -6, -13, -5, 11, -23, 12]),
      eye([6, -13, 24, -12, 23, 12, 7, 11]),
    ],
  },
  weight: bellguardLife,
  body: lit([
    {
      points: [-34, -66, 34, -66, 42, -16, 34, 6, -32, 6, -40, -16],
      colors: [TEAL],
      cut: (x) => (x < -8 ? 1 : 2),
      painted: {
        deep: "#144a78",
        high: "#7ae8d0",
        round: 24,
        depth: 0.7,
        strokes: [
          ...between(
            [-28, -52, -26, -38, -29, -24],
            [28, -52, 27, -38, 30, -24],
            4,
            (points) => line(points, 1.8, { strength: 0.45 }),
          ),
          ...between([-24, -8, -27, 4], [26, -8, 31, 4], 5, (points) =>
            line(points, 1.8, { strength: 0.45 }),
          ),
          // The bell keeps the light off his shoulders.
          wash([-36, -64, 0, -60, 36, -64], 13, 0.5),
        ],
      },
    },
    {
      points: [-41, -23, 41, -23, 40, -8, -40, -8],
      colors: [LEATHER],
      isSharp: true,
      painted: {
        high: "#d88a50",
        round: 7,
        strokes: [-31, -22, 21, 30].map((x) =>
          spot([x - 1.6, -17, x + 1.6, -17, x + 1.6, -14, x - 1.6, -14], GOLD),
        ),
      },
    },
    {
      points: [-10, -27, 11, -27, 11, -4, -10, -4],
      colors: [GOLD],
      isSharp: true,
      light: 1.1,
      painted: {
        deep: GOLD_DEEP,
        high: "#fff0a8",
        round: 5,
        // A small bell, so that he knows which side is the front.
        strokes: [
          line(
            [
              -4, -9.5, -2, -13, -1.5, -19, 0.5, -21.5, 2.5, -19, 3, -13, 5,
              -9.5, -4, -9.5,
            ],
            1.5,
            { width: [1.5], paint: ENGRAVED, strength: 0.8 },
          ),
        ],
      },
    },
  ]),
  nearArm: limb(armOf("#2bb5a6", HAND), sleevePaint, mitt),
  farArm: limb(armOf("#1f8f8c", HAND), sleevePaint, mitt),
  nearLeg: limb(legOf("#a55c3a"), {}, boot),
  farLeg: limb(legOf("#8a4a30"), {}, boot),
  cape: lit([
    {
      points: [
        0, -18, 26, -25, 54, -26, 92, -37, 82, -14, 108, -3, 84, 8, 95, 31, 57,
        24, 26, 23, 0, 16,
      ],
      colors: ["#ffb52e", "#ffa51e"],
      isSharp: true,
      cut: (x, y) => Math.floor((x + y * 0.25) / 29),
      painted: {
        deep: GOLD_DEEP,
        high: "#ffd84a",
        round: 11,
        depth: 0.8,
        strokes: [
          line([4, -6, 30, -9, 60, -12, 82, -18], 2, {
            paint: ENGRAVED,
            strength: 0.5,
          }),
          line([4, 5, 30, 8, 56, 10, 78, 17], 2, {
            paint: ENGRAVED,
            strength: 0.5,
          }),
          wash([10, -12, 40, -17, 70, -21], 5, 0.3, "#ffe88a"),
        ],
      },
    },
  ]),
  weapon: lit([
    { points: [-20, 0, -13, -9, -4, 0, -13, 9], colors: [GOLD], light: 1.1 },
    {
      points: [-8, -5, 16, -5, 16, 5, -8, 5],
      colors: [LEATHER],
      isSharp: true,
    },
    {
      // A blade like a leaf, with a nick in it.
      points: [
        22, -15, 60, -18, 92, -20, 98, -12, 106, -20, 126, -20, 150, -15, 170,
        4, 150, 17, 122, 21, 22, 19,
      ],
      colors: STEEL,
      isSharp: true,
      light: 1.05,
      cut: (_, y) => (y < 1 ? 1 : 2),
      painted: {
        deep: "#6a6cc0",
        high: "#ffffff",
        round: 14,
        depth: 0.6,
        strokes: [
          wash([26, 12, 90, 14, 150, 10, 164, 5], 9, 0.26),
          line([30, -9, 80, -11, 146, -8], 1.5, {
            paint: "light",
            strength: 0.7,
          }),
          // It has been sharpened often, and never by a smith.
          ...[62, 74, 112, 124].map((x) =>
            line([x, 16, x + 6, 11], 1.4, { strength: 0.4 }),
          ),
        ],
      },
    },
    {
      points: [12, -34, 26, -31, 26, 31, 12, 34],
      colors: ["#ffc23a"],
      isSharp: true,
      painted: { deep: GOLD_DEEP, high: "#fff0a8", round: 6 },
    },
  ]),
  weaponLength: 170,
  glow: { color: "#b87a2a", floor: "#ffb84a" },
  bladeLight: ["#fff2b8", "#ffd45a", "#ffe48a"],
  ownColors: [GOLD, TEAL, BRONZE, "#ffb52e"],
}
