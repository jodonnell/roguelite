import { clamp } from "@/src/sim/between"
import { FOE_GRAVITY, type Foe } from "@/src/sim/foes/foe"
import {
  BOUNCE,
  EYES,
  openEyes,
  REST_STEPS,
  SQUASHED,
  WINDUP,
} from "@/src/sim/foes/fortywink"
import type { FoeGlass } from "./figure"
import { type Flinch, flinchOf, recoil, toss } from "./flinch"
import { together } from "./together"

/*
 * All of a Fortywink that moves by itself: how it breathes, dreams and listens, goes head
 * over heels, and lies there without its breath.
 */

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>

const TURN = Math.PI * 2
const SETTLES = 0.35
/** In which step of its rest it begins to doze off. */
export const DOZES = REST_STEPS - 34

/** How far each has turned, and how it faced then. */
const turned = new WeakMap<Foe, Readonly<{ roll: number; facing: number }>>()

/** Half a turn in each hop, so that it lands on its head, on its feet, and so on. */
const rollOf = (foe: Foe): number => {
  const last = turned.get(foe)
  // As it turns round, all of it is seen from the other side.
  const was = last ? last.roll * (last.facing === foe.facing ? 1 : -1) : 0
  const { hops = 0, squashed = 0 } = foe.tumble ?? {}
  let roll = was + (Math.round(was / TURN) * TURN - was) * SETTLES
  if (foe.mood === "strike") {
    const isDown = squashed > 0
    const lands = ((isDown ? hops : hops + 1) % 2) * Math.PI
    const next = isDown
      ? lands + Math.round((was - lands) / TURN) * TURN
      : lands + Math.ceil((was - lands) / TURN - 0.01) * TURN
    const left = isDown ? 1 : Math.max(1, (BOUNCE - foe.vy) / FOE_GRAVITY)
    roll = was + (next - was) / left
  }
  turned.set(foe, { roll, facing: foe.facing })
  return roll
}

/** From 0 up to 1 and down again, between two steps of something that comes round. */
const during = (at: number, from: number, to: number) =>
  at <= from || at >= to
    ? 0
    : Math.sin((Math.PI * (at - from)) / (to - from)) ** 2

/** In: it swells. Out: it sinks, and blows the end of its cap out of its face. */
const sleeps = (time: number): Pose => {
  const breath = Math.sin(time * 0.05)
  const late = Math.sin(time * 0.05 - 0.8)
  const blows = clamp(-Math.cos(time * 0.05) * 1.5, 0, 1)
  const at = time % 760
  const nestles = during(at, 120, 190)
  const dreams = during(at, 380, 500)
  const runs = dreams * Math.sin(time * 0.55)
  return {
    body: {
      tall: breath * 0.1,
      wide: -breath * 0.035,
      turn: late * 0.05 + nestles * Math.sin(time * 0.42) * 0.09,
    },
    armBack: { turn: late * 0.12 },
    armFront: { turn: -late * 0.12 },
    // It runs in its dream, and smacks its lips.
    footBack: { turn: runs * 0.5, x: -dreams * 7 },
    footFront: {
      turn: nestles * Math.sin(time * 0.42) * 0.3 + runs * 0.5,
      x: dreams * 7,
    },
    cap: { turn: late * 0.05 },
    tailTop: { turn: -blows * 0.3 },
    tailEnd: { turn: -blows * 1.5 },
    mouth: {
      wide: blows * 0.5 + runs * 0.4,
      tall: blows * 0.7 - 0.2 - runs * 0.35,
    },
    bubble: { wide: -breath * 0.5 - 0.45, tall: -breath * 0.5 - 0.45 },
  }
}

const NO_BUBBLE = { wide: -1, tall: -1 }

