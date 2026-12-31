import type { PointData } from "pixi.js"
import { mix } from "../between"
import type { Shape } from "../glass/paintPart"
import { eyesOf, line, oval } from "./faces"
import type { HeroGlass } from "./figure"
import { armOf, legOf } from "./limbs"
import { YARN } from "./knacks/yarn/glass"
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
import { easeOut, overshoot, swingOver } from "../pose"
import { TIGHT_STEPS } from "@/src/sim/heroes/knacks/yarn/tug"
import type { Run } from "@/src/sim/state"

const SKIN = "#ffbc92"
const HAIR = ["#eef0fa", "#dcdff0"]
const COAT = ["#a88ae8", "#9a7ade"]
const FRONT = "#fff0c0"
const GOLD = "#ffcf4a"
const PLUM = ["#6f3fb0", "#6236a0"]

/** One hand on her back, as she was taught. */
const handOnBack: Change = { farHandX: -46, farHandY: -46 }

/** Small quick steps under a back that stays straight. */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  return {
    lean: 0.06,
    bodyY: 1 - Math.abs(lift) * 4,
    // Upright before her, as if on parade.
    ...hold(66, -72 + Math.abs(lift) * 3, -1.36 + swing * 0.05),
    ...handOnBack,
    nearLegX: 10 + swing * 13,
    nearLegY: -Math.max(0, lift) * 9,
    nearLegTurn: -swing * 0.5,
    farLegX: -8 - swing * 13,
    farLegY: -Math.max(0, -lift) * 9,
    farLegTurn: swing * 0.5,
  }
}

/** It is over before it is seen. */
const lunge = (part: number) => 1 - (1 - part) ** 5

/** The hand goes far back, and the point stays on whoever is before her. */
const enGarde = (turn: number): Change => ({
  lean: -0.16,
  tall: 0.95,
  bodyX: -20,
  bodyTurn: -0.06,
  ...hold(-46, -92, turn),
  farHandX: 44,
  farHandY: -100,
  nearLegX: 26,
  nearLegY: -12,
  nearLegTurn: -0.5,
  farLegX: -20,
  farLegTurn: 0.2,
})
/** A step into it, as long as she is. */
const thrust = (turn: number, tall = 0.9): Change => ({
  lean: 0.14,
  tall,
  bodyX: 36,
  bodyY: 6,
  ...hold(84, -78, turn),
  farHandX: -76,
  farHandY: -106,
  nearLegX: 62,
  nearLegTurn: -0.35,
  farLegX: 4,
  farLegY: -2,
  farLegTurn: 0.95,
})

const wide: Change = {
  nearLegX: 34,
  nearLegTurn: -0.4,
  farLegX: -30,
  farLegTurn: 0.35,
}
/** The needle has just left her hand. */
const thrown = (up: number): Change => ({
  lean: 0.12 - up * 0.2,
  bodyX: 26,
  // Side on, so that the arm that has thrown is all seen.
  bodyTurn: 0.1,
  ...hold(-34, -88, -2.4),
  farHandX: 96 - up * 50,
  farHandY: -66 - up * 70,
  ...wide,
})
/** She sits back into it before she pulls, with both hands on the thread. */
const heaving: Change = {
  lean: 0.16,
  tall: 0.9,
  bodyX: 16,
  bodyY: 8,
  ...hold(80, -70, -0.5),
  farHandX: 70,
  farHandY: -58,
  ...wide,
}
const hauling: Change = {
  lean: -0.34,
  tall: 1.02,
  bodyX: -16,
  helmTurn: -0.12,
  ...holdBoth(-22, -100, -2.5),
  ...wide,
  nearLegX: 44,
  nearLegY: -6,
}
/** Stretched out behind her own rapier, with her shoes in the air. */
const flying = (turn: number): Change => ({
  lean: 1.05 + turn,
  tall: 1.08,
  ...hold(40, -140, -1.35),
  farHandX: 22,
  farHandY: -140,
  helmTurn: -0.6,
  nearLegX: 8,
  nearLegY: 2,
  nearLegTurn: 0.3,
  farLegX: -14,
  farLegY: -4,
  farLegTurn: 0.6,
})
const THROW_STEPS = 7

