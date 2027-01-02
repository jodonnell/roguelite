import { blowStats, swingPhase } from "@/src/sim/hero"
import { windOf } from "@/src/sim/heroes/knacks/miller"
import {
  isWaiting,
  type Stage,
  stageNow,
  stageOf,
  waitsOf,
} from "@/src/sim/heroes/styles/miller"
import {
  along,
  alongLines,
  between,
  line,
  round,
  spot,
  wash,
} from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { gladEye, oval } from "./faces"
import type { HeroGlass } from "./figure"
import type { Sway } from "./sway"
import { sneezeNow } from "./sneeze"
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
  UPRIGHT,
  uppercut,
  type Moves,
  once,
} from "./moves"

const SKIN = "#e89a6c"
const SKIN_DEEP = "#8a4448"
const BEARD = "#f98a1e"
const BEARD_DEEP = "#8e3a34"
const BEARD_HIGH = "#ffd070"
const LINEN = "#f6e2b8"
const LINEN_LIGHT = "#fff0cc"
const LINEN_DEEP = "#a8785a"
const CAP = "#6fb03a"
const CAP_DEEP = "#1c4a48"
const CAP_HIGH = "#d0e878"
const WHEAT = "#ffc83e"
const WHEAT_DEEP = "#b0602a"
const STONE = "#b4b6c6"
const STONE_DEEP = "#4c4878"
const MOUSE = "#c4bcd4"
const IRON = "#4c4668"
const WOOD = "#a8683a"
const WOOD_DEEP = "#4e2440"

/** Few and large panes, each with one light on it: he is seen from across a room. */
const lit = (glass: Glass): Glass =>
  glass.map((shape) => ({
    ...shape,
    painted: { relief: 0.7, depth: 0.55, ...shape.painted },
  }))

/** Where the middle of the stone is, and how far it reaches from there. */
const STONE_AT = 122
const STONE_SIZE = 61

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
    lean: 0.13 + lift * 0.11,
    tall: 1.06 - drop * 0.14,
    bodyY: drop * 15,
    bodyTurn: swing * 0.13,
    helmY: late * 7 - 2,
    helmTurn: 0.04 - Math.sin(stride - 0.7) * 0.15,
    ...hold(58, -90 + late * 17, -2.46 - late * 0.24),
    farHandX: -58 + swing * 20,
    farHandY: -56 - Math.abs(swing) * 8,
    nearLegX: 16 + swing * 24,
    nearLegY: -Math.max(0, lift) * 20,
    nearLegTurn: -swing * 0.85,
    farLegX: -16 - swing * 24,
    farLegY: -Math.max(0, -lift) * 20,
    farLegTurn: swing * 0.85,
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
  return {
    lean: 0.14,
    bodyTurn: 0.14,
    bodyX: 14,
    helmTurn: -0.16,
    nearHandX: 110,
    nearHandY: -90,
  }
}
const DUST_STEPS = 32
/** What is left on his hand he shakes off, and his belly goes along. */
const dusting = (since: number): Change => {
  const shake = Math.sin(since * 0.95) * (1 - since / (DUST_STEPS * 1.3))
  return {
    lean: -0.07,
    tall: 1.02,
    bodyX: -7,
    bodyY: Math.abs(shake) * 4,
    bodyTurn: -0.05 + shake * 0.04,
    helmTurn: 0.1,
    nearHandX: 74 + shake * 6,
    nearHandY: -62 + shake * 17,
  }
}

