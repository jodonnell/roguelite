import { alongLines, between, line, round, spot, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, NIGHT, NO_LEAD } from "./pieces"

const ENAMEL = "#2aa878"
const ENAMEL_LIGHT = "#a8f5b4"
const ENAMEL_DEEP = "#1a4a7a"
const BRASS = "#e0a03a"
const BRASS_LIGHT = "#fff0a0"
const BRASS_DEEP = "#7a2e44"
const IRON = "#54609c"
const IRON_LIGHT = "#cfe0ff"
const IRON_DEEP = "#1c1648"
const EMBER = "#ff9a2e"

const brass = { deep: BRASS_DEEP, high: BRASS_LIGHT } as const
const iron = { deep: IRON_DEEP, high: IRON_LIGHT } as const

/** A paw of brass, as those of old stoves and bathtubs are. */
const paw: Glass = [
  {
    points: [-10, -22, 9, -24, 12, -10, 22, -5, 23, 1, -8, 1, -12, -8],
    colors: [BRASS],
    outer: 5,
    painted: {
      ...brass,
      strokes: [
        line([10, -5, 11, 0], 2.4),
        line([16, -4, 17, 0], 2.4),
        wash([-8, -20, 8, -21], 7, 0.5),
      ],
    },
  },
]

const eyesIn = (look: Look, isRaging = false): Glass =>
  lamps(
    {
      at: [
        [-15, 0],
        [14, -1],
      ],
      size: 11,
      color: "#ffc23a",
      high: "#fff8c0",
    },
    look,
    isRaging,
  )

/** Its throat: a round hole with a rim, and what glows in there. */
const throat = (a: number, b: number, heat: 0 | 1 | 2): Glass => [
  {
    points: round(0, 0, 33, 36),
    colors: [BRASS],
    outer: 5.5,
    painted: {
      ...brass,
      round: 8,
      strokes: Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4 + 0.4).map(
        (turn) =>
          spot(round(Math.cos(turn) * 28, Math.sin(turn) * 31, 2.4), "ink"),
      ),
    },
  },
  disc(0, 0, a, b, heat > 0 ? "#d8481a" : "#4a1c3c", {
    light: [0.7, 1.35, 1.6][heat],
    outer: 3.6,
    painted: {
      deep: heat > 0 ? "#9a1420" : "#1c0a2c",
      high: heat > 0 ? "#ffb04a" : "#a04a3c",
      strokes:
        heat > 0
          ? [
              wash([-a * 0.3, b * 0.5, a * 0.4, b * 0.5], b * 0.8, 0.9, EMBER),
              wash([0, b * 0.62, a * 0.2, b * 0.62], b * 0.4, 0.9, "#fff0a0"),
              spot(round(0, -b * 0.3, a * 0.5, b * 0.36), NIGHT, {
                strength: 0.75,
                soft: 7,
              }),
            ]
          : [],
    },
  }),
]

/** A door with a grin cut into it, that the fire shines through. */
const door: Glass = [
  {
    points: round(0, 28, 27, 30),
    colors: [IRON],
    outer: 5,
    painted: {
      ...iron,
      round: 14,
      hatch: 0.1,
      strokes: [
        line([-17, 31, -7, 40, 7, 40, 18, 29], 9, {
          paint: "#ffb03a",
          width: [5, 9, 9, 5],
          strength: 1,
        }),
        ...[-10, 0, 10].map((x) => line([x, 31, x, 45], 2.6, { width: [2.6] })),
        line([-14, 13, 0, 7, 14, 13], 2.4, { strength: 0.6 }),
      ],
    },
  },
  disc(0, 0, 8, 6, BRASS, { outer: 3.4, painted: brass }),
]

const pipeStrokes = (x: number, wide: number, from: number, to: number) => [
  wash([x - wide * 0.6, from, x - wide * 0.6, to], wide * 0.7, 0.45),
  line([x + wide * 0.45, from - 4, x + wide * 0.45, to + 4], 3, {
    paint: "light",
    strength: 0.6,
  }),
]

/** How far each part is off its pose. */
type Stir = Record<
  string,
  Partial<Record<"x" | "y" | "turn" | "wide" | "tall", number>>
>