/** She leans back out of a blow, with her point still on whoever it came from. */
const steppingBack: Change = {
  lean: -0.3,
  tall: 0.94,
  bodyX: -14,
  bodyY: 5,
  ...hold(70, -84, 0.02),
  farHandX: -62,
  farHandY: -112,
  nearLegX: 40,
  nearLegY: -10,
  nearLegTurn: -0.7,
  farLegX: -36,
  farLegTurn: 0.5,
}
/** Level, at whoever is before her: so far she gets. */
const onGuard = (breath: number): Change => ({
  tall: 0.97,
  ...hold(58, -76 + breath, -0.03),
  farHandX: -50,
  farHandY: -100,
})
/** By her arms from the thread, which goes up this way. */
const hanging = (turn: number, sway: number): Change => ({
  lean: turn,
  tall: 1.1,
  ...hold(-30, -64, 2.5),
  nearHandX: 16,
  nearHandY: -144,
  farHandX: 24,
  farHandY: -126,
  helmTurn: -turn * 0.6,
  nearLegX: 12,
  nearLegY: -8,
  nearLegTurn: sway - 0.25,
  farLegX: -8,
  farLegTurn: sway + 0.3,
})
const SLAM_STEPS = 14

/** What her fencing has her do now, with nobody on her hands. */
const fence = (
  { hero, stats, weapon }: Run,
  { time, stride, sinceSlam }: Clock,
) => {
  if (hero.move === "dash" && hero.dashWay === -hero.facing)
    return aim("stepping back", 3, easeOut, steppingBack)
  const isBusy = hero.move !== "free" || hero.conjuring > 0
  const isReady = hero.isGrounded && hero.guard !== 0 && sinceSlam > SLAM_STEPS
  if (weapon || isBusy || !isReady || stats.ownAttack !== "grandmother")
    return null
  if (Math.abs(hero.vx) > 1)
    return aim("walking on guard", 9, swingOver, running(stride), onGuard(0))
  const breath = Math.sin(time * 0.08) * 1.5
  return aim("on guard", 8, swingOver, wide, onGuard(breath))
}

/** How far she leans as she hangs, so that her arms are along the thread. */
export const leanOnThread = ({ hero }: Run, { x, y }: PointData) => {
  const over = hero.y - hero.height / 2 - y
  const turn = Math.atan2((x - hero.x) * hero.facing, Math.max(1, over))
  return Math.max(-1.2, Math.min(1.2, turn))
}

/** What her yarn has her do now. */
const knack = (run: Run, clock: Clock) => {
  const { hero } = run
  if (hero.knack?.of !== "grandmother") return null
  const { needle, pull } = hero.knack
  if (hero.move === "knack" && pull?.kind === "swing") {
    const sway = Math.max(-0.7, Math.min(0.7, hero.vx * hero.facing * 0.03))
    return aim("hanging", 5, easeOut, hanging(leanOnThread(run, pull), sway))
  }
  if (hero.move === "knack") {
    // Steeply up she nearly stands, and level she lies in the air.
    const steep = Math.atan2(-hero.vy, Math.abs(hero.vx))
    return aim("flying", 5, easeOut, flying(-steep * 0.7))
  }
  if (hero.move !== "free") return fence(run, clock)
  if (pull) {
    return pull.steps <= TIGHT_STEPS
      ? aim("heaving", 5, easeOut, heaving)
      : aim("hauling", 5, overshoot, hauling)
  }
  if (needle && !needle.isBack && needle.steps <= THROW_STEPS) {
    const up = Math.max(0, -needle.vy / Math.hypot(needle.vx, needle.vy))
    return aim("thrown", 3, overshoot, thrown(up))
  }
  return fence(run, clock)
}

