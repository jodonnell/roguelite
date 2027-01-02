import type { Foe } from "@/src/sim/foes/foe"
import {
  FLATTENS,
  HANGS,
  STRETCHES,
  UNLATCHES,
} from "@/src/sim/foes/inglecrook"
import { clamp01, smoothFrom } from "../between"
import { alongLines, between, line, round, spot, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, easeIn, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, NIGHT, NO_LEAD } from "./pieces"

const ENAMEL = "#2aa878"
const ENAMEL_LIGHT = "#a8f5b4"
const ENAMEL_DEEP = "#1a4a7a"
const BRASS = "#dc9430"
const BRASS_LIGHT = "#ffdc78"
const BRASS_DEEP = "#7a2e44"
const IRON = "#54609c"
const IRON_LIGHT = "#cfe0ff"
const IRON_DEEP = "#1c1648"
const EMBER = "#ff9a2e"
const TONGUE = "#b8487e"

const enamel = { deep: ENAMEL_DEEP, high: ENAMEL_LIGHT } as const
const brass = { deep: BRASS_DEEP, high: BRASS_LIGHT } as const
const iron = { deep: IRON_DEEP, high: IRON_LIGHT } as const

/** Its legs hang from so high up. */
const HIP = 50
/**
 * A paw of brass, as those of old stoves are, on a leg that is longer than one thinks. It
 * swings from the hip.
 */
const paw = (color: string): Glass =>
  pawFromFloor(color).map(({ painted, points, ...rest }) => ({
    ...rest,
    points: downBy(points, HIP),
    painted: {
      ...painted,
      strokes: painted?.strokes?.map((stroke) => ({
        ...stroke,
        points: downBy(stroke.points, HIP),
      })),
    },
  }))
const downBy = (points: readonly number[], by: number) =>
  points.map((value, i) => (i % 2 ? value + by : value))
const pawFromFloor = (color: string): Glass => [
  {
    points: [-9, -64, 9, -64, 8, -38, 12, -18, -11, -18, -8, -38],
    colors: [color],
    outer: 5,
    painted: {
      ...brass,
      round: 8,
      strokes: [
        line([-7, -50, 0, -47, 7, -50], 2.4, { strength: 0.6 }),
        line([-7, -42, 0, -39, 7, -42], 2.4, { strength: 0.6 }),
      ],
    },
  },
  {
    points: [-14, -20, 4, -27, 17, -19, 27, -10, 28, 1, -14, 1, -17, -9],
    colors: [color],
    outer: 5.5,
    painted: {
      ...brass,
      round: 11,
      strokes: [
        line([10, -11, 12, 0], 2.8),
        line([19, -9, 21, 0], 2.8),
        wash([-10, -18, 8, -22], 8, 0.5),
      ],
    },
  },
]

const eyesIn = (look: Look): Glass =>
  lamps(
    {
      at: [
        [-20, 0],
        [19, -1],
      ],
      size: 15,
      color: "#ffc23a",
      high: "#fff8c0",
    },
    look,
  )

const brow = (way: 1 | -1): Glass => [
  {
    points: [-19, 3, -17, -6, 0, -10, 15, -7, 20, 2, 2, 1].map((value, i) =>
      i % 2 ? value : value * way,
    ),
    colors: [BRASS],
    light: 1.15,
    outer: 4,
    painted: { ...brass, round: 6 },
  },
]

/** How hot it is in there: cold, glowing, or a furnace. */
type Heat = 0 | 1 | 2

/** Its throat: a round hole with a rim, and what glows in there. */
const throat = (heat: Heat): Glass => {
  const [a, b] = heat > 1 ? [38, 41] : [34, 37]
  return [
    {
      points: round(0, 0, 46, 49),
      colors: [BRASS],
      outer: 6,
      painted: {
        ...brass,
        round: 9,
        strokes: Array.from(
          { length: 9 },
          (_, i) => (i * Math.PI) / 4.5 + 0.4,
        ).map((turn) =>
          spot(round(Math.cos(turn) * 41, Math.sin(turn) * 44, 2.6), "ink"),
        ),
      },
    },
    disc(0, 0, a, b, heat > 0 ? "#e8641a" : "#4a1c3c", {
      light: [0.7, 1.35, 1.6][heat],
      outer: 4,
      painted: {
        deep: heat > 0 ? "#9a2420" : "#1c0a2c",
        high: heat > 0 ? "#ffc45a" : "#a04a3c",
        strokes:
          heat > 0
            ? [
                wash([-16, b * 0.4, 16, b * 0.4], 34, 0.9, EMBER),
                wash([-10, b * 0.66, 10, b * 0.66], 15, 0.95, "#fff0a0"),
                spot(round(3, -b * 0.34, a * 0.56, b * 0.32), NIGHT, {
                  strength: 0.8,
                  soft: 9,
                }),
              ]
            : [],
      },
    }),
    // The bars of its grate are its teeth.
    ...(heat > 1 ? [-23, -8, 8, 23] : []).flatMap((x): Shape[] => {
      const up = Math.sqrt(1 - (x / 42) ** 2) * 43
      return [-1, 1].map((way) => ({
        points: [
          x - 6.5,
          way * up,
          x + 6.5,
          way * up,
          x * 0.94,
          way * (up - (way < 0 ? 15 : 18)),
        ],
        colors: [IRON_LIGHT],
        light: 1.1,
        outer: 3.2,
        painted: { ...iron, round: 4 },
      }))
    }),
  ]
}