/** With each eye that opens it starts. Then it lies quite still, and listens. */
const listens = ({ moodSteps }: Foe, time: number, eyes: number): Pose => {
  const start = Math.max(0, 1 - moodSteps / 16)
  const jolt = start * Math.sin(moodSteps * 1.1)
  const isUp = eyes >= EYES
  const taps = isUp ? Math.max(0, Math.sin(time * 0.35)) : 0
  const turns = isUp ? 0 : Math.sin(time * 0.06)
  return {
    body: {
      tall: start * 0.22 + Math.sin(time * 0.09) * 0.02,
      wide: -start * 0.08,
      turn: jolt * 0.06,
    },
    // Its cap is an ear: it pricks it up, and turns it to where the noise was.
    tailTop: { turn: (isUp ? -1.5 : -1) + turns * 0.12 },
    tailEnd: { turn: (isUp ? -1 : -1.3) + turns * 0.3 + taps * 0.25 },
    armFront: { turn: isUp ? 0.5 : 0 },
    footFront: { turn: -taps * 0.5 },
    bubble: NO_BUBBLE,
  }
}

const windsUp = ({ moodSteps }: Foe, time: number): Pose => {
  const { yawns, holds, nods, ends } = WINDUP
  if (moodSteps < yawns) return { bubble: NO_BUBBLE }
  if (moodSteps < holds) {
    // The yawn shakes it.
    const quiver = Math.sin(time * 0.9) * clamp((moodSteps - 20) / 12, 0, 1)
    return {
      body: { turn: quiver * 0.012 },
      armBack: { turn: quiver * 0.07 },
      armFront: { turn: -quiver * 0.07 },
      tongue: { turn: quiver * 0.1 },
      bubble: NO_BUBBLE,
    }
  }
  // It is at bursting, and totters on one foot.
  const strain = clamp((moodSteps - holds) / (ends - holds), 0, 1)
  const quiver = Math.sin(time * 1.7) * strain
  // With its cap over its eyes it presses itself down once more, to spring.
  const press = clamp((moodSteps - nods) / (ends - nods), 0, 1) ** 2
  const totter = moodSteps < nods ? Math.sin((moodSteps - holds) * 0.27) : 0
  return {
    body: {
      turn: totter * 0.05 + quiver * 0.01 - press * 0.12,
      wide: strain * 0.07 + quiver * 0.012 + press * 0.06,
      tall: strain * 0.05 - quiver * 0.012 - press * 0.08,
    },
    // Its cheeks are at bursting too.
    mouth: { wide: strain * 0.14 + quiver * 0.03, tall: strain * 0.16 },
    footFront: { turn: totter * 0.35 },
    armBack: { turn: -totter * 0.3 },
    armFront: { turn: -totter * 0.3 },
    tailEnd: { turn: quiver * 0.12 },
    bubble: NO_BUBBLE,
  }
}

/** How flat it is in each step on the floor, from the first. */
const FLATTENED = [-0.3, -0.46, -0.34, -0.06]

const tumbles = (foe: Foe, roll: number): Pose => {
  const { squashed } = foe.tumble ?? { squashed: 0 }
  const fast = clamp(Math.abs(foe.vy) / BOUNCE, 0, 1)
  const tall =
    squashed > 0 ? (FLATTENED[SQUASHED - squashed] ?? 0) : fast * 0.16
  const gone = squashed > 0 ? -1 : -(1 - fast) * 0.15
  const isUp = squashed === 0
  const rises = isUp && foe.vy < 0 ? fast : 0
  const curls = isUp ? (1 - fast) ** 2 : 0
  const splays = isUp ? (foe.vy > 0 ? fast : 0) : 0.5
  return {
    all: { tall, wide: squashed > 0 ? -tall * 0.75 : -fast * 0.1 },
    // It goes up drawn out like a sausage, curls up at the top, and lands as a star.
    body: {
      turn: roll,
      tall: rises * 0.16 - curls * 0.16,
      wide: -rises * 0.16,
    },
    armBack: { turn: -splays * 0.9 + curls * 1.2 },
    armFront: { turn: splays * 0.9 - curls * 1.2 },
    footBack: { turn: splays * 0.8 - curls * 1.1 },
    footFront: { turn: -splays * 0.8 + curls * 1.1 },
    mouth: { tall: splays * 0.45 - curls * 0.4, wide: splays * 0.25 },
    // Its cap can hardly keep up.
    cap: { y: -splays * 4 - rises * 2, turn: splays * 0.2 },
    tailTop: { turn: -splays * 0.9 + curls * 0.5 },
    tailEnd: { turn: Math.sin(foe.moodSteps * 0.9) * 0.5 },
    smear: { turn: roll, wide: gone, tall: gone },
    bubble: NO_BUBBLE,
  }
}

