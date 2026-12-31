import type { BellguardKnack } from "@/src/sim/heroes/knacks/bellguard"
import type { Run } from "@/src/sim/state"
import type { Glass, Shape } from "../glass/paintPart"
import { easeOut, overshoot } from "../pose"
import { NIGHT } from "./faces"
import type { HeroGlass } from "./figure"
import { guardMoves } from "./guardMoves"
import { armOf, legOf } from "./limbs"
import { aim, type Change, type Moves } from "./moves"

const BRONZE = "#e39a35"
const DARK_BRONZE = "#b8702c"
const GOLD = "#ffcf4a"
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

/** His panes are as they always were. Only the light on them is finer. */
const lit = (glass: Glass): Glass =>
  glass.map((shape) => ({
    ...shape,
    light: (shape.light ?? 0.92) * 0.86,
    painted: { relief: 0.6, depth: 0.45, high: shape.colors[0] },
  }))

/** The big bronze bell that it wears, with a crack in it. */
const helm: Glass = [
  {
    points: [
      -11, -104, -15, -126, 4, -138, 23, -126, 19, -104, 9, -104, 11, -121, 4,
      -126, -4, -121, -2, -104,
    ],
    colors: [GOLD],
  },
  {
    points: [-50, -14, -42, -60, -28, -96, 4, -108, 36, -96, 50, -60, 57, -14],
    colors: [BRONZE],
    light: 1.05,
    cut: (x, y) => (y < -64 ? 0 : 3) + (x < -20 ? 0 : x < 30 ? 1 : 2),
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
  },
  {
    points: [-6, -58, 56, -58, 58, -31, -8, -29],
    colors: [NIGHT],
    light: 0.5,
  },
]

const bellOf = ({ hero }: Run): BellguardKnack | null =>
  hero.knack?.of === "bellguard" ? hero.knack : null

/** How many tolls ring in his sword, also while the blow that they went into cuts. */
export const tollsOf = (run: Run): number => {
  const knack = bellOf(run)
  if (!knack) return 0
  const isCutting =
    run.hero.move === "swing" &&
    knack.mighty?.key === `swing ${run.hero.swings}`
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

const knack: Moves["knack"] = (run, { time }) => {
  const { hero, freeze } = run
  const bell = bellOf(run)
  // As it rings he is free already, but all stands still for a moment.
  const isRinging = freeze > 0 && bell?.bell === "worn" && bell.bellSteps === 0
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
  body: lit([
    {
      points: [-34, -66, 34, -66, 42, -16, 34, 6, -32, 6, -40, -16],
      colors: [TEAL],
      cut: (x) => (x < -8 ? 1 : 2),
    },
    {
      points: [-41, -23, 41, -23, 40, -8, -40, -8],
      colors: [LEATHER],
      isSharp: true,
    },
    {
      points: [-10, -27, 11, -27, 11, -4, -10, -4],
      colors: [GOLD],
      isSharp: true,
      light: 1.1,
    },
  ]),
  nearArm: lit(armOf("#2bb5a6", HAND)),
  farArm: lit(armOf("#1f8f8c", HAND)),
  nearLeg: lit(legOf("#a55c3a")),
  farLeg: lit(legOf("#8a4a30")),
  cape: lit([
    {
      points: [
        0, -18, 26, -25, 54, -26, 92, -37, 82, -14, 108, -3, 84, 8, 95, 31, 57,
        24, 26, 23, 0, 16,
      ],
      colors: ["#ffb52e", "#ffa51e"],
      isSharp: true,
      cut: (x, y) => Math.floor((x + y * 0.25) / 29),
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
    },
    {
      points: [12, -34, 26, -31, 26, 31, 12, 34],
      colors: ["#ffc23a"],
      isSharp: true,
    },
  ]),
  weaponLength: 170,
  glow: { color: "#b87a2a", floor: "#ffb84a" },
  bladeLight: ["#fff2b8", "#ffd45a", "#ffe48a"],
  ownColors: [GOLD, TEAL, BRONZE, "#ffb52e"],
}