/** What the fire paints onto its door: a grin, clenched teeth, or a mouth that hangs. */
const grins = {
  idle: [-22, 41, -9, 52, 9, 52, 23, 38],
  windup: [-25, 47, -9, 41, 9, 41, 25, 47],
  rest: [-18, 50, -6, 43, 7, 49, 20, 42],
} as const

/** Its door, with a mouth cut into it that the fire shines through. */
const door = (mouth: keyof typeof grins): Glass => [
  {
    points: round(0, 37, 37, 40),
    colors: [IRON],
    outer: 6,
    painted: {
      ...iron,
      round: 19,
      hatch: 0.1,
      strokes: [
        line(grins[mouth], 12, {
          paint: mouth === "rest" ? "#c8781e" : "#ffb83a",
          width: mouth === "windup" ? [13, 15, 15, 13] : [6, 12, 12, 6],
          strength: 1,
        }),
        ...[-14, 0, 14].map((x) => line([x, 34, x, 62], 3.2, { width: [3.2] })),
        line([-19, 18, 0, 9, 19, 18], 3, { strength: 0.6 }),
      ],
    },
  },
  disc(0, 0, 11, 8, BRASS, { outer: 4, painted: brass }),
]

/**
 * What is between its two halves, and is only seen as they part: folds of iron, like those
 * of a bellows, and the fire in each of the gaps.
 */
const folds = (heat: Heat): Glass => {
  const count = 4
  const fold = 19
  const gap = ["#5a2440", "#ffa03a", "#ffd25a"][heat]
  return [
    {
      points: [-60, 8, -60, -count * fold, 60, -count * fold, 60, 8],
      colors: [gap],
      light: [0.6, 1.75, 2][heat],
      isSharp: true,
      outer: 4,
      painted: {
        deep: heat > 0 ? "#f0701e" : "#2a1038",
        high: heat > 0 ? "#fff0a0" : "#8a4a5a",
        round: 9,
        relief: 0.5,
      },
    },
    ...Array.from({ length: count }, (_, i): Shape => {
      const y = -i * fold
      return {
        points: [
          -60,
          y + 2,
          -73,
          y - 3,
          -60,
          y - 8,
          0,
          y - 5,
          60,
          y - 8,
          73,
          y - 3,
          60,
          y + 2,
          0,
          y + 5,
        ],
        colors: [IRON],
        outer: 3.4,
        painted: { ...iron, round: 5 },
      }
    }),
  ]
}

const pipeStrokes = (wide: number, from: number, to: number) => [
  wash([-wide * 0.6, from, -wide * 0.6, to], wide * 0.7, 0.45),
  line([wide * 0.45, from - 4, wide * 0.45, to + 4], 3.4, {
    paint: "light",
    strength: 0.6,
  }),
]

/** What its upper half leaves behind in the air as it comes down. */
const streak = (far: number, wide: number, color: string): Shape => {
  const parts = Array.from({ length: 9 }, (_, i) => i / 8)
  const at = (away: number, part: number) => {
    const turn = -1.5 - part * 0.85
    return [Math.cos(turn) * away, Math.sin(turn) * away]
  }
  return {
    points: [
      ...parts.flatMap((part) => at(far, part)),
      ...parts
        .toReversed()
        .slice(1)
        .flatMap((part) => at(far - wide * (1 - part), part)),
    ],
    colors: [color],
    light: 1.25,
    outer: NO_LEAD,
    painted: { ...enamel, round: 14 },
  }
}

/** Gone, until a pose brings it. */
const HIDDEN = { tall: -1, wide: -1 }

/** Its upper half is lifted by so much, and what is between the halves with it. */
const lifted = (up: number, more: { x?: number; turn?: number } = {}) => ({
  top: { y: -up, ...more },
  folds: { tall: Math.min(0, -0.42 + up / 110), turn: (more.turn ?? 0) / 2 },
})
/** Its brows go up by so much, and frown by so much. */
const brows = (up: number, frown: number) => ({
  browNear: { y: -up, turn: frown },
  browFar: { y: -up, turn: -frown },
})
const PUFF = { wide: -0.55, tall: -0.55 }

/** What is known of each from one step to the next. */
type Memory = {
  facing: number
  sinceTurn: number
  gait: number
}
const memories = new WeakMap<Foe, Memory>()
const remember = (foe: Foe, ahead: number): Memory => {
  const known = memories.get(foe) ?? {
    facing: foe.facing,
    sinceTurn: 99,
    gait: 0,
  }
  memories.set(foe, known)
  known.sinceTurn = known.facing === foe.facing ? known.sinceTurn + 1 : 0
  known.facing = foe.facing
  known.gait += ((ahead > 0.2 ? 1 : 0) - known.gait) * 0.12
  return known
}

type Stirs = NonNullable<FoeGlass["stirs"]>