/** The stone drawn back flat before his belly, to push it ahead. */
const pulledIn: Change = {
  lean: -0.08,
  bodyX: -14,
  bodyY: 5,
  bodyTurn: -0.08,
  ...holdBoth(-62, -58, -0.02),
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

/** Which way the stone hangs between his feet before it goes up. */
const LOW = 2.08
/** From between his feet he hoists it, and it nearly takes him along. */
const lowered: Change = {
  lean: 0.08,
  tall: 0.84,
  bodyX: -8,
  bodyY: 12,
  bodyTurn: -0.14,
  ...holdBoth(-26, -58, LOW),
  nearLegX: 44,
  nearLegTurn: -0.5,
  farLegX: -40,
  farLegTurn: 0.4,
}
const hoisted: Change = {
  lean: -0.12,
  tall: 1.12,
  bodyX: 12,
  helmTurn: -0.1,
  ...holdBoth(18, -132, -1.49),
  nearLegX: 42,
  nearLegY: -4,
  nearLegTurn: -0.25,
  farLegX: -36,
  farLegTurn: 0.3,
}

/** It goes up for as long as he holds it, and trembles when it can't go further. */
const heldPose = ({ hero, stats }: Run, time: number): Change => {
  const { heave: up, quake: full } = waitsOf(stats)
  const [half, whole] = hero.isHigh ? [lowered, lowered] : [raised, wound]
  if (hero.charge < up) return blend(pulledIn, half, hero.charge / up)
  const part = Math.min(1, (hero.charge - up) / (full - up))
  const pose = blend(half, whole, part)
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
    helmTurn: -0.08,
    lean: 0.18,
    tall: 0.86,
    bodyX: 8,
    bodyY: 6,
    bodyTurn: 0.14,
    ...holdBoth(58, -72, -0.24),
  },
  // The stone stands on the floor in full, and he is over it.
  quake: {
    lean: 0.2,
    tall: 0.82,
    bodyX: 12,
    bodyY: 12,
    bodyTurn: 0.12,
    helmTurn: -0.16,
    ...holdBoth(54, -80, -0.28),
  },
}
const letGoUp: Record<Stage, Change> = {
  shove: {
    lean: -0.04,
    tall: 1.05,
    bodyX: 4,
    helmTurn: -0.16,
    ...holdBoth(12, -102, -1.55),
  },
  heave: hoisted,
  quake: { ...hoisted, y: -12, tall: 1.16, helmTurn: -0.24 },
}
/** The stone jumps up once from what it hit, and his heels with it. */
const rebound: Partial<Record<Stage, Change>> = {
  shove: {
    lean: 0.1,
    bodyX: 14,
    bodyTurn: 0.1,
    helmTurn: 0.14,
    ...holdBoth(22, -62, -0.24),
  },
  heave: {
    lean: 0.24,
    tall: 0.97,
    bodyX: 14,
    bodyTurn: 0.16,
    helmTurn: 0.16,
    ...holdBoth(52, -82, -0.44),
    nearLegX: 40,
    nearLegTurn: -0.25,
    farLegX: -32,
    farLegY: -14,
    farLegTurn: 0.85,
  },
}
/** And so, with his arms still up, if it went up. */
const reboundUp: Change = {
  ...hoisted,
  lean: -0.16,
  tall: 1.03,
  bodyY: 6,
  helmTurn: -0.28,
  ...holdBoth(8, -126, -1.72),
}
/** For this part of his rest it does. */
const REBOUNDS = 0.42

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
    const ease = hero.isHigh ? uppercut : heave
    const pose = (hero.isHigh ? letGoUp : letGo)[stage]
    const cut = aim(`cut ${key}`, steps, ease, pose, legs)
    // A full one is on the floor at once, as that is when the floor shakes.
    const isDown = stage === "quake" && !hero.isHigh
    return { ...cut, at: isDown ? steps : at + CUT_AHEAD, isLong: true }
  }
  if (swingPhase(hero, stats) === "windup") {
    const walks = hero.isGrounded && Math.abs(hero.vx) > 1
    const steps = walks ? legsOf(running(stride)) : legs
    const pose = heldPose(run, time)
    return aim(`held ${hero.swings}`, stats.windup, easeOut, pose, steps)
  }
  const rested = hero.moveSteps - stats.windup - stats.active
  if (stage === "quake" && !hero.isHigh && rested < stats.recovery * SUNK) {
    return aim(`sunk ${hero.swings}`, 5, overshoot, sunk)
  }
  const isUp = hero.isHigh && stage !== "shove"
  const back = isUp ? reboundUp : rebound[stage]
  if (back && hero.isGrounded && rested < stats.recovery * REBOUNDS) {
    const isWalking = Math.abs(hero.vx) > 1
    return aim(`back ${key}`, 5, overshoot, legs, back, isWalking ? legs : {})
  }
  return aim(`rest ${key}`, stats.recovery, followThrough, idle(0), legs)
}

/** How high he sits on the stone as it rolls, and where its middle is then. */
const SEAT = -56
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
    helmY: Math.abs(paddle) * 5,
    helmTurn: -0.14 - Math.sin(time * 0.55 - 0.8) * 0.14,
    ...holdBoth(x, y, turn),
    nearLegX: 34 + paddle * 18,
    nearLegY: 6 - isUp * 14 - Math.max(0, Math.cos(time * 0.8)) * 12,
    nearLegTurn: -0.5 - paddle * 0.7,
    farLegX: -34 - paddle * 18,
    farLegY: 4 - isUp * 12 - Math.max(0, -Math.cos(time * 0.8)) * 12,
    farLegTurn: 0.7 - paddle * 0.7,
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
  const isRunning = hero.isGrounded && Math.abs(hero.vx) > 1
  const isStill = hero.isGrounded && !isRunning
  if (move !== "free" || sinceThrow >= (isStill ? DUST_STEPS : THROW_STEPS))
    return null
  const legs = !hero.isGrounded
    ? dangling
    : isRunning
      ? legsOf(running(clock.stride))
      : braced
  // The other hand has the stone, on his shoulder.
  const held = holdBoth(-30, -70, -2.2)
  if (sinceThrow >= THROW_STEPS) {
    const dusted = { ...held, ...dusting(sinceThrow), ...legs }
    return aim("dusting", 6, overshoot, dusted)
  }
  const pose = { ...held, ...throwing(run), ...legs }
  return aim("throwing", 5, overshoot, pose)
}

