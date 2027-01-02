import type { PointData } from "pixi.js"
import { mix } from "../between"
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
import { type Look, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { gladEye, NIGHT, oval } from "./faces"
import type { HeroGlass } from "./figure"
import { type Life, through } from "./life"
import { YARN, YARN_DEEP, YARN_HIGH } from "./knacks/yarn/glass"
import {
  aim,
  blend,
  type Change,
  type Clock,
  fallenWith,
  hold,
  holdBoth,
  type Moves,
  once,
} from "./moves"
import { easeOut, overshoot, swingOver } from "../pose"
import { blowStats, swingPhase } from "@/src/sim/hero"
import { canAnswer, isRiposte } from "@/src/sim/heroes/styles/grandmother"
import { TIGHT_STEPS } from "@/src/sim/heroes/knacks/yarn/tug"
import type { Run } from "@/src/sim/state"

const SKIN = "#ffb088"
const SKIN_DEEP = "#a04668"
const HAIR = "#e6e6f2"
const HAIR_DEEP = "#6a70b8"
const COAT = "#4c64c4"
const COAT_DEEP = "#221a5c"
const COAT_HIGH = "#a8c4ff"
const GOLD = "#ffc648"
const GOLD_DEEP = "#a8582a"

/** One hand on her back, as she was taught. */
const handOnBack: Change = { farHandX: -46, farHandY: -46 }

/** Small quick steps under a back that stays straight. */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  return {
    lean: 0.12,
    tall: 0.97 + Math.abs(lift) * 0.05,
    bodyY: 5 - Math.abs(lift) * 11,
    // Her head stays level, whatever goes on below.
    helmY: Math.abs(lift) * 6 - 1,
    bodyTurn: swing * 0.07,
    helmTurn: -0.06 - swing * 0.06,
    // Upright before her, as if on parade.
    ...hold(66, -74 + Math.abs(lift) * 5, -1.3 + Math.sin(stride - 0.8) * 0.1),
    farHandX: -46,
    farHandY: -46 - Math.abs(swing) * 5,
    nearLegX: 10 + swing * 17,
    nearLegY: -Math.max(0, lift) * 15,
    nearLegTurn: -swing * 0.72,
    farLegX: -8 - swing * 17,
    farLegY: -Math.max(0, -lift) * 15,
    farLegTurn: swing * 0.72,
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

/** Her heel holds her back, and the point springs up from what it has hit. */
const drawnBack = (turn: number): Change => ({
  lean: 0.02,
  tall: 0.95,
  bodyX: 22,
  bodyY: 6,
  bodyTurn: 0.08,
  helmTurn: 0.1,
  ...hold(66, -90, turn),
  farHandX: -62,
  farHandY: -126,
  nearLegX: 56,
  nearLegY: -5,
  nearLegTurn: -0.65,
  farLegX: -2,
  farLegTurn: 0.6,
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
/** She lets the thread run through her fingers, and looks after the needle. */
const payingOut = (steps: number): Change => ({
  lean: -0.1,
  tall: 1.03,
  bodyX: -4,
  helmTurn: -0.1,
  ...hold(-44, -74, -2.1),
  farHandX: 66,
  farHandY: -92 + Math.sin(steps * 0.9) * 5,
  ...wide,
})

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
  // All on springs: her point draws a small circle before whoever it is meant for.
  tall: 0.96 + breath * 0.008,
  bodyX: breath * 2.4,
  bodyY: 4 - Math.abs(breath) * 3.4,
  helmTurn: -breath * 0.02,
  ...hold(58 + breath * 2, -76 + breath * 1.5, -0.03 - breath * 0.045),
  farHandX: -50 - breath * 3,
  farHandY: -100 + breath * 6,
})
const STAMPS_EVERY = 104
const STAMP_STEPS = 16
/** Now and then she stamps with the foot in front, as fencers do. */
const stamping = (time: number): Change => {
  const part = (time % STAMPS_EVERY) / STAMP_STEPS
  if (part >= 1) return {}
  const up = Math.sin(part * Math.PI)
  return {
    lean: -up * 0.07,
    nearLegX: 34 + up * 9,
    nearLegY: -up * 15,
    nearLegTurn: -0.4 - up * 0.35,
  }
}
/**
 * A blow has just missed her: she sinks back behind her own point, all of her a spring.
 * It is the one moment in which her next lunge is a riposte.
 */
const coiled: Change = {
  lean: -0.24,
  tall: 0.84,
  bodyX: -26,
  bodyY: 8,
  bodyTurn: -0.1,
  helmTurn: 0.16,
  ...hold(-30, -98, 0.3),
  farHandX: 56,
  farHandY: -92,
  nearLegX: 46,
  nearLegY: -4,
  nearLegTurn: -0.55,
  farLegX: -24,
  farLegTurn: 0.45,
}
/** And out of that she flies, in one line from her heel to her point. */
const fleche: Change = {
  lean: 0.5,
  tall: 1.06,
  bodyX: 20,
  bodyY: -2,
  bodyTurn: 0.06,
  helmTurn: -0.38,
  ...hold(84, -94, -0.56),
  farHandX: -84,
  farHandY: -84,
  nearLegX: 34,
  nearLegY: -14,
  nearLegTurn: -0.95,
  farLegX: -14,
  farLegY: -2,
  farLegTurn: 1,
}
/** She stands in it for a moment, as on a picture. */
const stretched: Change = { ...thrust(-0.05, 0.86), farLegTurn: 1.15 }

const riposte = (run: Run) => {
  const { hero } = run
  const stats = blowStats(hero, run.stats)
  const phase = swingPhase(hero, stats)
  // She was coiled as she stepped back, so she is off at once.
  if (phase !== "recovery") return aim("fleche", 2, lunge, fleche)
  return aim("stretched", 5, overshoot, stretched)
}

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
const fence = (run: Run, { time, stride, sinceSlam }: Clock) => {
  const { hero, stats, weapon } = run
  const isHers = !weapon && stats.ownAttack === "grandmother"
  if (isHers && isRiposte(hero)) return riposte(run)
  const isStepping = hero.move === "dash" && hero.dashWay === -hero.facing
  if (isHers && canAnswer(hero) && (isStepping || hero.move === "free"))
    return aim("coiled", 4, overshoot, coiled)
  if (isStepping) return aim("stepping back", 3, easeOut, steppingBack)
  const isBusy = hero.move !== "free" || hero.conjuring > 0
  const isReady = hero.isGrounded && hero.guard !== 0 && sinceSlam > SLAM_STEPS
  if (!isHers || isBusy || !isReady) return null
  if (Math.abs(hero.vx) > 1)
    return aim("walking on guard", 9, swingOver, running(stride), onGuard(0))
  const breath = Math.sin(time * 0.13) * 1.5
  return aim("on guard", 8, swingOver, wide, onGuard(breath), stamping(time))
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
  const isStill = hero.isGrounded && Math.abs(hero.vx) <= 1
  if (needle && !needle.isBack && isStill)
    return aim("paying out", 7, overshoot, payingOut(needle.steps))
  return fence(run, clock)
}

/** As she stands, with nothing to do. */
const STANDS: Change = {
  ...hold(62, -66, -0.98),
  ...handOnBack,
  nearLegX: 15,
  farLegX: -13,
}

const moves: Partial<Moves> = {
  idle: (time) => {
    const breath = Math.sin(time * 0.05)
    return {
      // Her back is as straight as a needle: only her shoulders breathe.
      tall: 1 + breath * 0.01,
      bodyY: breath * 1.8,
      helmY: Math.sin(time * 0.05 - 0.9) * 1.4,
      helmTurn: Math.sin(time * 0.021) * 0.035,
      nearLegX: 15,
      farLegX: -13,
      ...hold(62, -66 + breath, -0.98 + Math.sin(time * 0.05 - 0.6) * 0.02),
      ...handOnBack,
    }
  },
  running,
  stride: 92,
  rising: {
    lean: 0.07,
    tall: 1.1,
    bodyTurn: 0.03,
    helmTurn: -0.14,
    ...hold(62, -104, -1.3),
    farHandX: -52,
    farHandY: -38,
    nearLegX: 15,
    nearLegY: -18,
    nearLegTurn: -0.7,
    farLegX: -12,
    farLegY: 3,
    farLegTurn: 0.75,
  },
  // Up there she crosses her ankles, as if somebody had taken a picture.
  top: {
    lean: -0.04,
    tall: 1.03,
    bodyY: -4,
    helmTurn: 0.1,
    ...hold(70, -92, -0.7),
    farHandX: -58,
    farHandY: -108,
    nearLegX: 4,
    nearLegY: -14,
    nearLegTurn: 0.35,
    farLegX: 4,
    farLegY: -12,
    farLegTurn: -0.3,
  },
  // One heel, and she stands. Only her bun and her scarf didn't know.
  stopping: {
    lean: -0.13,
    tall: 1.02,
    bodyY: 3,
    helmTurn: 0.12,
    ...hold(68, -70, -1.3),
    nearLegX: 32,
    nearLegY: -3,
    nearLegTurn: -0.65,
    farLegX: -8,
    farLegTurn: 0.1,
  },
  turning: {
    lean: 0.18,
    tall: 0.96,
    bodyTurn: 0.08,
    helmTurn: 0.08,
    farHandX: -64,
    farHandY: -72,
    nearLegX: 20,
    nearLegY: -3,
    nearLegTurn: -0.45,
    farLegX: -28,
    farLegY: 0,
    farLegTurn: 0.7,
  },
  // A curtsy, very low, with the point well out of the way.
  landedHard: {
    lean: 0.05,
    tall: 0.91,
    bodyY: 16,
    bodyTurn: 0.12,
    helmY: 4,
    helmTurn: 0.14,
    ...hold(78, -78, -0.2),
    farHandX: -72,
    farHandY: -74,
    nearLegX: 34,
    nearLegTurn: -0.4,
    farLegX: -40,
    farLegTurn: 0.7,
  },
  // She holds on to her hair.
  falling: (time) => ({
    lean: -0.06 + Math.sin(time * 0.22) * 0.04,
    tall: 1.04,
    helmTurn: 0.08,
    ...hold(68, -98, -1.05 + Math.sin(time * 0.3) * 0.07),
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
    lean: 0.42,
    tall: 0.93,
    bodyX: 10,
    bodyTurn: 0.06,
    helmTurn: -0.3,
    ...hold(6, -96, -2.95),
    farHandX: -66,
    farHandY: -76,
    nearLegX: 40,
    nearLegY: -4,
    nearLegTurn: -0.7,
    farLegX: -38,
    farLegY: -4,
    farLegTurn: 1.05,
  },
  // She never cuts: she draws her hand back and thrusts, level, high and low.
  swings: [
    {
      windup: enGarde(-0.04),
      cuts: [thrust(-0.05)],
      ease: lunge,
      rest: drawnBack(-0.36),
    },
    {
      windup: enGarde(0.1),
      cuts: [thrust(-0.3, 1.02)],
      ease: lunge,
      rest: drawnBack(-0.66),
    },
    {
      windup: enGarde(-0.24),
      cuts: [thrust(0.14, 0.84)],
      ease: lunge,
      rest: drawnBack(-0.1),
    },
  ],
  // As at a spider on the ceiling: a curtsy, and then up on her toes.
  highSwing: {
    windup: {
      tall: 0.84,
      bodyY: 12,
      helmTurn: -0.2,
      ...hold(34, -44, -1.5),
      ...handOnBack,
      nearLegX: 22,
      nearLegTurn: -0.4,
      farLegX: -20,
      farLegTurn: 0.4,
    },
    cuts: [
      {
        y: -8,
        lean: 0.02,
        tall: 1.16,
        helmTurn: -0.3,
        ...hold(18, -158, -1.57),
        farHandX: -58,
        farHandY: -70,
        nearLegX: 8,
        nearLegY: 2,
        nearLegTurn: 0.1,
        farLegX: -14,
        farLegY: -6,
        farLegTurn: 0.55,
      },
    ],
    ease: lunge,
    // Got it? She stays on her toes, and looks.
    rest: {
      tall: 1.07,
      lean: -0.06,
      helmTurn: -0.34,
      ...hold(24, -138, -1.4),
      farHandX: -62,
      farHandY: -92,
      nearLegX: 12,
      nearLegTurn: -0.1,
      farLegX: -18,
      farLegY: -10,
      farLegTurn: 0.8,
    },
  },
  knack,
  // How dare they! Her back stays straight, and a hand goes to her hair.
  hurt: {
    lean: -0.34,
    tall: 0.96,
    bodyX: -14,
    bodyTurn: 0.12,
    helmX: -7,
    helmTurn: -0.28,
    ...hold(80, -92, -0.95),
    farHandX: -68,
    farHandY: -118,
    nearLegX: 34,
    nearLegY: -14,
    nearLegTurn: -0.95,
    farLegX: -10,
    farLegTurn: 0.1,
  },
  reeling: (steps) =>
    steps < 7
      ? {}
      : {
          lean: -0.16,
          tall: 1.05,
          bodyTurn: -0.04,
          helmX: 0,
          helmTurn: 0.12,
          ...hold(72, -66, -0.5),
          farHandX: -36,
          farHandY: -138,
          nearLegY: -3,
          nearLegTurn: -0.45,
        },
  // She is light: she bounces higher, and her shoes click together.
  settling: (steps) => {
    const hop = once((steps - 11) / 12)
    const kick = once((steps - 2) / 17)
    return {
      y: -52 - hop * 22,
      nearLegTurn: 0.5 - kick * 1.1,
      farLegTurn: 0.35 - kick * 0.8,
    }
  },
  slammed: {
    lean: 0.08,
    tall: 0.93,
    bodyY: 13,
    bodyTurn: 0.06,
    helmY: 5,
    helmTurn: 0.12,
    nearLegX: 26,
    nearLegTurn: -0.2,
    farLegX: -20,
    farLegTurn: 0.2,
    ...hold(66, -112, 0.8),
    ...handOnBack,
  },
  fallen: fallenWith([50, -17, 0.06], undefined, 0.3),
  // A salute, as at the end of a lesson: up before her nose, and away with it.
  proud: (time) => {
    if (time < 30) {
      const up = Math.min(1, time / 12)
      return {
        tall: 1.07,
        bodyX: -3,
        bodyTurn: -0.06 * up,
        helmTurn: -0.12 * up,
        ...hold(52, -100, -1.54),
        ...handOnBack,
      }
    }
    const nod = once((time - 34) / 40)
    return {
      tall: 1.02 - nod * 0.05,
      bodyX: 5,
      bodyTurn: 0.03 + nod * 0.1,
      helmTurn: nod * 0.2,
      ...hold(88, -62, 0.12),
      ...handOnBack,
      nearLegX: 26,
      nearLegTurn: -0.2,
    }
  },
  // She looks along the rapier with one eye, flicks it straight, and pushes up her glasses.
  bored: (time) => {
    const sights: Change = {
      ...STANDS,
      bodyTurn: 0.05,
      helmX: 7,
      helmTurn: 0.17,
      ...hold(56, -112, -0.04),
      farHandX: 84,
      farHandY: -118,
    }
    // The rapier goes into the other hand meanwhile.
    const pushes: Change = {
      ...STANDS,
      bodyTurn: -0.04,
      helmTurn: -0.07,
      weaponX: -46,
      weaponY: -58,
      weaponTurn: -1.95,
      farHandX: -46,
      farHandY: -58,
      nearHandX: 55,
      nearHandY: -112,
    }
    const pose = through(time, blend, [
      [0, STANDS],
      [16, sights, 12],
      [58, sights],
      [64, { ...sights, helmTurn: -0.08, helmX: -3, farHandX: 104 }, 5],
      [84, { ...STANDS, ...hold(70, -84, -1.4), helmTurn: -0.1 }],
      [104, pushes, 14],
      [136, pushes],
      [150, STANDS, 12],
    ])
    // The blade sings for a while after the flick.
    const since = time - 60
    const sings = since > 0 && since < 24 ? Math.sin(since * 1.7) : 0
    // Once, and again, as they never stay there.
    const nudge = once((time - 102) / 12) + once((time - 120) / 12)
    return {
      ...pose,
      weaponTurn: (pose.weaponTurn ?? 0) + sings * 0.05 * (1 - since / 24),
      nearHandY: (pose.nearHandY ?? 0) - nudge * 9,
      helmTurn: (pose.helmTurn ?? 0) - nudge * 0.07,
    }
  },
  boredSteps: 152,
}

/** One stitch of her knitting, which is shaped like a heart. */
const stitch = (x: number, y: number, size: number, way = 0): Stroke[] =>
  [-1, 1].map((side) => {
    const turned = (ahead: number, aside: number) => [
      x + Math.cos(way) * ahead - Math.sin(way) * aside,
      y + Math.sin(way) * ahead + Math.cos(way) * aside,
    ]
    return line(
      [
        ...turned(-size * 0.7, side * size * 0.8),
        ...turned(size * 0.1, side * size * 0.5),
        ...turned(size * 0.7, 0),
      ],
      1.7,
      { strength: 0.62 },
    )
  })

/** A knitting needle, pushed through her bun from a knob to a tip. */
const needle = (
  [x, y]: readonly [number, number],
  [tipX, tipY]: readonly [number, number],
): Shape[] => {
  const long = Math.hypot(tipX - x, tipY - y)
  const [aside, up] = [((tipY - y) / long) * 4.6, ((x - tipX) / long) * 4.6]
  const [nearX, nearY] = [mix(x, tipX, 0.86), mix(y, tipY, 0.86)]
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
      colors: [GOLD],
      light: 1.15,
      isSharp: true,
      outer: 3.6,
      painted: { deep: GOLD_DEEP, high: "#fff0b0" },
    },
    {
      points: oval(x, y, 9),
      colors: [YARN],
      light: 1.15,
      outer: 4.2,
      painted: { deep: YARN_DEEP, high: YARN_HIGH },
    },
  ]
}

/** Her hair is wound like wool: round and round, and then across. */
const wound = [
  ...between(
    [-46, -28, -34, -49, -7, -64, 22, -57],
    [-26, 3, -5, -9, 21, -20, 41, -33],
    9,
    (points, i) => line(points, i % 3 === 0 ? 2.8 : 1.7, { strength: 0.66 }),
  ),
  wash([-40, -16, -31, 1, -9, 5], 12, 0.4),
]
const across = [
  ...between(
    [-19, -59, 0, -42, 7, -20, 3, 3],
    [15, -61, 34, -40, 40, -20, 29, 3],
    6,
    (points, i) => line(points, i % 3 === 1 ? 2.6 : 1.6, { strength: 0.66 }),
  ),
  wash([19, -54, 33, -37, 36, -21], 9, 0.45, "light"),
]

const hat: Glass = [
  ...needle([-62, -42], [65, -20]),
  ...needle([-50, -1], [50, -75]),
  {
    points: [
      -22, 8, -40, -2, -47, -25, -39, -49, -15, -63, 12, -63, 34, -48, 42, -25,
      36, -2, 21, 8, 0, 5,
    ],
    colors: [HAIR],
    light: 1.02,
    outer: 5.2,
    painted: { deep: HAIR_DEEP, high: "#ffffff", hatch: 0.1, strokes: wound },
  },
  {
    // The last skein goes over all the others.
    points: [
      -21, -60, -3, -63, 14, -62, 34, -47, 41, -25, 35, -3, 22, 6, 5, 5, 8, -11,
      5, -30, -5, -47,
    ],
    colors: [HAIR],
    light: 1.1,
    outer: 3.4,
    painted: { deep: HAIR_DEEP, high: "#ffffff", round: 20, strokes: across },
  },
  // A loop of yarn holds it all.
  {
    points: [
      -27, 5, -14, 0, 3, -1, 21, -1, 31, 3, 29, 10, 19, 7, 3, 6, -12, 8, -23,
      12,
    ],
    colors: [YARN],
    light: 1.1,
    outer: 3.4,
    painted: {
      deep: YARN_DEEP,
      high: YARN_HIGH,
      strokes: along([-24, 9, -12, 5, 3, 3, 20, 4, 29, 6], 9, (x, y, way) =>
        line([x - 3, y - 4, x + 2 + way, y + 4], 1.3, { strength: 0.5 }),
      ),
    },
  },
]

/** The end of the yarn hangs down behind, and is always a little late. */
const TAIL = { x: -37, y: -30 }
const tail: Glass = [
  {
    points: [
      -35, -36, -49, -30, -59, -12, -55, 6, -63, 24, -60, 38, -53, 37, -55, 25,
      -47, 7, -51, -10, -44, -23, -33, -28,
    ],
    colors: [YARN],
    light: 1.1,
    outer: 3.6,
    painted: {
      deep: YARN_DEEP,
      high: YARN_HIGH,
      strokes: along([-44, -28, -54, -10, -51, 6, -58, 24], 7, (x, y) =>
        line([x - 4, y - 2, x + 4, y + 3], 1.3, { strength: 0.5 }),
      ),
    },
  },
  {
    points: oval(-57, 42, 9),
    colors: [YARN],
    light: 1.15,
    outer: 3.6,
    painted: { deep: YARN_DEEP, high: YARN_HIGH },
  },
]

const helm: Glass = [
  {
    // Hair combed back so tightly that it pulls up her brows.
    points: [-32, -6, -40, -34, -30, -58, 4, -70, 34, -62, 42, -42, 0, -14],
    colors: [HAIR],
    outer: 4.5,
    painted: {
      deep: HAIR_DEEP,
      high: "#ffffff",
      strokes: between(
        [-14, -36, -20, -48, -14, -62],
        [-14, -4, -30, -22, -32, -46],
        5,
        (points) => line(points, 1.8, { strength: 0.6 }),
      ),
    },
  },
  {
    // Her nose is a part of her face, and the first that arrives.
    points: [
      -16, -42, 12, -54, 38, -49, 44, -34, 45, -25, 58, -13, 55, -7, 43, -7, 41,
      1, 35, 9, 20, 12, 2, 6, -11, -6, -14, -22,
    ],
    colors: [SKIN],
    light: 1.02,
    outer: 4.6,
    painted: {
      deep: SKIN_DEEP,
      high: "#ffe9cf",
      depth: 0.8,
      strokes: [
        // Hollow cheeks, and the mouth of one who has counted your stitches.
        wash([-4, -14, 4, -4, 9, 5], 7, 0.32),
        line([19, 0, 27, -2.5, 36, 0], 2.4),
        line([15, -5, 16, 0, 19, 4], 1.4, { strength: 0.6 }),
        // The wing of her nose, and the light on its back.
        line([42, -13, 38, -10, 41, -6], 1.8, { strength: 0.7 }),
        wash([46, -22, 54, -13], 4, 0.6, "light"),
        line([21, 5, 27, 5.5, 32, 4.5], 1.3, { strength: 0.5 }),
        ...[
          [6, -9],
          [37, -12],
        ].map(([x, y]) =>
          spot(round(x, y, 7, 5), "#ff6a78", { strength: 0.5, soft: 5 }),
        ),
      ],
    },
  },
  // The bow of her glasses goes back under her hair.
  {
    points: [-22, -33, 0, -33, 0, -29.5, -22, -30],
    colors: [GOLD],
    isSharp: true,
    outer: 2.2,
    painted: { deep: GOLD_DEEP },
  },
  ...[
    [5, -30, 15],
    [33, -30, 13.5],
  ].flatMap(([x, y, size]): Shape[] => [
    {
      points: oval(x, y, size),
      colors: [GOLD],
      light: 1.15,
      outer: 3,
      painted: { deep: GOLD_DEEP, high: "#fff0b0" },
    },
    {
      points: oval(x, y, size - 3.4),
      colors: [NIGHT],
      light: 0.5,
      outer: 0,
      painted: {},
    },
  ]),
]

const eyesIn = (look: Look): Glass =>
  [-15, 13].flatMap((x, i) =>
    lampEye(
      {
        x,
        y: 0,
        size: i ? 7 : 7.8,
        color: "#58c8ff",
        high: "#d8fbff",
        inward: i ? -1 : 1,
        hasLash: true,
      },
      look,
    ),
  )

const sleeve = (color: string): Glass => [
  {
    points: [36, -7, 47, -9, 58, -5, 59, 4, 50, 9, 37, 8],
    colors: [SKIN],
    outer: 4,
    painted: {
      deep: SKIN_DEEP,
      high: "#ffe9cf",
      strokes: [
        line([50, -3, 57, -2], 1.4, { strength: 0.6 }),
        line([50, 2, 57, 3], 1.4, { strength: 0.6 }),
      ],
    },
  },
  {
    points: [-10, -10, 12, -11, 34, -8, 34, 8, 12, 11, -10, 10],
    colors: [color],
    outer: 4.6,
    painted: {
      deep: COAT_DEEP,
      high: COAT_HIGH,
      strokes: [
        ...along([2, 0, 28, 0], 3, (x, y) => stitch(x, y, 5)).flat(),
        wash([-4, -7, 14, -8, 30, -5], 4, 0.35, "light"),
      ],
    },
  },
  {
    // A ribbed cuff, turned back once.
    points: [30, -10, 42, -9, 42, 9, 30, 10],
    colors: [HAIR],
    isSharp: true,
    outer: 3.8,
    painted: {
      deep: HAIR_DEEP,
      strokes: [-5, 0, 5].map((y) =>
        line([31, y, 41, y], 1.5, { strength: 0.6 }),
      ),
    },
  },
]

/** A boot with buttons, laced to the last hole. */
const bootOf = (color: string): Glass => [
  {
    points: [-9, -8, 9, -8, 10, 18, -11, 18],
    colors: [color],
    outer: 4,
    painted: { high: "#8f86d8" },
  },
  {
    points: [
      -11, 12, 10, 12, 17, 24, 34, 31, 36, 36, 32, 40, 8, 40, 2, 36, -2, 40,
      -12, 40, -13, 26,
    ],
    colors: [color],
    outer: 4.5,
    painted: {
      high: "#a79cf0",
      strokes: [
        ...[14, 20, 26].map((y, i) =>
          spot(round(5 + i * 3, y, 1.7), "#ffd45a"),
        ),
        wash([16, 27, 28, 32], 3, 0.5, "light"),
      ],
    },
  },
]

const body: Glass = [
  {
    // Her coat, knitted by herself, in one piece and without a mistake.
    points: [
      -25, -64, 25, -64, 31, -40, 33, -18, 42, 13, 20, 17, 0, 14, -20, 17, -41,
      13, -33, -18, -30, -40,
    ],
    colors: [COAT],
    outer: 5.2,
    inner: 2.8,
    cut: alongLines([-2, -70, 0, -30, -7, 22]),
    painted: {
      deep: COAT_DEEP,
      high: COAT_HIGH,
      round: 30,
      hatch: 0.12,
      strokes: [
        // Folds from her waist down.
        ...between(
          [-24, -22, -28, -4, -32, 12],
          [24, -22, 28, -4, 32, 12],
          6,
          (points, i) => line(points, i % 2 ? 2.6 : 1.6, { strength: 0.6 }),
        ),
        // One cable goes all the way down in front.
        ...along([15, -58, 17, -20, 20, 8], 7, (x, y) =>
          stitch(x, y, 6.5, Math.PI / 2 - 0.05),
        ).flat(),
        wash([24, -56, 29, -34, 31, -16, 38, 8], 6, 0.36, "light"),
        wash([-20, -58, 0, -53, 20, -58], 9, 0.5),
      ],
    },
  },
  {
    // The rib at its hem.
    points: [
      -42, 7, -20, 10, 0, 7, 21, 10, 42, 7, 44, 16, 21, 20, 0, 17, -21, 20, -44,
      16,
    ],
    colors: [HAIR],
    outer: 3.8,
    painted: {
      deep: HAIR_DEEP,
      strokes: along([-40, 12, -20, 15, 0, 12, 21, 15, 41, 12], 13, (x, y) =>
        line([x, y - 5, x + x * 0.03, y + 5], 1.4, { strength: 0.55 }),
      ),
    },
  },
  // Four buttons of mother-of-pearl, all shut.
  ...[-50, -36, -22, -8].map((y): Shape => ({
    points: oval(0.5, y, 3.8),
    colors: [GOLD],
    light: 1.15,
    outer: 2.2,
    painted: { deep: GOLD_DEEP, high: "#fff6d0" },
  })),
]

/** Once round her neck goes the scarf, as thick as she could knit it. */
const scarf: Glass = [
  {
    points: [
      -34, 2, -38, 14, -32, 27, -12, 35, 10, 37, 30, 31, 39, 19, 36, 5, 22, -3,
      0, -6, -20, -4,
    ],
    colors: [YARN],
    light: 1.1,
    outer: 5,
    inner: 2.4,
    cut: alongLines([-4, -10, 2, 14, -4, 40]),
    painted: {
      deep: YARN_DEEP,
      high: YARN_HIGH,
      round: 13,
      strokes: [
        ...along([-34, 11, -14, 18, 8, 20, 36, 13], 6, (x, y, way) =>
          stitch(x, y, 5.5, way),
        ).flat(),
        ...along([-32, 23, -12, 29, 10, 30, 34, 24], 6, (x, y, way) =>
          stitch(x, y, 5, way),
        ).flat(),
        // Her chin keeps the light off it.
        wash([-22, 2, 8, 8, 34, 4], 9, 0.45),
        wash([22, 30, 34, 22, 36, 12], 4, 0.45, "light"),
      ],
    },
  },
]

/** The scarf that she will finish one day. Its end is still open. */
const cape: Glass = [
  {
    points: [
      0, -12, 30, -17, 62, -20, 88, -21, 106, -17, 94, -10, 110, -2, 95, 4, 105,
      13, 88, 19, 62, 19, 30, 16, 0, 11,
    ],
    colors: [YARN],
    light: 1.05,
    outer: 4.6,
    painted: {
      deep: YARN_DEEP,
      high: YARN_HIGH,
      round: 9,
      strokes: [
        ...[-8, 0, 8].flatMap((y) =>
          along([6, y, 88, y * 1.25], 7, (x, at) => stitch(x, at, 5)).flat(),
        ),
        ...[22, 54].map((x) =>
          line([x, -18, x + 2, 0, x, 17], 5, {
            width: [5],
            paint: "#fff0fa",
            strength: 0.75,
          }),
        ),
      ],
    },
  },
]

/** A rapier, with her thimble for a guard. */
const rapier: Glass = [
  {
    points: [26, -6.5, 150, -6, 222, -4, 238, 0, 222, 4, 150, 6, 26, 6.5],
    colors: ["#dcecff"],
    isSharp: true,
    light: 1.18,
    outer: 3.6,
    painted: {
      deep: "#7a86d0",
      high: "#ffffff",
      round: 5,
      strokes: [
        line([34, 0, 120, 0, 214, 0], 2, {
          strength: 0.45,
          width: [2, 1.4, 0.4],
        }),
        line([40, -3.6, 200, -2.8], 1.6, { paint: "light", strength: 0.8 }),
      ],
    },
  },
  {
    points: [-22, -5, 10, -5, 10, 5, -22, 5],
    colors: [YARN],
    outer: 3.8,
    painted: {
      deep: YARN_DEEP,
      high: YARN_HIGH,
      strokes: [-16, -10, -4, 2].map((x) =>
        line([x - 2, -5, x + 2, 5], 1.6, { strength: 0.7 }),
      ),
    },
  },
  {
    points: [8, -18, 22, -16, 33, -10, 36, 0, 33, 10, 22, 16, 8, 18, 5, 0],
    colors: [GOLD],
    light: 1.05,
    outer: 4.6,
    painted: {
      deep: GOLD_DEEP,
      high: "#fff2b8",
      strokes: [
        line([12, -17, 10, 0, 12, 17], 2, { strength: 0.8 }),
        ...[-9, 0, 9].flatMap((y) =>
          [18, 25].map((x) =>
            spot(
              round(x + Math.abs(y) * -0.1, y + (x > 20 ? 0 : 3), 1.6),
              GOLD_DEEP,
            ),
          ),
        ),
      ],
    },
  },
]

/** What her mouth does, over the thin line that it is painted as. */
const mouth = (points: number[], strokes: Stroke[] = []): Shape => ({
  points,
  colors: ["#4a1440"],
  light: 0.6,
  outer: 2.2,
  painted: { deep: NIGHT, high: "#a04668", strokes },
})
/** She is not one to laugh, but she won. */
const smile = mouth(
  [-4, 24, 3, 27, 10, 26.5, 18, 21, 15, 31, 7, 35, -1, 31],
  [line([0, 28.5, 7, 30, 14, 26.5], 3, { paint: "#fff6e6", width: [3] })],
)
const gasp = mouth(oval(8, 30, 5, 6))
const gritted = mouth(
  [-3, 25, 7, 24, 17, 26, 16, 33, 7, 34, -2, 33],
  [line([0, 29, 7, 29, 14, 29.5], 4.4, { paint: "#fff6e6", width: [4.4] })],
)

const life: Life = { hung: [], head: 0.7, hand: 0.9, weapon: 0.8 }

/** Straight and severe, with needles in her hair and a long rapier. */
export const grandmother: HeroGlass = {
  moves,
  anatomy: {
    neck: { x: 6, y: -88, turn: 0 },
    hat: { x: -6, y: -54 },
    eyes: { x: 20, y: -30 },
    nearShoulder: { x: 20, y: -80 },
    farShoulder: { x: -20, y: -80 },
    twist: 46,
    cape: { x: -16, y: -86 },
    hanging: [1.25, 0.85, 0.55, 0.5, 0.65].map((by) => Math.PI / 2 + by),
  },
  helm,
  hat,
  tip: { glass: tail, ...TAIL },
  eyes: {
    calm: eyesIn("sly"),
    tired: eyesIn("tired"),
    fierce: eyesIn("angry"),
    hurt: [...eyesIn("shut"), gritted],
    wide: [...eyesIn("wide"), gasp],
    glad: [
      gladEye(-15, 1, 7.6, "#58c8ff", "#d8fbff"),
      gladEye(13, 1, 6.8, "#58c8ff", "#d8fbff"),
      smile,
    ],
  },
  life,
  body,
  collar: scarf,
  nearArm: sleeve(COAT),
  farArm: sleeve("#3a4a9c"),
  nearLeg: bootOf("#4a3f8c"),
  farLeg: bootOf("#372e70"),
  cape,
  weapon: rapier,
  isBoredInFront: true,
  weaponLength: 236,
  // It is lit for as long as she may answer, and while she does.
  weaponGlow: {
    color: "#ffd75a",
    much: ({ hero }) => (canAnswer(hero) ? 1 : isRiposte(hero) ? 0.8 : 0),
  },
  glow: { color: "#5a6ac8", floor: "#a8b8ff" },
  bladeLight: ["#ffe9f4", "#ffc4e0", "#ffffff"],
  ownColors: [COAT, HAIR, YARN, GOLD],
}