/** Clang: it hardly moves, but nothing that is loose on it stays where it was. */
const winces: NonNullable<FoeGlass["winces"]> = ({ much, away }) => ({
  body: { turn: away * much * 0.07, tall: -much * 0.04 },
  top: { x: away * much * 15, y: much * 15, turn: away * much * 0.14 },
  lid: { y: -much * 46, x: away * much * 12, turn: away * much * 0.75 },
  pipe: { turn: away * much * 0.5, tall: -much * 0.15 },
  elbow: { turn: away * much * 0.7 },
  cap: { y: -much * 22 },
  door: { turn: -much * 0.75 },
  browNear: { y: -much * 7, turn: -much * 0.5 },
  browFar: { y: -much * 7, turn: much * 0.5 },
  smoke: { y: -much * 12, wide: much * 0.9, tall: much * 0.9 },
  frontNear: { y: -much * 10, turn: -much * 0.3 },
  backNear: { x: -much * 6 },
})

/** 0, then 1 from one time on until another, and softly so. */
const during = (from: number, to: number, now: number, soft = 10) =>
  smoothFrom(from, from + soft, now) * (1 - smoothFrom(to - soft, to, now))

const sleeps: Stirs = ({ time }) => {
  const breath = Math.sin(time * 0.05)
  return {
    top: { y: -breath * 4 },
    lid: { y: -Math.max(0, breath) * 5, turn: Math.max(0, breath) * 0.08 },
    door: { turn: -Math.max(0, breath) * 0.06 },
    smoke: { y: -breath * 4, wide: breath * 0.2, tall: breath * 0.2 },
  }
}

/**
 * It walks as a heavy stove is walked across a kitchen: it heaves up its front, lets that
 * drop, and drags its behind after. And between two meals it chews, sighs and simmers.
 */
const stands: Stirs = ({ foe, time, walked, ahead }) => {
  const { gait, sinceTurn } = remember(foe, ahead)
  const phase = walked / 8
  const rock = Math.sin(phase) * gait
  const front = Math.max(0, rock)
  const behind = Math.max(0, -rock)
  /** All that is loose on it jumps as its front comes down. */
  const clatter =
    Math.max(0, Math.sin(phase - Math.PI)) ** 2 * gait * Math.sin(time * 1.3)
  const swings = Math.exp(-sinceTurn / 7) * Math.cos(sinceTurn * 0.42)

  const at = (time + foe.id * 97) % 480
  const calm = 1 - gait
  const chews = during(30, 150, at, 16) * calm
  const bite = Math.sin(at * 0.26) * chews
  const swallows = during(150, 178, at, 12) * calm
  const sighs = during(215, 315, at, 30) * calm
  const simmers = during(345, 450, at, 40) * calm
  const rattle = Math.sin(time * 0.95) * simmers
  const breath = Math.sin(time * 0.05)
  /** It stands on one side, and after a while on the other. */
  const leans = Math.sin(time * 0.031) * calm
  return {
    body: {
      turn: -front * 0.14 + behind * 0.07 - swings * 0.1 + leans * 0.018,
      y: -Math.abs(rock) * 6,
      tall:
        breath * 0.02 -
        sighs * 0.1 -
        swallows * 0.09 +
        simmers * 0.02 +
        bite * 0.025,
      wide:
        -breath * 0.02 +
        sighs * 0.035 +
        swallows * 0.03 -
        simmers * 0.03 -
        bite * 0.015 -
        swings * 0.2,
    },
    top: {
      // Its upper half goes round as it chews, as the jaw of a cow does.
      x: leans * 2 + Math.cos(at * 0.26) * chews * 4,
      y: breath * 4 + bite * 6 + swallows * 13 + sighs * 12 - simmers * 2,
      turn: rock * 0.05 + bite * 0.045 + leans * 0.03 + sighs * 0.03,
    },
    maw: {
      wide: bite * 0.08,
      tall: -bite * 0.1,
      x: bite * 3,
      y: sighs * 7,
    },
    door: {
      turn: -Math.max(0, bite) * 0.16 - clatter * 0.05 - simmers * 0.06,
    },
    lid: {
      y: -Math.abs(rattle) * 7 - Math.abs(clatter) * 8 - simmers * 4,
      turn: rattle * 0.17 + clatter * 0.12,
    },
    browNear: {
      y: sighs * 4 - simmers * 7 - swallows * 6,
      turn: bite * 0.12 - sighs * 0.25,
    },
    browFar: {
      y: sighs * 4 - simmers * 7 - swallows * 6,
      turn: -bite * 0.12 + sighs * 0.25,
    },
    pipe: {
      turn: breath * 0.07 - rock * 0.1 - leans * 0.1 - bite * 0.05,
      tall: breath * 0.03 - sighs * 0.16,
    },
    elbow: { turn: Math.sin(time * 0.05 - 0.9) * 0.14 + sighs * 0.5 },
    cap: { y: -Math.abs(rattle) * 6 },
    smoke: {
      y: breath * 3 - (sighs + simmers) * 9,
      wide: breath * 0.15 + (sighs + simmers) * 0.5,
      tall: breath * 0.15 + (sighs + simmers) * 0.5,
    },
    frontNear: { y: -front * 19, x: front * 9, turn: -front * 0.28 },
    frontFar: { y: -front * 14, x: front * 9, turn: -front * 0.2 },
    backNear: { y: -behind * 10, x: behind * 7, turn: behind * 0.24 },
    backFar: { y: -behind * 8, x: behind * 7, turn: behind * 0.2 },
  }
}

