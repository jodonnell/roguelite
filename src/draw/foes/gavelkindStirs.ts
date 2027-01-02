import { clamp } from "@/src/sim/between"
import type { Foe } from "@/src/sim/foes/foe"
import {
  FREES,
  leanOf,
  REST_STEPS,
  stuckFor,
  WINDUP,
} from "@/src/sim/foes/gavelkind"
import { createSpring } from "../spring"
import type { FoeGlass } from "./figure"
import { blowsInARow, flinchOf, SLACK, winceOf } from "./flinch"
import { together } from "./together"

/*
 * All of a Gavelkind that moves by itself: how it swings along as if somebody carried it,
 * lifts its own head, whirls over, and then pulls at it. Its face stays upright all the
 * while, as the face of a judge has to.
 */

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>

const TURN = Math.PI * 2
/** What isn't there now. */
const GONE = { wide: -1, tall: -1 }
/** For so many steps its face goes round its head as it turns, after its eyes. */
const TURNS = 16
/** A figure makes itself so narrow in the first steps after a turn: not this one. */
const NARROWED = [0.5, 0.85]
/** How far its face is from the middle of its head, the way that it looks. */
const ASIDE = 9
/** It is carried by its handle, this far above the middle of its head. */
const CARRIED_AT = 120
const BLINKS_EVERY = 170
/** How far its caps come out of its head. */
const CAPS_OUT = 7

const createSelf = ({ mood, facing }: Foe) => ({
  mood,
  facing,
  /** How far it has gone round in all. It never goes back, or it would be seen to. */
  spin: 0,
  was: 0,
  speed: 0,
  base: 0,
  /** What was left of its last lean as it began to wind up. */
  left: 0,
  aside: 0,
  since: TURNS,
  /** How far its handle bends after its head. */
  flex: createSpring(0, { stiffness: 0.55, damping: 0.9 }),
  eyes: "idle",
  mouth: "line",
})
type Self = ReturnType<typeof createSelf>
const selves = new WeakMap<Foe, Self>()

export const eyesOf = (foe: Foe) => selves.get(foe)?.eyes ?? "idle"
export const mouthOf = (foe: Foe) => selves.get(foe)?.mouth ?? "line"

const swing = (part: number) => part * part * (3 - 2 * part)
/** From 0 to 1 between two steps, slow at both ends. */
const ramp = (at: number, from: number, to: number) =>
  swing(clamp((at - from) / (to - from), 0, 1))
/** From 0 up to 1 and down again, between two steps of something that comes round. */
const during = (at: number, from: number, to: number, edge = 14) =>
  ramp(at, from, from + edge) * (1 - ramp(at, to - edge, to))

type Act = Readonly<{
  /** How far its head is turned, beside the whirl. */
  lean: number
  /** How far its face is, in the room. */
  tilt: number
  eyes: string
  mouth: string
  pose: Pose
}>

const brows = (up: number, frown: number): Pose => ({
  browBack: { y: -up, turn: frown },
  browFront: { y: -up, turn: -frown },
})

/** Somebody who isn't there carries it, and it is a judge with nothing to judge. */
const hangs = (time: number, ahead: number): Act => {
  const goes = clamp(Math.abs(ahead) / 2.5, 0, 1)
  const still = 1 - goes
  const at = time % 720
  /** It calls for order: twice. */
  const calls = during(at, 70, 160) * still
  const raps = at > 90 && at < 150 ? Math.max(0, Math.sin((at - 90) * 0.21)) : 0
  /** It shakes its head over somebody. */
  const tuts = during(at, 240, 350) * still
  const shakes = Math.sin((at - 240) * 0.17) * tuts
  /** It nods off over a long case, and starts up. */
  const nods = ramp(at, 430, 590) * (1 - ramp(at, 600, 606)) * still
  const starts = during(at, 600, 650, 8) * still
  const sway = Math.sin(time * 0.052)
  const late = Math.sin(time * 0.052 - 0.9)
  const last = Math.sin(time * 0.052 - 1.8)
  const isNodding = nods > 0.35
  const isBlinking = time % BLINKS_EVERY < 7
  return {
    lean:
      sway * 0.035 +
      ahead * 0.026 -
      calls * 0.1 +
      raps * 0.2 * calls +
      nods * 0.13,
    tilt: late * 0.03 - ahead * 0.012 + nods * 0.2 + shakes * 0.05,
    eyes:
      nods > 0.75 || isBlinking
        ? "closed"
        : isNodding
          ? "tired"
          : starts > 0.3
            ? "wide"
            : tuts > 0.5
              ? "closed"
              : "idle",
    mouth: starts > 0.3 ? "oh" : calls > 0.5 ? "grit" : "line",
    pose: {
      hammer: {
        y: late * 6 + raps * calls * 13 + nods * 9 - starts * 7,
      },
      handle: { turn: -late * 0.07 - ahead * 0.016 },
      grip: { turn: -last * 0.09 - ahead * 0.02 },
      face: {
        x: shakes * 11,
        y: last * 2 + nods * 5 - calls * 2,
        wide: -Math.abs(shakes) * 0.07,
      },
      mouth: { x: shakes * 3, wide: last * 0.05 - tuts * 0.25 },
      browBack: {
        y: last * 1.5 - tuts * 7 - starts * 12 + nods * 5 + calls * 4,
        turn: calls * 0.25 - tuts * 0.2,
      },
      browFront: {
        y: late * 1.5 - tuts * 10 - starts * 12 + nods * 6 + calls * 4,
        turn: -calls * 0.25 + tuts * 0.1,
      },
      capBack: { x: -Math.max(0, late) * 2 },
      capFront: { x: Math.max(0, last) * 2 },
    },
  }
}

