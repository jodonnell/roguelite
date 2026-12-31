import { blowStats, swingPhase } from "@/src/sim/hero"
import { windOf } from "@/src/sim/heroes/knacks/miller"
import {
  isWaiting,
  type Stage,
  stageNow,
  waitsOf,
} from "@/src/sim/heroes/styles/miller"
import { eyesOf, line, oval } from "./faces"
import type { HeroGlass } from "./figure"
import { armOf, legOf } from "./limbs"
import type { Run } from "@/src/sim/state"
import { heftOf, stoneAt, type Turning } from "@/src/sim/stone"
import { easeOut, followThrough, overshoot } from "../pose"
import {
  aim,
  blend,
  type Change,
  type Clock,
  CUT_AHEAD,
  cutOf,
  fallenWith,
  hold,
  holdBoth,
  type Moves,
} from "./moves"

const SKIN = "#ffb384"
const BEARD = ["#ff8a24", "#f27a18", "#ff9a34"]
const SHIRT = "#d8482c"
const APRON = ["#ffeab4", "#ffe2a0"]
const CAP = ["#5fa03c", "#4f9034"]
const STONE = ["#a9b6c4", "#bcc8d4", "#98a6b6"]
const WOOD = "#8a5a34"
const GOLD = "#ffcf4a"

/** Where the middle of the stone is, and how far it reaches from there. */
const STONE_AT = 122
const STONE_SIZE = 49

/**
 * It wades: all its weight goes onto one foot, and then onto the other, and the
 * stone on its shoulder comes down a little after.
 */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const drop = 1 - Math.abs(lift)
  const late = 1 - Math.abs(Math.cos(stride - 0.7))
  return {
    lean: 0.12 + lift * 0.09,
    tall: 1.03 - drop * 0.07,
    bodyY: drop * 13,
    bodyTurn: swing * 0.12,
    helmTurn: -swing * 0.1,
    ...hold(58, -86 + late * 9, -2.52 - late * 0.13),
    farHandX: -58 + swing * 20,
    farHandY: -56 - Math.abs(swing) * 8,
    nearLegX: 16 + swing * 18,
    nearLegY: -Math.max(0, lift) * 17,
    nearLegTurn: -swing * 0.75,
    farLegX: -16 - swing * 18,
    farLegY: -Math.max(0, -lift) * 17,
    farLegTurn: swing * 0.75,
  }
}

/** It is on what it hits in the first step that cuts, and then goes on slowly. */
const heave = (part: number) => 1 - (1 - part) ** 7

const SCALE = 0.72
const HIP = 30

/**
 * The stone where the rules have it, however he leans: his hands go to where they
 * have to be for that.
 */
const holdStone = (body: Change, turning: Turning): Change => {
  const { lean = 0, bodyX = 0, bodyY = 0, bodyTurn = 0 } = body
  const still = { x: 0, y: 0, facing: 1, isGrounded: false } as const
  const { hand } = stoneAt(still, turning)
  const back = (x: number, y: number, turn: number) => ({
    x: x * Math.cos(turn) + y * Math.sin(turn),
    y: y * Math.cos(turn) - x * Math.sin(turn),
  })
  const upright = back(hand.x / SCALE, hand.y / SCALE, lean)
  const held = back(upright.x - bodyX, upright.y - bodyY + HIP, bodyTurn)
  return holdBoth(held.x, held.y - HIP, turning.angle - lean - bodyTurn)
}

const braced: Change = {
  nearLegX: 36,
  nearLegTurn: -0.35,
  farLegX: -34,
  farLegTurn: 0.35,
}
const dangling: Change = {
  nearLegX: 26,
  nearLegY: -10,
  nearLegTurn: -0.5,
  farLegX: -26,
  farLegY: -8,
  farLegTurn: 0.5,
}

/** He leans away from the stone, and further the heavier it is. */
const turningPose = (
  { hero }: Run,
  turning: Turning,
  { stride }: Clock,
): Change => {
  const heft = heftOf(turning)
  const pull = 0.05 + heft * 0.17
  const body: Change = {
    lean: -Math.cos(turning.angle) * pull,
    bodyX: -Math.cos(turning.angle) * 5,
    bodyY: 8 + Math.sin(turning.angle) * (3 + heft * 5),
    helmTurn: Math.cos(turning.angle + 0.8) * pull * 0.8,
  }
  const legs = !hero.isGrounded
    ? dangling
    : Math.abs(hero.vx) > 1
      ? legsOf(running(stride))
      : braced
  return { ...body, ...holdStone(body, turning), ...legs }
}