const moves: Partial<Moves> = {
  idle: (time) => {
    const breath = Math.sin(time * 0.05)
    return {
      bodyY: breath * 1.2,
      nearLegX: 15,
      farLegX: -13,
      ...hold(62, -66 + breath, -0.98 + Math.sin(time * 0.05 - 0.6) * 0.02),
      ...handOnBack,
    }
  },
  running,
  stride: 92,
  rising: {
    tall: 1.04,
    ...hold(64, -76, -1.05),
    ...handOnBack,
    nearLegX: 12,
    nearLegY: -8,
    nearLegTurn: -0.15,
    farLegX: -10,
    farLegY: -4,
    farLegTurn: 0.25,
  },
  // She holds on to her hair.
  falling: (time) => ({
    lean: -0.04,
    ...hold(66, -84, -1.2),
    farHandX: -34,
    farHandY: -144,
    nearLegX: 13,
    nearLegY: -4,
    nearLegTurn: -0.1 + Math.sin(time * 0.45) * 0.28,
    farLegX: -11,
    farLegY: -4,
    farLegTurn: 0.1 - Math.sin(time * 0.45) * 0.28,
  }),
  // She glides, and her feet hardly move.
  dashing: {
    lean: 0.2,
    tall: 0.97,
    ...hold(28, -104, -2.85),
    farHandX: -58,
    farHandY: -56,
    nearLegX: 30,
    nearLegY: -2,
    nearLegTurn: -0.45,
    farLegX: -32,
    farLegY: -4,
    farLegTurn: 0.75,
  },
  // She never cuts: she draws her hand back and thrusts, level, high and low.
  swings: [
    { windup: enGarde(-0.04), cuts: [thrust(-0.05)], ease: lunge },
    { windup: enGarde(0.1), cuts: [thrust(-0.3, 1.02)], ease: lunge },
    { windup: enGarde(-0.24), cuts: [thrust(0.14, 0.84)], ease: lunge },
  ],
  knack,
  slammed: {
    lean: 0.06,
    bodyY: 6,
    nearLegX: 26,
    nearLegTurn: -0.2,
    farLegX: -20,
    farLegTurn: 0.2,
    ...hold(66, -112, 0.8),
    ...handOnBack,
  },
  fallen: fallenWith([50, -17, 0.06], undefined, 0.3),
  // A salute, as at the end of a lesson.
  proud: (time) => ({
    tall: 1.02,
    helmTurn: 0.14 * once((time - 24) / 30),
    ...hold(66, -88, -1.5),
    ...handOnBack,
  }),
  // She tries the rapier in the air: up, across, and back.
  bored: (time) => {
    const cut = Math.sin(time * 0.16)
    return {
      bodyY: 2,
      helmTurn: cut * 0.05,
      ...hold(62 + cut * 6, -80 - cut * 14, -0.72 - cut * 0.42),
      ...handOnBack,
    }
  },
  boredSteps: 118,
}

/** A knitting needle, pushed through her bun from a knob to a tip. */
const needle = (
  [x, y]: readonly [number, number],
  [tipX, tipY]: readonly [number, number],
): Shape[] => {
  const long = Math.hypot(tipX - x, tipY - y)
  const [aside, up] = [((tipY - y) / long) * 5, ((x - tipX) / long) * 5]
  const [nearX, nearY] = [mix(x, tipX, 0.88), mix(y, tipY, 0.88)]
  return [
    {
      points: [
        x + aside,
        y + up,
        nearX + aside,
        nearY + up,
        tipX,
        tipY,
        nearX - aside,
        nearY - up,
        x - aside,
        y - up,
      ],
      colors: ["#ffb040"],
      light: 1.35,
      isSharp: true,
      outer: 3.5,
    },
    { points: oval(x, y, 9), colors: [YARN], light: 1.2, outer: 4.5 },
  ]
}
/** A bit of the yarn she knits with. */
const yarn = (points: readonly number[]): Shape => ({
  points,
  colors: [YARN],
  light: 1.15,
  outer: 3,
})

const button = (x: number, y: number): Shape => ({
  points: oval(x, y, 3.5),
  colors: ["#e8961e"],
  outer: 2,
})