/** It sees somebody, hauls up its head, holds its breath, draws one more, and lets go. */
const windsUp = (foe: Foe): Act => {
  const { moodSteps: at } = foe
  const { dips, heaves, aimed, cocks, goes, ends } = WINDUP
  const starts = ramp(at, 0, 4) * (1 - ramp(at, dips, heaves))
  // Its handle is whipped about by the start that it has had.
  const springs = Math.sin(at * 0.75) * Math.exp(-at / 7)
  const dipped = ramp(at, dips, heaves) * (1 - ramp(at, heaves, heaves + 9))
  const isUp = ramp(at, heaves, aimed)
  const held = ramp(at, aimed, cocks)
  const cocked = ramp(at, cocks, cocks + 6)
  const whirls = ramp(at, goes, goes + 3)
  // It strains, more and more.
  const strain = held * (1 - cocked)
  const shakes = Math.sin(at * 1.9) * (strain + cocked * (1 - whirls) * 1.2)
  const sways = Math.sin(at * 0.22) * isUp * (1 - whirls)
  const swells = isUp * 0.35 + held * 0.3 + cocked * 0.35
  const glare = { wide: swells - 1, tall: swells - 1 }
  const out = starts * 1.25 + held * 0.25 * (1 - cocked) + cocked * 1.15
  const cap = CAPS_OUT * out * (1 - whirls)
  const smear = at > goes + 1 ? { tall: 0, wide: 0 } : GONE
  const frown = dipped * 0.3 + isUp * 0.42 * (1 - cocked) + whirls * 0.4
  return {
    lean: sways * 0.03 + shakes * 0.012,
    tilt:
      dipped * 0.16 -
      (isUp * 0.2 + held * 0.08 + cocked * 0.16) * (1 - ramp(at, goes, ends)),
    eyes:
      at < dips ? "wide" : at < cocks ? "angry" : at < goes ? "wide" : "angry",
    mouth: at < dips ? "oh" : at < cocks ? "grit" : at < goes ? "gasp" : "roar",
    pose: {
      all: {
        tall: starts * 0.02 - dipped * 0.1 + cocked * 0.03,
        wide: dipped * 0.05 - cocked * 0.02,
      },
      hammer: {
        y: -starts * 8 + dipped * 10,
        tall: leanOf(foe).size - 1,
        wide: leanOf(foe).size - 1,
      },
      handle: {
        tall: starts * 0.06 + held * 0.04,
        turn: shakes * 0.02 + springs * 0.16,
      },
      grip: { turn: shakes * 0.03 + springs * 0.3 },
      face: { y: -starts * 4 + dipped * 7 + shakes, x: dipped * 5 },
      mouth: { wide: shakes * 0.04 + strain * 0.12 },
      ...brows(starts * 11 - dipped * 5 - isUp * 4 + cocked * 17, frown),
      capBack: { x: -cap },
      capFront: { x: cap },
      glareBack: { x: -cap, ...glare },
      glareFront: { x: cap, ...glare },
      whirl: smear,
    },
  }
}