const legsOf = ({
  nearLegX,
  nearLegY,
  nearLegTurn,
  farLegX,
  farLegY,
  farLegTurn,
}: Change): Change => ({
  nearLegX,
  nearLegY,
  nearLegTurn,
  farLegX,
  farLegY,
  farLegTurn,
})

/** It takes him along: arms ahead, belly down, and his feet far behind. */
const hauledPose = ({ hero }: Run, turning: Turning): Change => {
  const pulled = Math.min(1, Math.abs(hero.vx) / 16)
  const paddle = Math.sin((turning.hauled ?? 0) * 0.9) * 0.3 * pulled
  const body: Change = {
    lean: 0.1 + pulled * 0.42,
    bodyX: 6,
    bodyY: 4,
    helmTurn: -pulled * 0.3,
  }
  return {
    ...body,
    ...holdStone(body, turning),
    nearLegX: 14 - pulled * 22,
    nearLegY: -4 * pulled,
    nearLegTurn: pulled * 0.7 + paddle,
    farLegX: -20 - pulled * 14,
    farLegY: -7 * pulled,
    farLegTurn: 0.2 + pulled * 0.8 - paddle,
  }
}

const THROW_STEPS = 11
/** Out of the pocket, and away: up, down or ahead. */
const throwing = ({ hero }: Run): Change => {
  const { up, down } = hero.held
  if (up) {
    return {
      tall: 1.08,
      lean: -0.1,
      bodyTurn: -0.1,
      helmTurn: -0.28,
      nearHandX: 78,
      nearHandY: -168,
    }
  }
  if (down) {
    return { tall: 0.92, bodyY: 8, nearHandX: 70, nearHandY: -34 }
  }
  return { bodyTurn: 0.12, bodyX: 6, nearHandX: 108, nearHandY: -88 }
}

/** The stone drawn back flat before his belly, to push it ahead. */
const pulledIn: Change = {
  lean: -0.08,
  bodyX: -14,
  bodyY: 5,
  bodyTurn: -0.08,
  ...holdBoth(-44, -56, -0.02),
}
/** All the way up, until he nearly falls over backwards. */
const raised: Change = {
  lean: -0.16,
  tall: 1.07,
  bodyTurn: -0.14,
  helmTurn: 0.08,
  ...holdBoth(-8, -130, -2.2),
}
/** So far behind him that the stone is by the ground again, and he on his heels. */
const wound: Change = {
  lean: -0.26,
  tall: 0.9,
  bodyX: -10,
  bodyY: 12,
  bodyTurn: -0.24,
  helmTurn: 0.3,
  ...holdBoth(-20, -118, -3.1),
}

/** It goes up for as long as he holds it, and trembles when it can't go further. */
const heldPose = ({ hero, stats }: Run, time: number): Change => {
  const { heave: up, quake: full } = waitsOf(stats)
  if (hero.charge < up) return blend(pulledIn, raised, hero.charge / up)
  const part = Math.min(1, (hero.charge - up) / (full - up))
  const pose = blend(raised, wound, part)
  const tremble = Math.sin(time * 2.1) * (part < 1 ? part * 0.4 : 1)
  return {
    ...pose,
    bodyX: (pose.bodyX ?? 0) + tremble * 2,
    weaponTurn: (pose.weaponTurn ?? 0) + tremble * 0.03,
  }
}

const letGo: Record<Stage, Change> = {
  shove: {
    lean: 0.16,
    bodyX: 10,
    bodyY: 6,
    bodyTurn: 0.05,
    ...holdBoth(6, -58, -0.12),
  },
  heave: {
    lean: 0.18,
    tall: 0.86,
    bodyX: 8,
    bodyY: 6,
    bodyTurn: 0.14,
    ...holdBoth(58, -72, -0.24),
  },
  quake: {
    lean: 0.3,
    tall: 0.82,
    bodyX: 12,
    bodyY: 16,
    bodyTurn: 0.2,
    helmTurn: -0.2,
    ...holdBoth(54, -70, 0.1),
  },
}
/** For this part of the rest after a quake he only leans on the stick. */
const SUNK = 0.55