const FEATHERS = [
  [-2.3, 7.5, 0.3],
  [0.5, 9, 2.1],
  [2.6, 6.8, 4.4],
] as const
const FLOATS = 46

/** What the fall has knocked out of it sails down. */
const feathers = (steps: number): Pose =>
  Object.fromEntries(
    FEATHERS.map(([aside, up, phase], i) => {
      const slowed = (1 - 0.93 ** steps) / 0.07
      const size = clamp((FLOATS + i * 7 - steps) / 14, 0, 1) - 1
      return [
        `feather${i}`,
        {
          x: aside * slowed + Math.sin(steps * 0.11 + phase) * 9,
          y: Math.min(0, steps * 1.9 - up * slowed),
          turn: phase + Math.sin(steps * 0.11 + phase) * 0.7,
          wide: size,
          tall: size,
        },
      ]
    }),
  )

/** It wheezes, and with each breath there is a little more in it. */
const wheezes = ({ moodSteps }: Foe, roll: number): Pose => {
  const begun = clamp((moodSteps - 12) / 10, 0, 1)
  const ends = clamp((REST_STEPS - moodSteps) / 20, 0, 1)
  const breath = Math.sin(moodSteps * 0.24) * begun * ends
  const sways = Math.sin(moodSteps * 0.12) * begun * ends
  return {
    body: {
      turn: roll + sways * 0.05,
      tall: breath * 0.09,
      wide: -breath * 0.04,
    },
    armBack: { turn: -breath * 0.16 },
    armFront: { turn: breath * 0.16 },
    mouth: { tall: breath * 0.35 },
    tongue: { tall: breath * 0.15, turn: sways * 0.25 },
    tailEnd: { turn: sways * 0.3 },
    bubble: NO_BUBBLE,
    ...(moodSteps < DOZES ? feathers(moodSteps) : {}),
  }
}

/** What hit it runs out into its corners, and its cap nearly leaves it. */
const flinches = (flinch: Flinch): Pose => {
  const thrown = recoil(flinch)
  const out = toss(flinch, 20)
  return {
    body: { turn: thrown * flinch.away * 0.34, y: -out * 8 },
    armBack: { turn: out * 1.1, wide: out * 0.4 },
    armFront: { turn: -out * 1.1, wide: out * 0.4 },
    footBack: { turn: -out * 0.9, wide: out * 0.3 },
    footFront: { turn: out * 0.9, wide: out * 0.3 },
    cap: { y: -out * 24, turn: -thrown * 0.3 },
    tailTop: { turn: -out * 1.6 },
    tailEnd: { turn: thrown * 0.9 },
  }
}

const acts = (foe: Foe, time: number): Pose => {
  const roll = rollOf(foe)
  switch (foe.mood) {
    case "idle": {
      const eyes = openEyes(foe)
      const pose = eyes > 0 ? listens(foe, time, eyes) : sleeps(time)
      return {
        ...pose,
        body: { ...pose.body, turn: (pose.body?.turn ?? 0) + roll },
      }
    }
    case "windup": {
      const pose = windsUp(foe, time)
      return {
        ...pose,
        body: { ...pose.body, turn: (pose.body?.turn ?? 0) + roll },
      }
    }
    case "strike":
      return tumbles(foe, roll)
    case "rest":
      return wheezes(foe, roll)
  }
}

export const stirFortywink: Stirs = ({ foe, time }) => {
  const flinch = flinchOf(foe)
  const pose = acts(foe, time)
  if (!flinch || foe.mood === "strike") return pose
  return { ...together(pose, flinches(flinch)), bubble: NO_BUBBLE }
}