/** Flat, it shivers. Stretched, it can hardly keep its door shut. */
const strains: Stirs = ({ foe }) => {
  remember(foe, 0)
  const { moodSteps } = foe
  const isFlat = during(FLATTENS, STRETCHES + 2, moodSteps, 8)
  const held = clamp01((moodSteps - STRETCHES - 10) / 32)
  const tremble = Math.sin(moodSteps * 1.7)
  const paddle = Math.sin(moodSteps * 0.34)
  return {
    body: { turn: -held * 0.035, x: tremble * isFlat * 1.3 },
    top: { y: -held * 8, turn: tremble * 0.012 * held },
    door: { turn: -Math.abs(tremble) * 0.05 * held },
    lid: {
      y: -Math.abs(tremble) * 7 * held - Math.abs(tremble) * 3 * isFlat,
      turn: tremble * 0.12 * held,
    },
    cap: { y: -Math.abs(tremble) * 3 * held },
    smoke: { y: -isFlat * moodSteps * 0.7 },
    frontNear: { turn: paddle * 0.22 * held, y: paddle * 4 * held },
    frontFar: { turn: -paddle * 0.22 * held, y: -paddle * 4 * held },
  }
}

/** All that it draws in goes down in gulps, and it gets fuller and fuller. */
const swallowsAll: Stirs = ({ foe }) => {
  remember(foe, 0)
  const { moodSteps } = foe
  const full = smoothFrom(14, 115, moodSteps)
  const draws = smoothFrom(4, 20, moodSteps)
  const gulp = Math.sin(moodSteps * 0.36)
  const after = Math.sin(moodSteps * 0.36 - 1.5)
  const shake = Math.sin(moodSteps * 1.3) * draws
  return {
    body: {
      wide: full * 0.055 + after * 0.022 * draws,
      tall: -after * 0.02 * draws,
      turn: shake * 0.006,
    },
    top: { y: -full * 25 - after * 4 * draws, turn: after * 0.02 },
    folds: { tall: full * 0.25 + after * 0.04 * draws },
    maw: { wide: gulp * 0.05 * draws, tall: gulp * 0.06 * draws },
    neck: { tall: after * 0.12 * draws },
    door: { turn: Math.sin(moodSteps * 0.9) * 0.13 * draws },
    pipe: { turn: after * 0.05 * draws, tall: -after * 0.06 * draws },
    elbow: { turn: shake * 0.1 },
    lid: { turn: shake * 0.05 },
    cap: { y: -Math.abs(shake) * 2 },
  }
}

/** In which step of its rest it burps. */
const BURPS = 25
/** It pants with its tongue out, or coughs, and its lid jumps each time. */
const pants: Stirs = ({ foe }) => {
  remember(foe, 0)
  const { moodSteps, attack } = foe
  const beat = Math.sin(moodSteps * 0.24)
  const later = Math.sin(moodSteps * 0.24 - 1)
  // Halfway through that, something comes up again.
  const isFull = attack === "" && moodSteps < HANGS
  const queasy = isFull ? during(13, BURPS, moodSteps, 7) : 0
  const burp = isFull ? during(BURPS, BURPS + 11, moodSteps, 3) : 0
  const cough =
    attack === "" || moodSteps < 14
      ? 0
      : Math.max(0, Math.sin(moodSteps * 0.25)) ** 4
  return {
    body: {
      tall: beat * 0.055 - cough * 0.07 + queasy * 0.1 - burp * 0.12,
      wide: -beat * 0.008 - queasy * 0.05,
      turn: cough * 0.07 - queasy * 0.01 + burp * 0.03,
    },
    top: {
      y: beat * 9 + cough * 12 - queasy * 10 + burp * 10,
      turn: later * 0.02 - queasy * 0.03,
    },
    maw: { tall: later * 0.1 - queasy * 0.14 + burp * 0.12, x: burp * 3 },
    door: { turn: later * 0.12 - cough * 0.5 - burp * 0.35 },
    tongue: {
      tall: beat * 0.12 - queasy * 0.4 + burp * 0.45,
      turn: later * 0.2,
    },
    browNear: { y: -queasy * 8 },
    browFar: { y: -queasy * 8 },
    lid: {
      y: -cough * 20 - burp * 22 - Math.max(0, beat) * 4,
      turn: cough * 0.3 + burp * 0.4,
    },
    cap: { y: -cough * 15 - burp * 14 },
    pipe: { tall: cough * 0.2 + burp * 0.3 - queasy * 0.1, turn: later * 0.08 },
    elbow: { turn: later * 0.12 - burp * 0.15 },
    smoke: {
      y: -cough * 14 - burp * 12,
      wide: cough * 0.7 + burp * 0.9 - queasy * 0.3,
      tall: cough * 0.7 + burp * 0.9 - queasy * 0.3,
    },
  }
}