const idle = (time: number): Change => {
  const breath = Math.sin(time * 0.045)
  return {
    // All of him goes up with a breath, and his belly after it.
    tall: 1 + breath * 0.018,
    bodyY: 2 + breath * 3,
    bodyTurn: Math.sin(time * 0.0225) * 0.02,
    helmY: Math.sin(time * 0.045 - 0.9) * 2.4,
    helmTurn: Math.sin(time * 0.045 - 0.9) * 0.03,
    nearLegX: 26,
    farLegX: -26,
    ...hold(84, -58 + breath * 2, -1.34 + breath * 0.02),
    farHandX: -56,
    farHandY: -46 + breath * 2,
  }
}
/** The stone sinks into the ground, and he leans on the stick. */
const sunk: Change = {
  tall: 0.94,
  bodyY: 20,
  lean: -0.04,
  bodyTurn: 0.1,
  helmY: 6,
  helmTurn: 0.14,
  nearLegX: 36,
  nearLegTurn: -0.5,
  farLegX: -34,
  farLegTurn: 0.4,
  ...holdBoth(52, -112, 0.72),
}

/** When it begins to tickle, how often he draws his breath, and when it comes. */
const TICKLES = 74
const GASPS = 3
const GASP_STEPS = 17
const SNEEZES = TICKLES + GASPS * GASP_STEPS

/** He leans on the stone and one foot taps, until he has to sneeze. */
const leaningOn = (time: number): Change => {
  const leaning: Change = {
    lean: 0.07,
    bodyY: 3 + Math.sin(time * 0.1) * 2.5,
    helmTurn: Math.sin(time * 0.05) * 0.08,
    ...hold(64, -104, 0.52),
    nearLegX: 28,
    nearLegTurn:
      -0.18 - (time < TICKLES ? Math.max(0, Math.sin(time * 0.3)) * 0.28 : 0),
    farLegX: -26,
  }
  if (time < TICKLES) return leaning
  if (time < SNEEZES) {
    // Each breath gets his head further back, and he swells.
    const part = (time - TICKLES) / GASP_STEPS
    const much = (Math.floor(part) + easeOut(part % 1)) / GASPS
    return {
      ...leaning,
      lean: 0.07 - much * 0.17,
      tall: 1 + much * 0.09,
      bodyY: 0,
      helmTurn: -much * 0.4,
      helmY: -much * 5,
    }
  }
  if (time === SNEEZES) sneezeNow()
  const since = time - SNEEZES
  const left = Math.max(0, 1 - since / 26)
  return {
    ...leaning,
    lean: 0.07 + left * 0.22,
    tall: 1 - left * 0.15,
    bodyY: 3 + left * 9,
    // Then he shakes the rest of it out of his beard.
    helmTurn: left * 0.42 + Math.sin(since * 0.75) * (since < 40 ? 0.05 : 0),
  }
}