const comesDown = ({ moodSteps: at, vy }: Foe): Act => {
  const fast = clamp(vy / 26, 0, 1)
  return {
    lean: 0,
    tilt: 0,
    eyes: "angry",
    mouth: "roar",
    pose: {
      all: { tall: 0.09 * fast, wide: -0.06 * fast },
      face: { y: 5 },
      ...brows(-6, 0.42),
      glareBack: {},
      glareFront: {},
      trail: at > 0 ? { tall: fast - 1 } : GONE,
      whirl: at < 1 ? { tall: -0.3, wide: -0.3 } : GONE,
    },
  }
}

/** Each time that it pulls, and harder. */
const TUGS = [
  [26, 42, 0.5],
  [46, 62, 0.75],
  [66, FREES, 1.1],
] as const

/** Its head is in the floor. Its handle hums, and then it pulls, three times. */
const isStuck = (at: number): Act => {
  const lands = Math.exp(-at / 5)
  const free = ramp(at, FREES, FREES + 4)
  let pull = 0
  let way = 0
  TUGS.forEach(([from, to, hard], i) => {
    pull += during(at, from, to, 6) * hard
    way += during(at, from, to, 6) * hard * (i % 2 ? -1 : 1)
  })
  const works = Math.sin(at * 1.3) * pull
  const pants = Math.sin(at * 0.24) * (1 - Math.min(1, pull))
  const shakes = at > FREES + 3 ? Math.sin(at * 1.1) * 0.5 : 0
  const isPulling = pull > 0.3
  const stuck = at < FREES
  return {
    lean: way * 0.07 + works * 0.012 + lands * 0.03 + (1 - free) * 0.035,
    tilt: way * 0.1 + shakes * 0.14 + (1 - free) * 0.07,
    eyes: stuck ? (isPulling ? "shut" : "rest") : "wide",
    mouth: stuck ? (isPulling ? "grit" : at < 20 ? "gasp" : "pant") : "oh",
    pose: {
      all: {
        tall:
          -0.2 * lands +
          pull * 0.02 +
          free * 0.05 * (1 - ramp(at, 88, REST_STEPS)),
        wide: 0.03 * lands - pull * 0.03,
      },
      hammer: { y: (1 - free) * 6 - pull * 5 },
      handle: { turn: way * 0.16, tall: -lands * 0.12 },
      grip: {
        turn: way * 0.22 + works * 0.04,
        tall: pull * 0.06 - lands * 0.1,
      },
      face: {
        y: lands * 12 + pants * 1.5 - pull * 5,
        x: -way * 4 + shakes * 8,
      },
      mouth: { tall: pants * 0.3 * (isPulling ? 0 : 1), wide: works * 0.06 },
      browBack: {
        y: (1 - lands) * 3 - pull * 3,
        turn: isPulling ? 0.35 : -0.3,
      },
      browFront: {
        y: (1 - lands) * 6 - pull * 5,
        turn: isPulling ? -0.35 : 0.3,
      },
      capBack: { x: -lands * 3 - pull * 2, turn: -lands * 0.1 },
      capFront: { x: lands * 3 + pull * 2, turn: lands * 0.1 },
      boards: {
        tall:
          ramp(at, -1, 2) *
            (1 + lands * 0.4 + works * 0.05) *
            (1 - ramp(at, FREES, FREES + 6)) -
          1,
      },
    },
  }
}

const actOf = (foe: Foe, time: number, ahead: number): Act => {
  if (foe.isAsleep)
    return { lean: 0.12, tilt: 0.16, eyes: "closed", mouth: "line", pose: {} }
  const stuck = stuckFor(foe)
  if (stuck !== null) return isStuck(stuck)
  switch (foe.mood) {
    case "idle":
    case "rest":
      return hangs(time, ahead)
    case "windup":
      return windsUp(foe)
    case "strike":
      return comesDown(foe)
  }
}

/** From so many blows on, it takes them for contempt of court. */
const OUTRAGED = 3