const stirsIn = ({ mood, isAsleep }: Foe): Stirs => {
  if (isAsleep) return sleeps
  return { idle: stands, windup: strains, strike: swallowsAll, rest: pants }[
    mood
  ]
}

const heatOf = ({ mood, moodSteps, isAsleep }: Foe): string => {
  if (isAsleep) return "idle"
  if (mood === "strike") return "hot"
  if (mood !== "windup" || moodSteps < STRETCHES) return "idle"
  return moodSteps < UNLATCHES ? "warm" : "hot"
}

/** Whether its two halves are apart, so that one sees between them. */
const isParted = ({ mood, moodSteps, attack, isAsleep }: Foe) =>
  !isAsleep &&
  ((mood === "windup" && moodSteps >= STRETCHES) ||
    mood === "strike" ||
    (mood === "rest" && (attack !== "" || moodSteps < 6)))

const on = (part: string, x: number, y: number) =>
  ({ on: part, at: [x, y] }) as const

/** An old stove that swallows whatever is loose in its kitchen. */
export const inglecrook: FoeGlass = {
  // So heavy that a blow hardly shakes it.
  gives: 0.35,
  scale: 1.36,
  tells: true,
  parts: {
    smear: {
      isLost: true,
      light: ENAMEL_LIGHT,
      shine: 0.35,
      looks: { idle: [streak(214, 40, ENAMEL), streak(150, 26, BRASS)] },
      wears: ({ mood, moodSteps }) =>
        mood === "strike" && moodSteps > 1 && moodSteps < 7
          ? "idle"
          : undefined,
    },
    backFar: { at: [-56, -3 - HIP], isInner: true, glass: paw("#b87a3a") },
    frontFar: { at: [34, -3 - HIP], isInner: true, glass: paw("#b87a3a") },
    backNear: { at: [-34, -HIP], glass: paw(BRASS) },
    frontNear: { at: [54, -HIP], glass: paw(BRASS) },
    // Its lower half, which its upper one sits in like an egg in its cup.
    body: {
      glass: [
        {
          points: [
            -56, -18, -78, -36, -89, -62, -86, -84, -74, -101, 74, -101, 86,
            -84, 89, -62, 78, -36, 56, -18, 0, -13,
          ],
          colors: [ENAMEL],
          light: 1.2,
          outer: 6.5,
          painted: {
            ...enamel,
            round: 46,
            hatch: 0.12,
            strokes: [
              ...between(
                [-64, -88, -69, -62, -52, -26],
                [-30, -92, -34, -60, -26, -22],
                3,
                (points) => line(points, 2.6, { strength: 0.4 }),
              ),
              wash([-10, -88, -16, -52, -4, -24], 20, 0.45),
              // What it was before all this: a stove with a flower on it.
              ...Array.from({ length: 5 }, (_, i) => (i * Math.PI * 2) / 5).map(
                (turn) =>
                  spot(
                    round(
                      -48 + Math.cos(turn) * 7.5,
                      -60 + Math.sin(turn) * 7.5,
                      5,
                    ),
                    "#ffe9b0",
                    { strength: 0.85 },
                  ),
              ),
              spot(round(-48, -60, 3), BRASS_DEEP),
            ],
          },
        },
        {
          points: [-80, -94, -79, -105, 79, -105, 80, -94],
          colors: [BRASS],
          outer: 5.5,
          painted: {
            ...brass,
            round: 6,
            strokes: [-66, -46, -26].map((x) =>
              spot(round(x, -99, 2.4), "ink", { strength: 0.7 }),
            ),
          },
        },
        {
          points: [-60, -13, -63, -24, 63, -24, 60, -13],
          colors: [BRASS],
          outer: 5,
          painted: { ...brass, round: 6 },
        },
      ],
    },
    folds: {
      ...on("body", 0, -98),
      isBehind: true,
      isInner: true,
      looks: { idle: folds(0), warm: folds(1), hot: folds(2) },
      // Shut, nothing of them is seen: then they aren't painted.
      wears: (foe) => (isParted(foe) ? heatOf(foe) : undefined),
    },
    top: {
      ...on("body", 0, -98),
      isBehind: true,
      glass: [
        {
          points: [
            -74, 10, -79, -14, -71, -36, -58, -52, 58, -52, 71, -36, 79, -14,
            74, 10,
          ],
          colors: [ENAMEL],
          light: 1.26,
          outer: 6.5,
          cut: alongLines([-90, 2, 0, 6, 90, 2]),
          painted: {
            ...enamel,
            round: 34,
            hatch: 0.1,
            strokes: [
              ...between(
                [-60, -42, -67, -18, -66, 2],
                [-34, -46, -37, -20, -36, 2],
                3,
                (points) => line(points, 2.6, { strength: 0.4 }),
              ),
              wash([-24, -2, 20, 2, 60, -2], 12, 0.5),
            ],
          },
        },
        {
          points: [-72, -48, -70, -60, 70, -60, 72, -48],
          colors: [BRASS],
          outer: 6,
          painted: { ...brass, round: 7 },
        },
      ],
    },
    // The pipe goes up, thinks better of it, and goes up somewhere else.
    pipe: {
      ...on("top", -40, -56),
      late: 0.14,
      isBehind: true,
      glass: [
        {
          points: [-15, 12, -15, -18, 15, -18, 15, 12],
          colors: [IRON],
          isSharp: true,
          painted: { ...iron, round: 12, strokes: pipeStrokes(15, 10, -16) },
        },
        {
          points: [-18, -11, -18, -21, 18, -21, 18, -11],
          colors: [BRASS],
          outer: 4.5,
          painted: brass,
        },
      ],
    },
    elbow: {
      ...on("pipe", 0, -18),
      late: 0.3,
      isBehind: true,
      glass: [
        {
          points: [
            -14, 2, -15, -10, 2, -19, 11, -23, 11, -34, 40, -34, 40, -14, 15,
            -2, 14, 3,
          ],
          colors: [IRON],
          painted: {
            ...iron,
            round: 13,
            strokes: [
              line([-12, -9, 7, -18, 19, -23], 2.6, { strength: 0.6 }),
              wash([15, -31, 15, -21, 0, -9], 10, 0.4),
              line([34, -31, 34, -17, 14, -7], 3.4, {
                paint: "light",
                strength: 0.55,
              }),
            ],
          },
        },
      ],
    },
    cap: {
      ...on("elbow", 26, -33),
      late: 0.42,
      glass: [
        {
          points: [-27, 1, -16, -11, 0, -23, 16, -11, 27, 1, 0, 6],
          colors: [BRASS],
          cut: alongLines([-2, 12, 1, -28]),
          painted: { ...brass, round: 13 },
        },
      ],
    },
    lid: {
      ...on("top", 24, -58),
      isBehind: true,
      hops: 0.7,
      glass: [
        disc(0, -19, 7, 6, BRASS, { outer: 4, painted: brass }),
        {
          points: [-36, 5, -32, -7, -14, -15, 14, -15, 32, -7, 36, 5],
          colors: [IRON],
          outer: 5.5,
          painted: {
            ...iron,
            round: 10,
            strokes: [line([-26, -5, 0, -10, 26, -5], 2.6, { strength: 0.5 })],
          },
        },
      ],
    },
    eyes: {
      ...on("top", 17, -26),
      isInner: true,
      blinks: true,
      gazes: 6,
      looks: {
        idle: eyesIn("sly"),
        wide: eyesIn("wide"),
        shut: eyesIn("shut"),
        hurt: eyesIn("shut"),
        angry: eyesIn("angry"),
        rest: eyesIn("tired"),
        slammed: eyesIn("dazed"),
      },
      wears(foe) {
        const { mood, moodSteps, attack, isAsleep } = foe
        if (isAsleep) return "shut"
        if (mood === "windup") {
          if (moodSteps < FLATTENS || moodSteps >= UNLATCHES) return "wide"
          return moodSteps < STRETCHES ? "shut" : "angry"
        }
        if (mood === "strike") return "angry"
        if (mood === "idle") return "idle"
        if (attack === "choked") return moodSteps < 40 ? "wide" : "rest"
        return attack === "slammed" ? "slammed" : "rest"
      },
    },
    browNear: { ...on("top", -4, -42), isInner: true, glass: brow(-1) },
    browFar: { ...on("top", 37, -43), isInner: true, glass: brow(1) },
    // As it opens wide, its mouth comes out of it on a pipe of its own.
    neck: {
      ...on("body", 30, -60),
      isInner: true,
      wears: ({ mood, moodSteps, attack }) =>
        mood === "strike" ||
        (mood === "rest" && !attack && moodSteps < HANGS + 12)
          ? "out"
          : undefined,
      looks: {
        out: [0, 1, 2].map((i) => ({
          points: round(6 + i * 13, 0, 13, 41),
          colors: [IRON],
          outer: 5,
          painted: { ...iron, round: 9 },
        })),
      },
    },
    maw: {
      ...on("body", 44, -60),
      looks: { idle: throat(0), warm: throat(1), hot: throat(2) },
      wears: heatOf,
    },
    tongue: {
      ...on("maw", 4, 15),
      isInner: true,
      late: 0.5,
      hangs: true,
      isLost: true,
      wears: ({ mood, moodSteps, attack, isAsleep }) =>
        mood === "rest" && !attack && !isAsleep && moodSteps < HANGS + 8
          ? "rest"
          : undefined,
      looks: {
        rest: [
          {
            points: [-15, -6, 15, -6, 17, 12, 12, 30, 0, 36, -12, 30, -17, 12],
            colors: [TONGUE],
            light: 1.1,
            outer: 4.5,
            painted: {
              deep: "#4a1858",
              high: "#ffb8c8",
              round: 10,
              strokes: [line([0, -2, 1, 13, 0, 28], 2.8, { strength: 0.6 })],
            },
          },
        ],
      },
    },
    door: {
      ...on("maw", 0, -38),
      isInner: true,
      late: 0.08,
      points: Math.PI / 2,
      looks: {
        idle: door("idle"),
        hurt: door("windup"),
        windup: door("windup"),
        rest: door("rest"),
      },
    },
    // Out of the cap comes what it can't keep in.
    smoke: {
      ...on("cap", 0, -18),
      late: 0.6,
      // Light, but without a glow: that would be a large one for a little smoke.
      light: "#cfe0ff",
      isInner: true,
      isLost: true,
      glass: [
        disc(0, -12, 16, 15, "#c8d8f4", { light: 1.1, outer: NO_LEAD }),
        disc(10, -34, 12, 11, "#e4ecff", { light: 1.1, outer: NO_LEAD }),
        disc(-3, -51, 7, 7, "#f2f6ff", { light: 1.1, outer: NO_LEAD }),
      ],
    },
  },
  poses: {
    idle: {
      pose: { ...lifted(0), neck: { wide: -0.9 }, smoke: PUFF },
      steps: 18,
      ease: overshoot,
    },
    // It starts, rears up and toots as a kettle does: there is something to eat.
    windup: {
      pose: {
        ...lifted(9, { x: -5, turn: -0.06 }),
        ...brows(12, -0.3),
        neck: { wide: -0.9 },
        eyes: { wide: 0.25, tall: 0.45, y: -4 },
        body: { x: 5, turn: -0.17, wide: -0.06 },
        frontNear: { y: -20, x: 10, turn: -0.75 },
        frontFar: { y: -12, x: 12, turn: -0.45 },
        pipe: { tall: -0.2, turn: -0.15 },
        elbow: { turn: 0.5 },
        lid: { y: -18, x: -4, turn: 0.5 },
        smoke: { y: -22, tall: 0.9, wide: 0.9 },
      },
      steps: 5,
      ease: easeOut,
      next: [
        {
          // All that is in it goes out through its pipe, until it is flat.
          after: FLATTENS,
          steps: 17,
          ease: easeOut,
          pose: {
            top: { y: 30, x: 5, turn: 0.05 },
            folds: { tall: -0.6 },
            ...brows(-7, 0.3),
            neck: { wide: -0.9 },
            body: { tall: -0.33, wide: 0.15, y: 5 },
            pipe: { tall: -0.35, turn: -0.35 },
            elbow: { turn: -0.25 },
            cap: { y: -10, turn: -0.3 },
            lid: { y: 6 },
            smoke: { wide: 0.5, tall: 1.9 },
            maw: { wide: -0.08, y: 3 },
            backFar: { x: -15, turn: 0.1 },
            backNear: { x: -19, turn: 0.1 },
            frontFar: { x: 13 },
            frontNear: { x: 15 },
          },
        },
        {
          // And up it goes, away from who it is after, to make room: fire shows in its seams.
          after: STRETCHES,
          steps: 17,
          ease: overshoot,
          pose: {
            ...lifted(56, { x: -4, turn: -0.05 }),
            ...brows(-5, 0.42),
            neck: { wide: -0.9 },
            body: { y: -20, turn: -0.15, wide: -0.04, tall: 0.05 },
            pipe: { tall: 0.1, turn: -0.12 },
            elbow: { turn: -0.25 },
            lid: { y: -7 },
            maw: { wide: 0.06, tall: 0.06, x: 3 },
            smoke: HIDDEN,
            backFar: { x: -7 },
            backNear: { x: -4 },
            frontFar: { y: -38, x: 4, turn: -1.2 },
            frontNear: { y: -24, x: 0, turn: -0.85 },
          },
        },
        {
          // The latch clicks: its eyes open wide, and there is light behind the door.
          after: UNLATCHES,
          steps: 8,
          ease: easeOut,
          pose: {
            ...lifted(68, { x: -6, turn: -0.09 }),
            ...brows(9, 0.3),
            neck: { wide: -0.9 },
            body: { y: -24, turn: -0.21, wide: -0.05, tall: 0.07 },
            pipe: { tall: 0.1, turn: -0.15 },
            elbow: { turn: -0.35 },
            cap: { y: -5 },
            lid: { y: -19, turn: 0.22 },
            maw: { wide: 0.1, tall: 0.1, x: 2 },
            door: { turn: -0.42 },
            smoke: HIDDEN,
            backFar: { x: -7 },
            backNear: { x: -4 },
            frontFar: { y: -48, x: 6, turn: -1.5 },
            frontNear: { y: -34, x: 2, turn: -1.15 },
          },
        },
      ],
    },
    // It comes down on all its feet, and its mouth goes on.
    strike: {
      pose: {
        ...lifted(10, { x: 13, turn: 0.13 }),
        browNear: { x: -15, y: 3, turn: 0.45 },
        browFar: { x: -15, y: 3, turn: -0.45 },
        neck: { wide: 0.05 },
        body: { x: 8, turn: 0.07, wide: 0.05, tall: -0.07 },
        maw: { x: 18, y: 2, wide: 0.15, tall: 0.15 },
        door: { turn: -2.7, wide: -0.32, tall: -0.38, x: 3 },
        eyes: { x: -15, y: -2 },
        pipe: { turn: -0.1, tall: 0.1 },
        elbow: { turn: -0.1 },
        smoke: HIDDEN,
        backFar: { x: -15, turn: 0.12 },
        backNear: { x: -17, turn: 0.12 },
        frontFar: { x: 15 },
        frontNear: { x: 17 },
      },
      steps: 5,
      ease: easeIn,
      next: [
        {
          after: 6,
          steps: 12,
          ease: overshoot,
          pose: {
            ...lifted(14, { x: 7, turn: 0.07 }),
            browNear: { x: -15, y: 2, turn: 0.4 },
            browFar: { x: -15, y: 2, turn: -0.4 },
            neck: {},
            body: { x: 5, turn: 0.035, wide: 0.04, tall: -0.02 },
            maw: { x: 20, wide: 0.13, tall: 0.13 },
            door: { turn: -2.62, wide: -0.32, tall: -0.38, x: 3 },
            eyes: { x: -15, y: -2 },
            pipe: { turn: 0.1, tall: 0.1 },
            elbow: { turn: 0.25 },
            cap: { y: 4 },
            smoke: HIDDEN,
            backFar: { x: -13, turn: 0.1 },
            backNear: { x: -15, turn: 0.1 },
            frontFar: { x: 13 },
            frontNear: { x: 15 },
          },
        },
      ],
    },
    // Out of breath: its mouth is too heavy for it, and its tongue is out.
    rest: {
      pose: {
        top: { y: 2, x: 9, turn: 0.1 },
        folds: { tall: -0.6 },
        ...brows(3, -0.25),
        neck: { wide: -0.25, turn: 0.2 },
        body: { tall: -0.15, wide: 0.08, turn: 0.03 },
        maw: { x: 15, y: 6, turn: 0.14 },
        door: { turn: -2.35, wide: -0.25, tall: -0.3, x: 4 },
        tongue: { tall: -0.05 },
        pipe: { turn: -0.15, tall: -0.1 },
        elbow: { turn: 0.75 },
        smoke: { wide: -0.1, tall: -0.1 },
        backFar: { x: -11 },
        backNear: { x: -12 },
        frontFar: { x: 11 },
        frontNear: { x: 12 },
      },
      steps: 15,
      ease: overshoot,
      next: [
        {
          after: HANGS,
          steps: 15,
          ease: creep,
          pose: {
            ...lifted(0),
            neck: { wide: -0.9 },
            smoke: PUFF,
          },
        },
      ],
    },
    // The door has gone in, and the smoke has to go somewhere.
    "rest slammed": {
      pose: {
        ...lifted(44, { x: -10, turn: -0.2 }),
        ...brows(12, -0.3),
        neck: { wide: -0.9 },
        body: { x: -7, turn: -0.13, wide: 0.1, tall: -0.03 },
        maw: { x: -7, wide: -0.12 },
        pipe: { turn: 0.3, tall: 0.15 },
        elbow: { turn: 0.4 },
        cap: { y: -24, turn: -0.5 },
        lid: { y: -30, turn: 0.6, x: 5 },
        smoke: { wide: 0.7, tall: 0.7 },
        frontFar: { y: -14, turn: -0.4 },
        frontNear: { y: -12, turn: -0.3 },
      },
      steps: 5,
      ease: overshoot,
      next: [
        {
          after: 13,
          steps: 16,
          ease: overshoot,
          pose: {
            top: { y: 3, x: 6, turn: 0.11 },
            folds: { tall: -0.5 },
            ...brows(7, -0.3),
            neck: { wide: -0.9 },
            body: { tall: -0.1, wide: 0.07, turn: 0.02 },
            maw: { wide: -0.06, y: 12 },
            pipe: { turn: -0.3 },
            elbow: { turn: 0.6 },
            lid: { turn: 0.25, x: 6 },
            backFar: { x: -10 },
            backNear: { x: -11 },
            frontFar: { x: 10 },
            frontNear: { x: 11 },
          },
        },
      ],
    },
    "rest choked": {
      pose: {
        ...lifted(38, { turn: 0.06 }),
        ...brows(13, -0.3),
        neck: { wide: -0.9 },
        body: { wide: 0.13, tall: 0.03 },
        maw: { wide: 0.05, tall: -0.14 },
        pipe: { tall: 0.3 },
        cap: { y: -18, turn: 0.3 },
        lid: { y: -18, turn: -0.3 },
        smoke: { wide: 0.7, tall: 0.7 },
      },
      steps: 6,
      ease: overshoot,
      next: [
        {
          after: 40,
          steps: 16,
          ease: easeOut,
          pose: {
            top: { y: 3, x: 6, turn: 0.1 },
            folds: { tall: -0.5 },
            ...brows(6, -0.25),
            maw: { y: 11 },
            neck: { wide: -0.9 },
            body: { tall: -0.1, wide: 0.07 },
            elbow: { turn: 0.5 },
          },
        },
      ],
    },
    asleep: {
      pose: {
        top: { y: 6, turn: -0.03 },
        folds: { tall: -0.6 },
        ...brows(4, -0.2),
        // Its jaw has dropped, and the door with it.
        maw: { y: 9, turn: 0.1 },
        neck: { wide: -0.9 },
        body: { tall: -0.08, wide: 0.04 },
        elbow: { turn: 0.4 },
        smoke: PUFF,
      },
      steps: 24,
    },
  },
  stirs: (moment) => stirsIn(moment.foe)(moment),
  winces,
  glow: { color: "#2c8a5a", floor: "#ffb04a" },
  splinters: [ENAMEL, ENAMEL_LIGHT, BRASS, IRON, EMBER],
}