/** With his own stone: how far he holds it back, and how he lets go. */
const striking = (run: Run, stage: Stage, { stride, time }: Clock) => {
  const { hero } = run
  const stats = blowStats(hero, run.stats)
  const legs = !hero.isGrounded
    ? dangling
    : Math.abs(hero.vx) > 1 && stage === "shove"
      ? legsOf(running(stride))
      : braced
  const key = `${stage} ${hero.swings}`
  const cutting = cutOf(run)
  if (cutting) {
    const { at, steps } = cutting
    const cut = aim(`cut ${key}`, steps, heave, letGo[stage], legs)
    return { ...cut, at: at + CUT_AHEAD, isLong: true }
  }
  if (swingPhase(hero, stats) === "windup") {
    const walks = hero.isGrounded && Math.abs(hero.vx) > 1
    const steps = walks ? legsOf(running(stride)) : legs
    const pose = heldPose(run, time)
    return aim(`held ${hero.swings}`, stats.windup, easeOut, pose, steps)
  }
  const rested = hero.moveSteps - stats.windup - stats.active
  if (stage === "quake" && rested < stats.recovery * SUNK) {
    return aim(`sunk ${hero.swings}`, 5, overshoot, sunk)
  }
  return aim(`rest ${key}`, stats.recovery, followThrough, idle(0), legs)
}

/** How high he sits on the stone as it rolls, and where its middle is then. */
const SEAT = -44
const HUB = { x: 6, y: -STONE_SIZE }
const STICK_TURN = 1.95

/** He sits on it, holds on to the stick, and his feet run along. */
const rolling = ({ hero }: Run, { time }: Clock): Change => {
  const wobble = Math.sin(time * 0.55) * 0.05
  const turn = STICK_TURN + wobble
  const x = HUB.x - Math.cos(turn) * STONE_AT
  const y = HUB.y - SEAT - Math.sin(turn) * STONE_AT
  const paddle = Math.sin(time * 0.8)
  const isUp = hero.isGrounded ? 0 : 1
  return {
    y: SEAT,
    tall: 0.9,
    bodyY: 6,
    bodyTurn: 0.1 + wobble,
    helmTurn: -0.1 - wobble,
    ...holdBoth(x, y, turn),
    nearLegX: 34 + paddle * 12,
    nearLegY: 10 - isUp * 14,
    nearLegTurn: -0.5 - paddle * 0.5,
    farLegX: -34 - paddle * 12,
    farLegY: 8 - isUp * 12,
    farLegTurn: 0.7 - paddle * 0.5,
  }
}

const byKnack = (run: Run, clock: Clock) => {
  const { hero } = run
  const stage = stageNow(run)
  if (stage) return striking(run, stage, clock)
  if (hero.move === "dash" && run.stats.ownDash === "miller") {
    return aim("rolling", 4, overshoot, rolling(run, clock))
  }
  const { knack, move } = hero
  if (knack?.of !== "miller") return null
  const { turning, sinceThrow } = knack
  if (move === "knack" && turning) {
    return turning.hauled === null
      ? aim("turning", 1, easeOut, turningPose(run, turning, clock))
      : aim("hauled", 1, easeOut, hauledPose(run, turning))
  }
  if (move !== "free" || sinceThrow >= THROW_STEPS) return null
  const isRunning = hero.isGrounded && Math.abs(hero.vx) > 1
  const legs = !hero.isGrounded
    ? dangling
    : isRunning
      ? legsOf(running(clock.stride))
      : braced
  // The other hand has the stone, on his shoulder.
  const held = holdBoth(-30, -70, -2.2)
  const pose = { ...held, ...throwing(run), ...legs }
  return aim("throwing", 5, overshoot, pose)
}

const idle = (time: number): Change => {
  const breath = Math.sin(time * 0.045)
  return {
    bodyY: 2 + breath * 2.5,
    nearLegX: 26,
    farLegX: -26,
    ...hold(84, -58 + breath * 2, -1.34 + breath * 0.02),
    farHandX: -56,
    farHandY: -46 + breath * 2,
  }
}
/** The stone sinks into the ground, and he leans on the stick. */
const sunk: Change = {
  bodyY: 14,
  lean: -0.04,
  nearLegX: 36,
  nearLegTurn: -0.5,
  farLegX: -34,
  farLegTurn: 0.4,
  ...holdBoth(52, -112, 0.72),
}