/** An old stove that swallows whatever is loose in its kitchen. */
export const inglecrook: FoeGlass = {
  // So heavy that a blow hardly shakes it.
  gives: 0.35,
  scale: 1.36,
  parts: {
    farPaw: { at: [-34, 0], glass: paw },
    nearPaw: { at: [26, 0], glass: paw },
    // The pipe goes up, thinks better of it, and goes up somewhere else.
    pipe: {
      at: [-26, -92],
      late: 0.14,
      isBehind: true,
      glass: [
        {
          points: [-13, 10, -13, -20, 13, -20, 13, 10],
          colors: [IRON],
          isSharp: true,
          painted: { ...iron, round: 11, strokes: pipeStrokes(0, 13, 8, -18) },
        },
        {
          points: [-15, -14, -15, -23, 15, -23, 15, -14],
          colors: [BRASS],
          outer: 4,
          painted: brass,
        },
      ],
    },
    elbow: {
      on: "pipe",
      at: [0, -20],
      late: 0.3,
      isBehind: true,
      glass: [
        {
          points: [
            -12, 2, -13, -9, 2, -17, 9, -20, 9, -30, 34, -30, 34, -12, 13, -2,
            12, 3,
          ],
          colors: [IRON],
          painted: {
            ...iron,
            round: 11,
            strokes: [
              line([-10, -8, 6, -16, 16, -20], 2.4, { strength: 0.6 }),
              wash([13, -27, 13, -18, 0, -8], 9, 0.4),
              line([29, -27, 29, -15, 12, -6], 3, {
                paint: "light",
                strength: 0.55,
              }),
            ],
          },
        },
      ],
    },
    cap: {
      on: "elbow",
      at: [22, -30],
      late: 0.42,
      glass: [
        {
          points: [-23, 1, -14, -10, 0, -20, 14, -10, 23, 1, 0, 5],
          colors: [BRASS],
          cut: alongLines([-2, 10, 1, -24]),
          painted: { ...brass, round: 12 },
        },
      ],
    },
    body: {
      glass: [
        {
          points: [
            -44, -14, -58, -40, -60, -66, -50, -92, -38, -104, 38, -104, 50,
            -92, 60, -66, 57, -40, 44, -14, 0, -9,
          ],
          colors: [ENAMEL],
          light: 1.24,
          cut: alongLines([-66, -84, 0, -78, 66, -84]),
          painted: {
            deep: ENAMEL_DEEP,
            high: ENAMEL_LIGHT,
            round: 40,
            hatch: 0.14,
            strokes: [
              ...between(
                [-46, -70, -51, -44, -38, -18],
                [-20, -74, -24, -44, -18, -14],
                3,
                (points) => line(points, 2.4, { strength: 0.45 }),
              ),
              wash([-10, -58, -18, -40, -8, -20], 16, 0.4),
              // What it was before all this: a stove with a flower on it.
              ...Array.from({ length: 5 }, (_, i) => (i * Math.PI * 2) / 5).map(
                (turn) =>
                  spot(
                    round(
                      -38 + Math.cos(turn) * 5,
                      -52 + Math.sin(turn) * 5,
                      3.4,
                    ),
                    "#ffe9b0",
                    { strength: 0.8 },
                  ),
              ),
            ],
          },
        },
        {
          points: [-52, -100, -50, -110, 50, -110, 52, -100],
          colors: [BRASS],
          outer: 5,
          painted: { ...brass, round: 6 },
        },
        {
          points: [-46, -12, -48, -20, 48, -20, 46, -12],
          colors: [BRASS],
          outer: 4.5,
          painted: { ...brass, round: 6 },
        },
      ],
    },
    eyes: {
      on: "body",
      at: [12, -89],
      blinks: true,
      looks: {
        idle: eyesIn("sly"),
        windup: eyesIn("angry", true),
        strike: eyesIn("wide", true),
        rest: eyesIn("tired"),
        "rest slammed": eyesIn("dazed"),
        "rest choked": eyesIn("wide"),
      },
    },
    maw: {
      on: "body",
      at: [31, -44],
      looks: {
        idle: throat(24, 27, 0),
        windup: throat(24, 27, 1),
        strike: throat(27, 30, 2),
        rest: throat(24, 27, 0),
      },
    },
    door: {
      on: "maw",
      at: [0, -28],
      late: 0.08,
      points: Math.PI / 2,
      glass: door,
    },
    // Out of the cap comes what it can't keep in.
    smoke: {
      on: "cap",
      at: [0, -14],
      late: 0.6,
      light: "#cfe0ff",
      shine: 0.2,
      isLost: true,
      glass: [
        disc(0, -8, 9, 9, "#c8d8f4", { light: 1.1, outer: NO_LEAD }),
        disc(5, -20, 6, 6, "#e4ecff", { light: 1.1, outer: NO_LEAD }),
      ],
    },
  },
  poses: {
    idle: { pose: { smoke: { wide: -0.3, tall: -0.3 } } },
    // It leans back, lifts its door, and holds its breath.
    windup: {
      pose: {
        body: { x: -3, turn: -0.07, wide: 0.03, tall: 0.03 },
        pipe: { turn: -0.14 },
        farPaw: { x: -5 },
        nearPaw: { x: 4, turn: -0.15, y: -2 },
        cap: { y: -2 },
        door: { turn: -1.25, x: 4, tall: -0.2 },
        smoke: { wide: -1, tall: -1 },
      },
      steps: 44,
      ease: creep,
    },
    strike: {
      pose: {
        body: { x: 9, turn: 0.07, wide: 0.03, tall: -0.03 },
        maw: { x: 12, y: 1, wide: 0.08, tall: 0.08 },
        eyes: { x: -13, y: 1 },
        pipe: { turn: 0.2, tall: -0.1 },
        cap: { y: 4 },
        door: { turn: -2.6, x: 8, wide: -0.3, tall: -0.3 },
        smoke: { wide: -1, tall: -1 },
      },
      steps: 9,
      ease: overshoot,
    },
    rest: {
      pose: {
        body: { tall: -0.06, wide: 0.03, y: 2 },
        smoke: { wide: 0.3, tall: 0.3 },
      },
      steps: 14,
      ease: easeOut,
    },
    // The door has gone in, and the smoke has to go somewhere.
    "rest slammed": {
      pose: {
        body: { x: -6, turn: -0.13, tall: -0.05, wide: 0.06 },
        maw: { x: -7, wide: -0.12 },
        pipe: { turn: 0.32 },
        elbow: { turn: 0.3 },
        cap: { y: -13, turn: -0.4 },
        smoke: { wide: 0.7, tall: 0.7 },
      },
      steps: 6,
      ease: overshoot,
    },
    "rest choked": {
      pose: {
        body: { wide: 0.12, tall: 0.02 },
        maw: { wide: 0.05, tall: -0.2 },
        door: { turn: -0.42 },
        cap: { y: -11, turn: 0.3 },
        smoke: { wide: 0.7, tall: 0.7 },
      },
      steps: 6,
      ease: overshoot,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time, walked }): Stir {
    const breath = Math.sin(time * 0.05)
    const simmer = Math.sin(time * 0.9)
    const step = Math.sin(walked / 15)
    /** What it ate last is still not quite gone. */
    const chews = Math.sin(time * 0.24) * Math.max(0, Math.sin(time * 0.04))
    if (mood === "windup") {
      const rattle = Math.min(1, moodSteps / 40)
      return {
        body: { turn: simmer * 0.012 * rattle },
        cap: { y: -Math.abs(simmer) * 4 * rattle },
      }
    }
    if (mood === "strike") {
      const gulp = Math.sin(moodSteps * 0.5)
      return {
        body: { wide: gulp * 0.02, tall: -gulp * 0.02 },
        maw: { wide: gulp * 0.05, tall: gulp * 0.05 },
        door: { turn: simmer * 0.08 },
        pipe: { tall: -gulp * 0.03 },
      }
    }
    if (mood === "rest" && attack !== "") {
      // It coughs, and its lid jumps each time.
      const cough = Math.max(0, Math.sin(moodSteps * 0.3)) ** 3
      return {
        body: { tall: -cough * 0.07, turn: cough * 0.05 },
        cap: { y: -cough * 9 },
        smoke: { y: -cough * 10, wide: cough * 0.5, tall: cough * 0.5 },
      }
    }
    return {
      body: {
        turn: step * 0.06,
        y: -Math.abs(step) * 3,
        tall: breath * 0.03,
        wide: -breath * 0.02,
      },
      maw: { wide: chews * 0.04, tall: -chews * 0.05 },
      door: { turn: -Math.max(0, chews) * 0.08 },
      pipe: { turn: breath * 0.07, tall: breath * 0.05 },
      elbow: { turn: Math.sin(time * 0.05 - 0.9) * 0.1 },
      nearPaw: { y: -Math.max(0, step) * 7, turn: step * 0.2 },
      farPaw: { y: -Math.max(0, -step) * 7, turn: -step * 0.2 },
      cap: { y: -Math.max(0, Math.sin(time * 0.21)) * 2 },
      smoke: { y: breath * 3, wide: breath * 0.15, tall: breath * 0.15 },
    }
  },
  glow: { color: "#2c8a5a", floor: "#ffb04a" },
  splinters: [ENAMEL, ENAMEL_LIGHT, BRASS, IRON, EMBER],
}
