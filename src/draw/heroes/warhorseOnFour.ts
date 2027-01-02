import {
  isAtFullTilt,
  isGalloping,
  STAMP_AT,
} from "@/src/sim/heroes/knacks/warhorse"
import type { Run } from "@/src/sim/state"
import { along, between, line, round, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { easeOut, overshoot, swingOver } from "../pose"
import type { HeroGlass } from "./figure"
import { aim, type Change, hold, type Moves, type Swing } from "./moves"
import {
  COAT,
  COAT_DEEP,
  COAT_LIGHT,
  COBALT,
  COBALT_DEEP,
  COBALT_LIGHT,
  CREAM,
  CREAM_DEEP,
  CREAM_LIGHT,
  DARK_COAT,
  GOLD,
  HOOF,
} from "./warhorseColors"

/*
 * The war horse walks on its hind legs, as it has manners. But at a gallop it forgets
 * them, and is a horse: on all four, stretched out, with an empty saddle on its back. So
 * it is as it rears for one, and in the two blows that end one: the lance, and the stamp.
 */

/** The lance hangs at its side, and stays level whatever goes on beside it. */
const lance = (lean: number, turn = 0): Change => ({
  weaponX: 34,
  weaponY: -58,
  weaponTurn: -lean + turn,
})
/** Where its forehooves are. */
const fore = (
  nearHandX: number,
  nearHandY: number,
  farHandX: number,
  farHandY: number,
): Change => ({ nearHandX, nearHandY, farHandX, farHandY })

/**
 * It stretches out as far as it goes, and then all its hooves are under it at once. At
 * full tilt it lies lower, and reaches farther.
 */
const galloping = (stride: number, low: number): Change => {
  const reach = Math.cos(stride)
  const late = Math.cos(stride - 0.8)
  const lifts = Math.sin(stride)
  const lateLifts = Math.sin(stride - 0.8)
  const far = 1 + low * 0.2
  // It rocks: its breast goes up as its forelegs go out.
  const lean = 0.02 + low * 0.04 - lifts * -0.07
  return {
    lean,
    tall: 1 - reach * 0.03 - low * 0.03,
    y: -Math.max(0, -reach) * 15,
    bodyY: -7 + low * 3,
    helmX: reach * 5 + low * 6,
    helmY: -lateLifts * 4 + low * 6,
    helmTurn: 0.12 + low * 0.1 - lateLifts * 0.08,
    ...lance(lean),
    ...fore(
      52 + reach * 44 * far,
      -6 - Math.max(0, -lifts) * 30,
      40 + late * 44 * far,
      -6 - Math.max(0, -lateLifts) * 30,
    ),
    nearLegX: -48 - reach * 10 * far,
    nearLegY: -Math.max(0, lifts) * 12,
    nearLegTurn: reach * 0.95 * far,
    farLegX: -60 - late * 10 * far,
    farLegY: -Math.max(0, lateLifts) * 12,
    farLegTurn: late * 0.95 * far,
  }
}
/** As over a fence, all stretched out, and then it looks for the ground. */
const leaping = (vy: number): Change => {
  const down = Math.max(-1, Math.min(1, vy / 16))
  const lean = down * 0.2
  return {
    lean,
    helmTurn: 0.02 + down * 0.12,
    ...lance(lean),
    ...fore(88 - down * 10, -44 + down * 26, 76 - down * 14, -56 + down * 26),
    nearLegX: -58,
    nearLegY: -6,
    nearLegTurn: 1.15 - down * 0.7,
    farLegX: -66,
    farLegY: -4,
    farLegTurn: 0.95 - down * 0.7,
  }
}
/** Down it comes from its hind legs, and is off. */
const dropping: Change = {
  lean: -0.5,
  tall: 1.04,
  helmTurn: 0.1,
  ...lance(-0.5),
  ...fore(74, -62, 58, -78),
  nearLegX: -40,
  nearLegTurn: 0.3,
  farLegX: -58,
  farLegTurn: 0.6,
}
/** It looks the other way already, and sits down on its hocks as it slides on. */
const wheeling: Change = {
  lean: -0.3,
  tall: 0.94,
  bodyY: 10,
  helmX: 6,
  helmTurn: -0.1,
  ...lance(-0.3, 0.1),
  ...fore(66, -50, 84, -66),
  nearLegX: -30,
  nearLegTurn: 0.75,
  farLegX: -46,
  farLegTurn: 1,
}
const DROP_STEPS = 4
/** As on a monument: up on its haunches, and its forehooves beat the air. */
const rearing = (time: number): Change => {
  const paw = Math.sin(time * 0.7) * 9
  return {
    lean: -0.86,
    tall: 1.04,
    y: -34,
    helmTurn: 0.5,
    helmX: 4,
    ...lance(-0.86, -0.5),
    ...fore(86, -34 + paw, 70, -62 - paw),
    nearLegX: -34,
    nearLegTurn: 0.9,
    farLegX: -52,
    farLegTurn: 1.05,
  }
}
/** Both forehooves are in the floor, with all of the horse over them. */
const stamping: Change = {
  lean: 0.2,
  tall: 0.96,
  y: -4,
  helmX: 8,
  helmY: 8,
  helmTurn: 0.24,
  ...lance(0.2, -0.16),
  ...fore(64, 2, 48, 4),
  nearLegX: -60,
  nearLegY: -16,
  nearLegTurn: 0.55,
  farLegX: -74,
  farLegY: -12,
  farLegTurn: 0.8,
}

/** It sits back with the lance at its side, and then all of it goes into the point. */
const joust: Swing = {
  windup: {
    lean: -0.14,
    tall: 0.94,
    bodyX: -12,
    helmX: -6,
    helmTurn: 0.2,
    ...hold(-2, -58, 0.14),
    ...fore(66, -34, 48, -46),
    nearLegX: -38,
    nearLegTurn: -0.45,
    farLegX: -56,
    farLegTurn: -0.25,
  },
  cuts: [
    {
      lean: 0.06,
      tall: 0.9,
      bodyX: 24,
      helmX: 14,
      helmY: 8,
      helmTurn: 0.16,
      ...hold(74, -56, -0.06),
      ...fore(112, -20, 96, -38),
      nearLegX: -66,
      nearLegTurn: 1.25,
      farLegX: -82,
      farLegTurn: 1.45,
    },
  ],
  ease: (part) => 1 - (1 - part) ** 5,
}

const moves: Partial<Moves> = {
  // So long is one bound, in which it needs all four.
  stride: 250,
  idle: () => ({ ...hold(34, -58, 0), ...fore(52, -6, 40, -6) }),
  swings: [joust],
  knack({ hero }, { stride, time }) {
    const { knack } = hero
    if (knack?.of !== "warhorse") return null
    if (hero.move === "swing") return null
    if (knack.phase === "rear") return aim("rear", 8, easeOut, rearing(time))
    if (knack.phase === "stamp") {
      return knack.steps < STAMP_AT
        ? aim("digIn", STAMP_AT - 2, easeOut, rearing(time))
        : aim("stamp", 2, overshoot, stamping)
    }
    if (knack.phase === "wheel") return aim("wheel", 4, easeOut, wheeling)
    if (!hero.isGrounded) return aim("leap", 6, easeOut, leaping(hero.vy))
    if (knack.steps < DROP_STEPS) return aim("drop", 2, overshoot, dropping)
    return aim(
      "gallop",
      5,
      swingOver,
      galloping(stride, isAtFullTilt(knack) ? 1 : 0),
    )
  },
}

const hoofAt = (x: number): Glass[number] => ({
  points: [x - 15, 30, x + 15, 30, x + 23, 47, x - 16, 47],
  colors: [HOOF],
  isSharp: true,
  outer: 4.5,
  painted: {
    high: "#c89ae8",
    strokes: [line([x - 13, 40, x + 19, 40], 2, { strength: 0.6 })],
  },
})
const tuftAt = (x: number): Glass[number] => ({
  points: [
    x - 14,
    10,
    x,
    7,
    x + 14,
    10,
    x + 21,
    30,
    x + 12,
    28,
    x + 5,
    37,
    x - 3,
    29,
    x - 13,
    36,
    x - 21,
    27,
  ],
  colors: [CREAM],
  outer: 4,
  painted: {
    deep: CREAM_DEEP,
    high: CREAM_LIGHT,
    strokes: between(
      [x - 10, 13, x - 15, 30],
      [x + 11, 13, x + 15, 28],
      4,
      (points) => line(points, 2, { strength: 0.55 }),
    ),
  },
})
/** A hind leg: a round haunch, a hock, and a tuft of cream over the hoof. */
const hindLeg = (coat: string): Glass => [
  {
    points: [
      -24, -22, -4, -34, 20, -28, 26, -8, 16, 8, 8, 20, -12, 20, -14, 6, -26,
      -6,
    ],
    colors: [coat],
    outer: 4.5,
    painted: {
      deep: COAT_DEEP,
      high: COAT_LIGHT,
      round: 16,
      strokes: [wash([-2, -24, 12, -18, 14, -6], 8, 0.4, "light")],
    },
  },
  hoofAt(0),
  tuftAt(0),
]
/** A foreleg, which points right from the breast, as an arm does. */
const foreLeg = (coat: string): Glass => [
  {
    points: [50, -14, 66, -18, 68, 12, 50, 14],
    colors: [HOOF],
    isSharp: true,
    outer: 4.5,
    painted: { high: "#c89ae8" },
  },
  {
    points: [
      -16, -17, 10, -18, 30, -11, 42, -12, 42, 11, 30, 10, 10, 17, -16, 15,
    ],
    colors: [coat],
    outer: 4.5,
    painted: { deep: COAT_DEEP, high: COAT_LIGHT, round: 12 },
  },
  {
    points: [
      30, -12, 50, -20, 48, -11, 57, -5, 49, 2, 56, 11, 46, 18, 30, 12, 27, 0,
    ],
    colors: [CREAM],
    outer: 4,
    painted: {
      deep: CREAM_DEEP,
      high: CREAM_LIGHT,
      strokes: between([32, -9, 49, -14], [32, 9, 47, 13], 4, (points) =>
        line(points, 2, { strength: 0.55 }),
      ),
    },
  },
]

/** Its barrel, and over it the cloth of a tournament, with a saddle that is empty. */
const barrel: Glass = [
  {
    points: [
      -84, -66, -70, -86, -40, -90, 0, -86, 36, -92, 58, -76, 62, -50, 44, -30,
      0, -24, -50, -28, -78, -40,
    ],
    colors: [COAT],
    light: 1.05,
    outer: 5.5,
    painted: {
      deep: COAT_DEEP,
      high: COAT_LIGHT,
      round: 28,
      hatch: 0.1,
      grain: 0.1,
      strokes: [wash([-76, -70, -62, -80, -44, -82], 10, 0.5, "light")],
    },
  },
  {
    points: [
      -52, -92, -20, -90, 16, -90, 40, -92, 46, -60, 42, -20, -4, -14, -58, -20,
      -62, -56,
    ],
    colors: [COBALT],
    light: 1.08,
    outer: 5,
    painted: {
      deep: COBALT_DEEP,
      high: COBALT_LIGHT,
      round: 24,
      hatch: 0.12,
      grain: 1.5,
      strokes: [
        ...between([-46, -80, -52, -26], [32, -82, 34, -26], 5, (points) =>
          line(points, 2.2, { strength: 0.45 }),
        ),
        line(
          [-21, -30, -27, -43, -23, -57, -12, -62, -1, -57, 3, -43, -3, -30],
          8,
          { width: [6.5], paint: GOLD, strength: 1, soft: 0.5 },
        ),
      ],
    },
  },
  {
    points: [
      -62, -26, -4, -19, 46, -26, 47, -13, 36, -4, 26, -13, 14, -2, 3, -11, -9,
      -1, -20, -11, -32, -2, -43, -12, -54, -5, -64, -14,
    ],
    colors: [GOLD],
    light: 1.05,
    outer: 4,
    painted: {
      deep: "#7a2a5a",
      high: "#fff6a0",
      round: 8,
      strokes: [line([-60, -20, -4, -13, 44, -20], 1.8, { strength: 0.6 })],
    },
  },
  {
    // Nobody sits in it, and it is kept oiled.
    points: [
      -42, -104, -34, -108, -26, -96, -8, -94, 6, -100, 12, -112, 20, -108, 18,
      -90, 4, -80, -26, -80, -38, -88,
    ],
    colors: ["#7a3f2a"],
    outer: 4.5,
    painted: {
      deep: "#3a1438",
      high: "#ffb47a",
      round: 9,
      strokes: along([-32, -88, -10, -86, 12, -90], 5, (x, y) =>
        spot(round(x, y, 1.6), GOLD),
      ),
    },
  },
]

const isOnFour = ({ hero, ending, weapon }: Run) => {
  const { knack, move, swings, isHigh } = hero
  if (knack?.of !== "warhorse" || ending) return false
  const { phase, heavySwing } = knack
  // What it has found is swung, and for that it gets up.
  if (move === "swing") return heavySwing === swings && !isHigh && !weapon
  if (move === "knack") return phase === "rear" || phase === "stamp"
  return move === "free" ? isGalloping(knack) : phase === "wheel"
}

/** The same horse at a gallop: its head, its tail and its lance are as they were. */
export const onFour = (upright: HeroGlass): HeroGlass["other"] => ({
  isNow: isOnFour,
  glass: {
    ...upright,
    moves,
    isThrust: true,
    isArmInFront: true,
    anatomy: {
      ...upright.anatomy,
      leg: 46,
      neck: { x: 34, y: -62, turn: 0 },
      nearShoulder: { x: 44, y: -42 },
      farShoulder: { x: 32, y: -44 },
      arm: 54,
      cape: { x: -76, y: -74 },
      hanging: [0.9, 0.5, 0.2, 0.05, 0].map((by) => Math.PI / 2 + by),
    },
    body: barrel,
    nearArm: foreLeg(COAT),
    farArm: foreLeg(DARK_COAT),
    nearLeg: hindLeg(COAT),
    farLeg: hindLeg(DARK_COAT),
  },
})