const moves: Partial<Moves> = {
  knack: byKnack,
  idle,
  running,
  stride: 140,
  // The stone pulls it back on the way up, and lifts it on the way down.
  rising: {
    lean: -0.08,
    bodyTurn: -0.1,
    ...holdBoth(-8, -66, -3.45),
    nearLegX: 28,
    nearLegY: -12,
    nearLegTurn: -0.6,
    farLegX: -20,
    farLegTurn: 0.4,
  },
  falling: (time) => ({
    lean: 0.06,
    bodyTurn: 0.04,
    ...holdBoth(28, -128, -1.75),
    nearLegX: 30,
    nearLegY: -8,
    nearLegTurn: -0.4 + Math.sin(time * 0.5) * 0.4,
    farLegX: -30,
    farLegY: -8,
    farLegTurn: 0.4 + Math.sin(time * 0.5) * 0.4,
  }),
  // Belly first, with the stone dragged along.
  dashing: {
    lean: 0.2,
    tall: 0.92,
    bodyX: 12,
    bodyTurn: 0.12,
    ...holdBoth(-46, -60, -3.3),
    nearHandX: 20,
    nearHandY: -52,
    nearLegX: 26,
    nearLegY: -6,
    nearLegTurn: -0.7,
    farLegX: -34,
    farLegTurn: 0.9,
  },
  swings: [
    {
      // All the way up, until it nearly falls over backwards.
      windup: {
        lean: -0.2,
        tall: 1.08,
        bodyTurn: -0.16,
        helmTurn: 0.08,
        ...holdBoth(-8, -130, -2.45),
        nearLegX: 40,
        nearLegY: -10,
        nearLegTurn: -0.5,
      },
      cuts: [
        {
          lean: 0.18,
          tall: 0.86,
          bodyX: 8,
          bodyY: 6,
          bodyTurn: 0.14,
          ...holdBoth(58, -72, -0.24),
          nearLegX: 46,
          nearLegTurn: -0.4,
          farLegX: -40,
          farLegTurn: 0.5,
        },
      ],
      ease: heave,
    },
    {
      // Then round from behind, with all its weight.
      windup: {
        lean: -0.1,
        tall: 0.92,
        bodyX: -10,
        bodyTurn: -0.2,
        ...holdBoth(-16, -76, -3.02),
        nearLegX: 36,
        nearLegTurn: -0.3,
        farLegX: -36,
      },
      cuts: [
        {
          lean: 0.08,
          tall: 1.03,
          bodyX: 8,
          bodyTurn: 0.04,
          ...holdBoth(68, -90, -0.5 - Math.PI * 2),
          nearLegX: 42,
          nearLegTurn: -0.3,
          farLegX: -40,
          farLegY: -4,
          farLegTurn: 0.6,
        },
      ],
      ease: heave,
    },
  ],
  plunging: {
    tall: 1.08,
    nearLegX: 24,
    nearLegY: -24,
    nearLegTurn: -0.7,
    farLegX: -18,
    farLegY: -20,
    farLegTurn: 0.6,
    ...holdBoth(6, -58, Math.PI / 2),
  },
  slammed: sunk,
  // The stone stands on its edge.
  fallen: fallenWith([52, -15, -0.285], undefined, 0.22),
  // Up with the stone, like a cup that he has won.
  proud: (time) => {
    const up = Math.abs(Math.sin(time * 0.12))
    return {
      tall: 1 + up * 0.05,
      bodyY: 6 - up * 8,
      helmTurn: -0.08,
      ...holdBoth(38, -120 - up * 14, -1.5),
    }
  },
  // He puts the stone down and leans on it, and one foot taps.
  bored: (time) => ({
    lean: 0.07,
    bodyY: 3 + Math.sin(time * 0.1) * 2.5,
    helmTurn: Math.sin(time * 0.05) * 0.08,
    ...hold(64, -104, 0.52),
    nearLegX: 28,
    nearLegTurn: -0.18 - Math.max(0, Math.sin(time * 0.3)) * 0.28,
    farLegX: -26,
  }),
  boredSteps: 170,
}