/** Somebody has struck a judge: its face is knocked round the barrel, and its caps jump out. */
const isStruck = (foe: Foe, time: number): Pose => {
  const flinch = flinchOf(foe, time, SLACK)
  if (!flinch) return {}
  const { much, muchLater, left } = flinch
  const [late, last] = [2, 5].map(muchLater)
  const isOutraged = blowsInARow(foe) >= OUTRAGED
  const rattles = Math.sin(time * 1.6) * left * left
  const up = isOutraged ? -7 : 17
  /** Boards hold it, if it is stuck. */
  const loose = stuckFor(foe) === null ? 1 : 0.35
  return {
    hammer: { x: -much * 12 * loose, y: -much * 7, turn: -much * 0.17 * loose },
    handle: { turn: late * 0.34 },
    grip: { turn: last * 0.5 },
    face: { x: -much * 20, y: -late * 6, turn: -late * 0.2 },
    eyes: { x: -late * 5 },
    browBack: {
      x: -late * 4,
      y: -late * up,
      turn: isOutraged ? late * 0.3 : 0,
    },
    browFront: {
      x: -last * 4,
      y: -last * (up + 6),
      turn: isOutraged ? -last * 0.3 : 0,
    },
    mouth: { x: -last * 6, tall: late * 0.25 },
    capBack: { x: -late * 13 + rattles * 2, turn: -late * 0.1 },
    capFront: { x: late * 9 - rattles * 2, turn: last * 0.12 },
  }
}

/** Goes on by a step in the whirl, from wherever it is. */
const turnOn = (self: Self, foe: Foe, lean: number) => {
  const mood = stuckFor(foe) === null ? foe.mood : "rest"
  const isNew = self.mood !== mood
  if (isNew && mood === "windup") {
    self.base = Math.round(self.spin / TURN) * TURN
    self.left = self.spin - self.base
  }
  self.was = self.spin
  const before = self.speed
  const { turn, aside } = leanOf(foe)
  if (mood === "windup") {
    self.left *= 0.84
    self.spin = self.base + turn + self.left + lean
    self.aside = aside
  } else {
    const target = Math.round(self.spin / TURN) * TURN + lean
    const pace = mood === "idle" ? 0.24 : mood === "strike" ? 1 : 0.55
    self.spin += (target - self.spin) * pace
    self.aside *= 1 - pace
  }
  self.speed = self.spin - self.was
  self.flex.kick(clamp((before - self.speed) * 0.32, -0.16, 0.16))
  // It hums like a ruler at the edge of a desk.
  if (isNew && mood === "rest") self.flex.kick(0.42)
  self.flex.step(0)
  self.mood = mood
}

const HIDES = ["whirl", "trail", "boards", "glareBack", "glareFront"] as const

export const stirGavelkind: Stirs = ({ foe, time, ahead }) => {
  const self = selves.get(foe) ?? createSelf(foe)
  selves.set(foe, self)
  self.since += 1
  if (self.facing !== foe.facing) {
    self.facing = foe.facing
    self.since = 0
    // It is as it was in the room.
    self.spin *= -1
    self.was *= -1
    self.speed *= -1
    self.aside *= -1
    self.flex.set(-self.flex.now())
  }
  const act = actOf(foe, time, ahead)
  turnOn(self, foe, act.lean)
  const struck = isStruck(foe, time)
  const wince = stuckFor(foe) === null ? winceOf(foe) : undefined
  const isOutraged = blowsInARow(foe) >= OUTRAGED
  self.eyes = wince === "wide" && isOutraged ? "angry" : (wince ?? act.eyes)
  self.mouth = wince ? (isOutraged ? "grit" : "gasp") : act.mouth

  const { spin, since } = self
  const flex = clamp(self.flex.now(), -0.5, 0.5)
  const handle = flex * 0.45 + (act.pose.handle?.turn ?? 0)
  const grip = flex * 0.75 + (act.pose.grip?.turn ?? 0)
  // Its eyes are round first, then its brows and mouth, and its head last.
  const goneRound = (late: number) =>
    -2 * ASIDE * 2.4 * (1 - ramp(since, late, late + TURNS - 5))
  const isTurning = Math.sin(Math.PI * ramp(since, 0, TURNS))
  const held = self.mood === "idle" ? Math.sin(spin) : 0
  const hidden = Object.fromEntries(
    HIDES.filter((name) => !act.pose[name]).map((name) => [name, GONE]),
  )
  return together(act.pose, hidden, struck, {
    all: { wide: 1 / (NARROWED[since] ?? 1) - 1 },
    hammer: {
      turn: spin,
      x: self.aside - held * CARRIED_AT,
      wide: -isTurning * 0.2,
    },
    handle: { turn: flex * 0.45 },
    grip: { turn: flex * 0.75 },
    strap: { turn: -(spin + handle + grip) },
    face: { turn: act.tilt - spin, x: goneRound(4), y: -isTurning * 3 },
    eyes: { x: goneRound(0) * 0.25 },
    browBack: { x: goneRound(1) * 0.12 },
    browFront: { x: goneRound(1) * 0.12 },
    mouth: { x: goneRound(5) * 0.15 },
  })
}