/** Thin, straight and severe, with needles in her hair and a long rapier. */
export const grandmother: HeroGlass = {
  moves,
  anatomy: {
    neck: { x: 6, y: -88, turn: 0 },
    hat: { x: -2, y: -56 },
    eyes: { x: 20, y: -30 },
    nearShoulder: { x: 20, y: -82 },
    farShoulder: { x: -20, y: -82 },
    cape: { x: -16, y: -84 },
    hanging: [0.45, 0.35, 0.25, 0.2, 0.2].map((by) => Math.PI / 2 + by),
  },
  helm: [
    {
      points: [-34, -4, -40, -34, -30, -60, 4, -72, 34, -62, 42, -40, 0, -10],
      colors: [HAIR[1]],
      cut: (x) => (x < -12 ? 0 : 1),
    },
    {
      points: [-16, -40, 14, -52, 40, -48, 42, -20, 32, 0, 12, 8, -10, 0],
      colors: [SKIN],
      light: 1.05,
    },
    // What holds her glasses.
    line([-18, -34, 0, -32, 0, -29, -18, -30]),
    { points: [36, -25, 53, -14, 40, -10], colors: ["#ffa884"], outer: 3 },
    line([16, -3, 34, -7, 34, -4, 17, 1]),
    line([-2, -52, 17, -45, 16, -41, -2, -47]),
    line([25, -45, 41, -52, 41, -47, 26, -41]),
  ],
  hat: [
    // The end of the yarn hangs down behind.
    yarn([
      -36, -44, -52, -34, -58, -14, -50, 4, -56, 20, -49, 23, -42, 4, -50, -13,
      -45, -29, -32, -37,
    ]),
    {
      points: [
        -30, 6, -44, -14, -38, -40, -14, -56, 18, -56, 40, -38, 44, -14, 32, 6,
        2, 0,
      ],
      colors: HAIR,
      light: 1.1,
      // It is wound round and round.
      cut: (x, y) => Math.floor((Math.hypot(x + 24, (y - 14) * 1.15) + 4) / 21),
    },
    ...needle([-52, -58], [64, -16]),
    ...needle([-60, -14], [54, -62]),
    // A loop of it holds them where they cross.
    yarn([-10, -45, 0, -49, 8, -28, -1, -24]),
  ],
  eyes: eyesOf({ apart: 12, across: 10.5, down: 10.5 }),
  body: [
    {
      points: [-26, -64, 26, -64, 34, -20, 42, 12, -40, 12, -33, -20],
      colors: COAT,
      cut: (x) => (x < -14 ? 0 : 1),
    },
    {
      points: [2, -64, 24, -64, 28, -20, 22, 8, 8, 8, 0, -20],
      colors: [FRONT],
      light: 1.25,
      cut: (_, y) => (y < -28 ? 0 : 1),
    },
    ...[-52, -37, -18, -4].map((y) => button(14, y)),
  ],
  nearArm: armOf("#b89af4", SKIN, 0.85),
  farArm: armOf(PLUM[0], SKIN, 0.85),
  nearLeg: legOf("#e052b8"),
  farLeg: legOf("#9c3484"),
  cape: [
    {
      points: [0, -13, 30, -20, 62, -24, 70, 0, 62, 22, 30, 17, 0, 11],
      colors: PLUM,
      isSharp: true,
      cut: (_, y) => (y < 0 ? 0 : 1),
    },
  ],
  weapon: [
    {
      points: [-16, -4, 12, -4, 12, 4, -16, 4],
      colors: ["#7a3f2a"],
      isSharp: true,
      outer: 4,
    },
    {
      points: [18, -8, 150, -7, 222, -5, 238, 0, 222, 5, 150, 7, 18, 8],
      colors: ["#f4fbff"],
      isSharp: true,
      light: 1.3,
      outer: 3.5,
      cut: (x) => Math.floor(x / 78),
    },
    {
      points: [8, -17, 20, -14, 26, 0, 20, 14, 8, 17, 12, 0],
      colors: [GOLD],
      light: 1.1,
      outer: 4.5,
    },
  ],
  weaponLength: 236,
  bladeLight: ["#ffe9f4", "#ffc4e0", "#ffffff"],
  ownColors: [COAT[0], FRONT, YARN, HAIR[0]],
}