const moves: Partial<Moves> = {
  knack: byKnack,
  idle,
  running,
  stride: 140,
  // The stone pulls it back on the way up, and lifts it on the way down.
  rising: {
    lean: -0.06,
    tall: 1.08,
    bodyTurn: -0.14,
    helmTurn: -0.16,
    ...holdBoth(-10, -60, -3.55),
    nearLegX: 32,
    nearLegY: -18,
    nearLegTurn: -0.85,
    farLegX: -24,
    farLegY: 2,
    farLegTurn: 0.75,
  },
  // All that weight hangs there, and is as surprised as he is.
  top: {
    lean: 0.02,
    tall: 1.02,
    bodyY: -6,
    helmTurn: 0.12,
    ...holdBoth(8, -126, -2.3),
    farHandX: -62,
    farHandY: -92,
    nearLegX: 32,
    nearLegY: -16,
    nearLegTurn: -0.9,
    farLegX: -28,
    farLegY: -14,
    farLegTurn: 0.6,
  },
  // He has stopped, and his belly hasn't.
  stopping: {
    lean: -0.14,
    tall: 0.93,
    bodyX: 9,
    bodyY: 9,
    bodyTurn: 0.14,
    helmTurn: 0.16,
    ...hold(74, -64, -1.72),
    farHandX: -72,
    farHandY: -82,
    nearLegX: 46,
    nearLegTurn: -0.5,
    farLegX: -18,
    farLegTurn: -0.15,
  },
  turning: {
    lean: 0.24,
    tall: 0.9,
    bodyY: 12,
    bodyTurn: 0.1,
    helmTurn: 0.12,
    nearLegX: 38,
    nearLegY: 0,
    nearLegTurn: -0.5,
    farLegX: -40,
    farLegY: 0,
    farLegTurn: 0.55,
  },
  landedHard: {
    tall: 0.9,
    bodyY: 20,
    bodyTurn: 0.1,
    helmY: 6,
    helmTurn: 0.14,
    ...hold(80, -40, -0.9),
    farHandX: -78,
    farHandY: -70,
    nearLegX: 46,
    nearLegTurn: -0.5,
    farLegX: -46,
    farLegTurn: 0.5,
  },
  falling: (time) => ({
    lean: 0.04 + Math.sin(time * 0.25) * 0.05,
    tall: 1.04,
    bodyTurn: 0.04,
    helmTurn: -0.14,
    // Beside him, so that one sees what he thinks of it.
    ...hold(80, -122, -1.62 + Math.sin(time * 0.25 - 0.7) * 0.1),
    farHandX: -70,
    farHandY: -112 + Math.sin(time * 0.5) * 16,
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
  highSwing: {
    windup: { ...lowered, ...holdBoth(-26, -58, LOW - Math.PI * 2) },
    cuts: [{ ...hoisted, ...holdBoth(18, -132, UPRIGHT + 0.08) }],
    ease: uppercut,
  },
  plunging: {
    tall: 1.08,
    nearLegX: 24,
    nearLegY: -24,
    nearLegTurn: -0.7,
    farLegX: -18,
    farLegY: -20,
    farLegTurn: 0.6,
    ...holdBoth(6, -80, Math.PI / 2),
  },
  slammed: sunk,
  // The stone stands on its edge.
  fallen: fallenWith([52, -12, -0.36], undefined, 0.22),
  // Up with the stone, like a cup that he has won.
  proud: (time) => {
    const up = Math.abs(Math.sin(time * 0.12))
    const late = Math.abs(Math.sin(time * 0.12 - 0.5))
    return {
      tall: 0.95 + up * 0.12,
      bodyY: 10 - up * 14,
      bodyTurn: Math.sin(time * 0.12) * 0.05,
      helmTurn: 0.04 - late * 0.2,
      ...hold(82, -104 - late * 30, -1.5 + late * 0.14),
      farHandX: -62,
      farHandY: -96 - late * 34,
      nearLegY: 0,
    }
  },
  // All of him goes up, and comes down, and one feels it.
  cheering: (time) => {
    const up = Math.abs(Math.sin(time * 0.1))
    return {
      y: -up * 16,
      tall: 0.9 + up * 0.15,
      bodyY: 10 - up * 10,
      helmTurn: -up * 0.1,
      ...hold(82, -104 - up * 20, -1.42),
      farHandX: -62,
      farHandY: -100 - up * 22,
      nearLegX: 30,
      nearLegTurn: -up * 0.35,
      farLegX: -30,
      farLegTurn: up * 0.35,
    }
  },
  // He is too heavy to be thrown. His belly takes it, and his head comes after.
  hurt: {
    lean: -0.22,
    tall: 0.84,
    bodyX: -20,
    bodyY: 10,
    bodyTurn: 0.24,
    helmX: 12,
    helmY: 4,
    helmTurn: 0.3,
    ...hold(92, -66, -0.8),
    farHandX: -88,
    farHandY: -112,
    nearLegX: 50,
    nearLegY: -10,
    nearLegTurn: -0.8,
    farLegX: -28,
    farLegTurn: 0.2,
  },
  reeling: (steps) =>
    steps < 7
      ? {}
      : {
          lean: -0.1,
          tall: 1.02,
          bodyX: -6,
          bodyTurn: -0.1,
          helmX: -4,
          helmTurn: -0.24,
          farHandY: -84,
          nearLegY: 0,
          nearLegTurn: -0.45,
        },
  // So much of him bounces for longer than others do.
  settling: (steps) => {
    const hop = once((steps - 11) / 10) + once((steps - 21) / 8) * 0.35
    return {
      y: -52 - hop * 18,
      tall: 1 - hop * 0.05,
      nearLegTurn: 0.5 - hop * 0.8 - once((steps - 1) / 15) * 0.9,
      farLegTurn: 0.35 - hop * 0.6 - once((steps - 4) / 15) * 0.7,
    }
  },
  bored: leaningOn,
  boredSteps: 170,
}

/** What he would strike with if he let go now. */
const GLOWS: Record<Stage, number> = { shove: 0, heave: 0.35, quake: 1 }

/** The beard falls in locks, each of which ends in a curl. */
const beard: Shape = {
  points: [
    -46, -46, -34, -38, -20, -24, 8, -20, 34, -26, 48, -42, 56, -22, 58, 4, 52,
    26, 57, 40, 44, 38, 40, 50, 42, 62, 26, 57, 14, 70, 4, 58, -10, 64, -12, 50,
    -30, 54, -28, 38, -46, 34, -40, 18, -52, 2, -53, -24,
  ],
  colors: [BEARD],
  light: 1.02,
  outer: 5.4,
  inner: 3,
  cut: alongLines(
    [-24, -30, -26, 0, -20, 26, -11, 72],
    [26, -30, 22, 0, 30, 28, 38, 72],
  ),
  painted: {
    deep: BEARD_DEEP,
    high: BEARD_HIGH,
    round: 34,
    depth: 0.6,
    strokes: [
      // One long wave in each lock.
      line([-40, -26, -42, 2, -34, 24, -34, 40], 2.6, { strength: 0.6 }),
      line([-8, -12, -10, 12, 0, 34, 6, 54], 2.8, { strength: 0.6 }),
      line([10, -12, 8, 10, 16, 30, 22, 48], 2, { strength: 0.5 }),
      line([42, -20, 42, 2, 42, 22, 46, 40], 2.4, { strength: 0.6 }),
      // Flour has settled where he rubs his chin.
      wash([-2, -4, 10, 0, 24, -4], 13, 0.42, "#fff2d8"),
      wash([40, -20, 48, 0, 42, 20], 7, 0.45, "light"),
    ],
  },
}

/** Somebody has moved in, and he hasn't told anyone. */
const mouse: Glass = [
  ...[-7, 5].map((x): Shape => ({
    points: oval(-8 + x, 19, 5.4),
    colors: [MOUSE],
    outer: 2.8,
    painted: {
      deep: STONE_DEEP,
      strokes: [
        spot(round(-8 + x, 19.5, 2.8), "#f4a8b8", {
          strength: 0.9,
        }),
      ],
    },
  })),
  {
    points: [-18, 25, -13, 20, -6, 20, 0, 25, 1, 32, -5, 37, -13, 37, -19, 32],
    colors: [MOUSE],
    outer: 3,
    painted: {
      deep: STONE_DEEP,
      high: "#fff6ee",
      strokes: [
        ...[-12.5, -3.5].map((x) => spot(round(x, 27.5, 1.7, 2), "#1c0a24")),
        spot(round(-8, 32, 1.8, 1.4), "#f28ca0"),
      ],
    },
  },
]

const helm: Glass = [
  {
    points: [
      -36, -64, 4, -72, 42, -66, 49, -42, 44, -14, 6, -6, -34, -12, -42, -38,
    ],
    colors: [SKIN],
    light: 1.12,
    outer: 5,
    painted: {
      deep: SKIN_DEEP,
      high: "#ffdcae",
      strokes: [
        // The shade under his cap, out of which he looks.
        wash([-36, -58, 4, -55, 48, -57], 13, 0.4),
        spot(round(2, -24, 9, 6), "#ff8a5a", {
          strength: 0.4,
          soft: 7,
        }),
      ],
    },
  },
]

// His moustache hides what he thinks of it all, but not very well.
const moustache = [
  [
    24, -28, 12, -30, -6, -22, -20, -10, -26, -14, -22, -2, -8, -1, 8, -6, 22,
    -16,
  ],
  [
    24, -28, 34, -31, 46, -24, 56, -12, 62, -15, 58, -3, 46, -4, 34, -8, 24,
    -16,
  ],
].map((points, i): Shape => ({
  points,
  colors: [i ? "#ff9e3e" : "#f08a30"],
  light: 1.05,
  outer: 4,
  painted: {
    deep: BEARD_DEEP,
    high: BEARD_HIGH,
    strokes: i
      ? between(
          [28, -26, 40, -20, 56, -9],
          [28, -16, 38, -11, 52, -5],
          3,
          (at) => line(at, 1.7, { strength: 0.6 }),
        )
      : between(
          [20, -25, 4, -22, -18, -7],
          [20, -17, 6, -10, -12, -3],
          3,
          (at) => line(at, 1.7, { strength: 0.6 }),
        ),
  },
}))

const nose: Shape = {
  points: oval(31, -30, 11.5, 9.5),
  colors: ["#f59a72"],
  outer: 4,
  painted: {
    deep: SKIN_DEEP,
    high: "#ffe2c0",
    strokes: [
      spot(round(35, -34, 4.4, 3), "#fff6e2", {
        strength: 0.75,
        soft: 2,
      }),
      line([25, -25, 30, -22.5, 36, -24], 1.4, { strength: 0.5 }),
    ],
  },
}

/** All that hair swings after his head, and somebody in it holds on. */
const sway: Sway = {
  hung: [
    {
      glass: lit([beard, ...mouse]),
      x: 4,
      y: -34,
      way: Math.PI / 2,
      gives: 0.5,
      faces: { glad: -0.05, tired: 0.05, hurt: 0.1 },
    },
    {
      glass: lit([moustache[0]]),
      x: 18,
      y: -22,
      way: Math.PI,
      gives: 0.6,
      faces: { glad: 0.34, tired: -0.14, hurt: 0.3, wide: 0.2 },
    },
    {
      glass: lit([moustache[1]]),
      x: 30,
      y: -22,
      way: 0,
      gives: 0.7,
      faces: { glad: -0.42, tired: 0.2, hurt: -0.45, wide: -0.26 },
    },
    { glass: lit([nose]), x: 26, y: -32, way: 0, gives: 0.14 },
  ],
  head: 0.85,
  hand: 1,
  weapon: 1,
}

/** An ear of wheat, that grew out of his cap or was forgotten there. */
const ear: Glass = [
  {
    points: [-30, -20, -40, -44, -52, -62, -49, -65, -36, -47, -25, -24],
    colors: [WHEAT],
    outer: 3.2,
    painted: { deep: WHEAT_DEEP },
  },
  ...[0, 1, 2, 3].flatMap((i): Shape[] => {
    const [x, y] = [-45 - i * 5.4, -53 - i * 8]
    return [-1, 1].map((side) => ({
      points: [
        x,
        y + 4,
        x + side * 7 - 2,
        y - 1,
        x + side * 7 - 6,
        y - 12,
        x - 3,
        y - 6,
      ],
      colors: [WHEAT],
      light: 1.1,
      outer: 3,
      painted: { deep: WHEAT_DEEP, high: "#fff2b0" },
    }))
  }),
]

const hat: Glass = [
  {
    // Too much cloth, that sinks to one side like dough.
    points: [
      -46, 4, -60, -8, -62, -26, -44, -40, -10, -46, 26, -42, 50, -26, 56, -6,
      48, 4, 4, -4,
    ],
    colors: [CAP],
    outer: 5.2,
    inner: 2.8,
    cut: alongLines([-26, -48, -12, -28, -14, 6]),
    painted: {
      deep: CAP_DEEP,
      high: CAP_HIGH,
      round: 24,
      strokes: [
        line([-44, -30, -38, -14, -26, -4], 2.2, { strength: 0.6 }),
        line([2, -38, 14, -24, 16, -8], 2.2, { strength: 0.6 }),
        wash([-8, -42, 22, -39, 44, -24], 7, 0.45, "light"),
      ],
    },
  },
  {
    points: [
      -46, 4, -50, -5, -30, -11, 4, -14, 40, -12, 58, -9, 64, 0, 52, 5, 4, -2,
    ],
    colors: [LINEN],
    outer: 4.4,
    painted: {
      deep: LINEN_DEEP,
      high: "#fff8e2",
      strokes: along([-46, -1, -28, -6, 4, -8, 38, -6, 60, -2], 9, (x, y) =>
        line([x - 1, y - 3, x + 2, y + 3], 1.6, { strength: 0.55 }),
      ),
    },
  },
]

const eyesIn = (look: Look | "glad"): Glass => [
  ...[-11, 13].flatMap((x, i) =>
    look === "glad"
      ? [gladEye(x, 0, 6.6, "#ffa82a", "#ffe890")]
      : lampEye(
          {
            x,
            y: 0,
            size: i ? 6 : 6.4,
            color: "#ffa82a",
            high: "#ffe890",
            inward: i ? -1 : 1,
            dark: "#3a1838",
          },
          look,
        ),
  ),
  // Brows as white as his trade.
  ...[-12, 14].map((x, i): Shape => {
    const out = i ? 1 : -1
    const [outer, inner] =
      look === "angry"
        ? [-4, 5]
        : look === "tired"
          ? [5, -4]
          : look === "wide" || look === "glad"
            ? [-4, -9]
            : [3, -2]
    return {
      points: [
        x + out * 11,
        -8 + outer,
        x + out * 4,
        -14 + (outer + inner) / 2,
        x - out * 7,
        -11 + inner,
        x - out * 7,
        -6 + inner,
        x + out * 3,
        -8 + (outer + inner) / 2,
      ],
      colors: ["#fff0d2"],
      outer: 2.6,
      painted: { deep: "#c89a80" },
    }
  }),
]

const body: Glass = [
  {
    // He is made like a sack of flour, and wears one.
    points: [
      -36, -72, 0, -76, 36, -72, 58, -52, 67, -22, 60, 0, 36, 8, 0, 5, -36, 8,
      -60, 0, -67, -22, -58, -52,
    ],
    colors: [LINEN],
    outer: 5.6,
    inner: 3,
    cut: alongLines([-22, -80, -34, -40, -30, 22]),
    painted: {
      deep: LINEN_DEEP,
      high: "#fff4d2",
      round: 40,
      depth: 0.6,
      strokes: [
        // It is tight over his belly.
        line([-62, -28, -48, -20, -36, -22], 2.2, { strength: 0.55 }),
        line([64, -30, 52, -21, 40, -23], 2.2, { strength: 0.55 }),
        wash([44, -52, 56, -30, 56, -8], 8, 0.36, "light"),
        wash([-30, -60, 4, -44, 44, -60], 18, 0.45),
      ],
    },
  },
  {
    // A belt of rope.
    points: [
      -65, -13, -34, -5, 0, -3, 34, -5, 65, -14, 64, -5, 34, 4, 0, 6, -34, 4,
      -63, -4,
    ],
    colors: [CAP],
    outer: 4,
    painted: {
      deep: CAP_DEEP,
      high: CAP_HIGH,
      strokes: along([-63, -9, -34, -1, 0, 1, 34, -1, 63, -9], 13, (x, y) =>
        line([x - 3, y + 4, x + 3, y - 4], 1.7, { strength: 0.65 }),
      ),
    },
  },
]

/** It is tied behind his neck, and flies after him. */
const neckerchief: Glass = [
  {
    points: [
      0, -12, 24, -19, 52, -23, 84, -31, 104, -27, 90, -12, 99, 3, 82, 14, 92,
      30, 58, 23, 26, 17, 0, 12,
    ],
    colors: [CAP, "#82c044"],
    isSharp: true,
    cut: (x, y) => Math.floor((x + y * 0.3) / 34),
    painted: {
      deep: CAP_DEEP,
      high: CAP_HIGH,
      round: 11,
      depth: 0.7,
      strokes: [
        line([6, 0, 40, 0, 76, -4], 2, { strength: 0.5 }),
        wash([10, -9, 42, -15, 84, -24], 5, 0.35, "light"),
        // White dots, as such a one has.
        ...[
          [22, -7],
          [40, 11],
          [56, -12],
          [72, 7],
        ].map(([x, y]) => spot(round(x, y, 2.6), "#fff6e2")),
      ],
    },
  },
]

/** A shirt sleeve that is rolled up over an arm as thick as a sack. */
const sleeve = (color: string): Glass => [
  {
    points: [20, -13, 36, -13, 49, -14, 61, -8, 64, 4, 54, 14, 38, 13, 20, 14],
    colors: [SKIN],
    outer: 4.6,
    painted: {
      deep: SKIN_DEEP,
      high: "#ffdcae",
      strokes: [
        line([54, -6, 62, -4], 1.7, { strength: 0.6 }),
        line([54, 1, 63, 2], 1.7, { strength: 0.6 }),
        line([53, 8, 60, 8], 1.6, { strength: 0.6 }),
        // Flour up to the wrists.
        wash([48, -8, 56, -2, 52, 8], 9, 0.45, "#fff2d8"),
      ],
    },
  },
  {
    points: [-12, -16, 8, -19, 26, -17, 29, 0, 26, 18, 8, 19, -12, 15],
    colors: [color],
    outer: 5,
    painted: {
      deep: CAP_DEEP,
      high: CAP_HIGH,
      strokes: [
        line([-4, -8, 8, -4, 20, -8], 2, { strength: 0.6 }),
        line([-2, 6, 10, 4, 20, 8], 2, { strength: 0.6 }),
        wash([0, -14, 20, -13], 5, 0.4, "light"),
      ],
    },
  },
  {
    points: [22, -18, 31, -17, 33, 0, 31, 18, 22, 19, 24, 0],
    colors: [LINEN],
    outer: 3.6,
    painted: { deep: LINEN_DEEP, high: "#fff8e2" },
  },
]

/** Clogs, cut from one piece of wood. */
const clog = (color: string): Glass => [
  {
    points: [-13, -8, 13, -8, 14, 18, -15, 18],
    colors: ["#5a4a68"],
    outer: 4.4,
    painted: {
      strokes: [line([-6, -4, -7, 14], 2), line([4, -4, 5, 14], 1.6)],
    },
  },
  {
    points: [
      -17, 14, 10, 12, 20, 20, 32, 20, 43, 12, 42, 30, 32, 40, -16, 40, -20, 28,
    ],
    colors: [color],
    outer: 5,
    painted: {
      deep: WOOD_DEEP,
      high: "#f0b878",
      strokes: [
        line([-14, 30, 8, 33, 32, 28], 1.7, { strength: 0.6 }),
        line([-12, 22, 6, 24, 24, 25], 1.5, { strength: 0.5 }),
      ],
    },
  },
]

/** Where a furrow of the stone runs: straight, and past the middle. */
const furrow = (turn: number, aside: number, from: number): number[] => {
  const [right, down] = [Math.cos(turn), Math.sin(turn)]
  const to = Math.sqrt((STONE_SIZE - 6) ** 2 - aside ** 2)
  return [from, (from + to) / 2, to].flatMap((far) => [
    STONE_AT + right * far - down * aside,
    down * far + right * aside,
  ])
}

const millstone: Glass = [
  {
    points: [-28, -7, 112, -7, 112, 7, -28, 7],
    colors: [WOOD],
    isSharp: true,
    outer: 4.6,
    painted: {
      deep: WOOD_DEEP,
      high: "#e8a868",
      strokes: [
        line([-24, -2, 20, -3, 72, -1], 1.5, { strength: 0.6 }),
        line([10, 3, 40, 2, 72, 4], 1.5, { strength: 0.5 }),
        // Cord, where his hands go.
        ...[-6, 0, 6, 12, 36, 42, 48].map((x) =>
          line([x - 2, -7, x + 2, 7], 3.4, {
            width: [3.4],
            paint: LINEN_LIGHT,
            strength: 0.85,
          }),
        ),
      ],
    },
  },
  {
    points: round(STONE_AT, 0, STONE_SIZE),
    colors: [STONE],
    outer: 6,
    painted: {
      deep: STONE_DEEP,
      high: "#f2f0ea",
      round: 15,
      strokes: [
        // Furrows as millstones have, with the flour of years in them.
        ...Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2).flatMap(
          (turn) => [
            line(furrow(turn, 3, 18), 5, {
              width: [3, 4.2, 5],
              strength: 0.8,
              paint: "#4a4468",
            }),
            line(furrow(turn, 6, 19), 1.8, {
              width: [1.8],
              strength: 0.75,
              paint: "#fff2d8",
            }),
            line(furrow(turn, 21, 17), 2.4, { strength: 0.5 }),
          ],
        ),
        // A chip that he is sorry about.
        spot(
          [
            STONE_AT + 38,
            -49,
            STONE_AT + 46,
            -37,
            STONE_AT + 36,
            -38,
            STONE_AT + 30,
            -49,
          ],
          "#4a4468",
        ),
      ],
    },
  },
  {
    points: round(STONE_AT, 0, 17),
    colors: [IRON],
    outer: 4,
    painted: {
      deep: "#1a1430",
      high: "#9a94c0",
      strokes: [0, 1, 2, 3].map((i) =>
        spot(
          round(
            STONE_AT + Math.cos(i * 1.57 + 0.78) * 11.5,
            Math.sin(i * 1.57 + 0.78) * 11.5,
            1.8,
          ),
          "#c8c2e8",
        ),
      ),
    },
  },
  {
    points: round(STONE_AT, 0, 6),
    colors: [WOOD],
    outer: 2.6,
    painted: { deep: WOOD_DEEP },
  },
]

/** A big man with a beard like ripe wheat, and a millstone on a stick. */
export const miller: HeroGlass = {
  moves,
  // It glows as he holds on to it, until it turns.
  weaponGlow: {
    color: "#ffdf9a",
    much(run) {
      const { knack } = run.hero
      if (isWaiting(run)) return GLOWS[stageNow(run) ?? "shove"]
      const isRolling = run.hero.move === "dash" && knack?.of === "miller"
      if (isRolling) return GLOWS[stageOf(run.hero, run.stats)]
      return knack?.of === "miller" ? windOf(knack) * 0.9 : 0
    },
  },
  isArmInFront: true,
  isBlunt: true,
  anatomy: {
    scale: SCALE,
    neck: { x: 6, y: -92, turn: 0 },
    hat: { x: 2, y: -60 },
    eyes: { x: 20, y: -42 },
    nearShoulder: { x: 46, y: -82 },
    farShoulder: { x: -44, y: -80 },
    cape: { x: -34, y: -84 },
  },
  helm: lit(helm),
  hat: lit(hat),
  // The ear of wheat is loose, and nods after all that he does.
  tip: { glass: lit(ear), x: -30, y: -22 },
  cape: lit(neckerchief),
  eyes: {
    calm: eyesIn("calm"),
    tired: eyesIn("tired"),
    fierce: eyesIn("angry"),
    hurt: eyesIn("shut"),
    wide: eyesIn("wide"),
    glad: eyesIn("glad"),
  },
  sway,
  body: lit(body),
  nearArm: lit(sleeve(CAP)),
  farArm: lit(sleeve("#4f8234")),
  nearLeg: lit(clog("#c87e3e")),
  farLeg: lit(clog("#945834")),
  weapon: lit(millstone),
  weaponLength: STONE_AT + STONE_SIZE,
  glow: { color: "#c87a30", floor: "#ffc878" },
  bladeLight: ["#fff0d0", "#ffd9a0", "#f3e4c4"],
  ownColors: [BEARD, LINEN, CAP, WHEAT],
}