/** What he would strike with if he let go now. */
const GLOWS: Record<Stage, number> = { shove: 0, heave: 0.35, quake: 1 }

/** A big man with a beard like a fire, and a millstone on a stick. */
export const miller: HeroGlass = {
  moves,
  // It glows as he holds on to it, until it turns.
  weaponGlow: {
    color: "#ffdf9a",
    much(run) {
      const { knack } = run.hero
      if (isWaiting(run)) return GLOWS[stageNow(run) ?? "shove"]
      return knack?.of === "miller" ? windOf(knack) * 0.9 : 0
    },
  },
  isArmInFront: true,
  anatomy: {
    scale: SCALE,
    neck: { x: 6, y: -92, turn: 0 },
    hat: { x: 2, y: -60 },
    eyes: { x: 20, y: -45 },
    nearShoulder: { x: 46, y: -82 },
    farShoulder: { x: -44, y: -80 },
  },
  helm: [
    {
      points: [-36, -64, 40, -66, 48, -40, 42, -14, -34, -12, -42, -38],
      colors: [SKIN],
      light: 1.15,
    },
    {
      points: [
        -48, -48, -34, -44, -18, -28, 12, -22, 34, -28, 48, -44, 52, -16, 45,
        16, 38, 10, 32, 38, 20, 20, 8, 50, -6, 22, -20, 38, -28, 14, -40, 22,
        -50, -12,
      ],
      colors: BEARD,
      isSharp: true,
      light: 1.05,
      cut: (x, y) => Math.floor((x + y * 0.08 + 60) / 20),
    },
    { points: oval(32, -31, 10, 8), colors: ["#ff9a7a"], outer: 4 },
    line([0, -60, 18, -54, 18, -58, 2, -65]),
    line([26, -54, 44, -60, 44, -65, 26, -58]),
  ],
  hat: [
    {
      points: [-34, -14, -54, -46, -60, -82, -44, -62, -26, -26],
      colors: [GOLD],
      light: 1.1,
      cut: (x, y) => (x + y * 0.4 < -61 ? 0 : 1),
    },
    {
      points: [
        -46, 6, -54, -14, -34, -34, 8, -42, 48, -32, 62, -8, 52, 8, 4, 0,
      ],
      colors: CAP,
      cut: (x) => (x < -14 ? 0 : x < 24 ? 1 : 2),
    },
  ],
  eyes: eyesOf({ apart: 11, across: 7.5, down: 7.5 }),
  body: [
    {
      points: [
        -34, -70, 34, -70, 58, -52, 66, -18, 54, 10, -52, 10, -66, -18, -58,
        -52,
      ],
      colors: [SHIRT],
      cut: (x) => (x < 0 ? 0 : 1),
    },
    {
      points: [-34, -54, 44, -54, 56, -18, 48, 14, -36, 14, -46, -18],
      colors: APRON,
      light: 1.2,
      cut: (x, y) => (y < -30 ? 0 : 1) + (x < 2 ? 0 : 2),
    },
    {
      points: [-6, -28, 26, -28, 24, -8, 10, -3, -5, -8],
      colors: ["#c9b27c"],
      outer: 4,
    },
  ],
  nearArm: armOf("#ff6a40", SKIN, 1.35),
  farArm: armOf("#a83420", SKIN, 1.35),
  nearLeg: legOf("#6b4630"),
  farLeg: legOf("#523422"),
  weapon: [
    {
      points: [-28, -7, 112, -7, 112, 7, -28, 7],
      colors: [WOOD],
      isSharp: true,
      cut: (x) => Math.floor((x + 28) / 55),
    },
    {
      points: oval(STONE_AT, 0, STONE_SIZE),
      colors: STONE,
      light: 0.95,
      inner: 3.5,
      // Furrows from the middle out, as millstones have.
      cut: (x, y) =>
        Math.floor(((Math.atan2(y, x - STONE_AT) / Math.PI + 1) / 2) * 8),
    },
    {
      points: oval(STONE_AT, 0, 12),
      colors: ["#5a4630"],
      light: 0.6,
      outer: 5,
    },
  ],
  weaponLength: STONE_AT + STONE_SIZE,
  bladeLight: ["#fff0d0", "#ffd9a0", "#f3e4c4"],
  ownColors: [BEARD[0], SHIRT, CAP[0], APRON[0]],
}
