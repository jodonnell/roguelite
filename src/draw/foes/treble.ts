import { BUMP_EVERY } from "@/src/sim/foes/duet"
import { isHighNow, leanOf } from "@/src/sim/foes/treble"
import { line, type Painted, spot, type Stroke, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const TIN = "#a4c8e8"
const GOLD = "#ffc640"
const IRON = "#6a84c6"
const VIOLET = "#8460ee"
const LEAD = { outer: 5.5, inner: 2.6 }

const ofTin: Painted = {
  deep: "#3c2c8c",
  high: "#fff8dc",
  round: 24,
  grain: Math.PI / 2,
}
const ofGold: Painted = { deep: "#a8452e", high: "#fff6c0", round: 7 }
const ofSilk: Painted = { deep: "#28127a", high: "#f0b8ff", round: 9 }

const SCALE = 0.68
/** Half of her height, and of her width, in the rules. */
const HALF_HEIGHT = 115
const HALF_WIDTH = 35
/** Where she can bend a little. */
const WAIST = -148

/** A sheet of tin that was rolled up and soldered, and has been polished since. */
const tube = (
  from: number,
  to: number,
  strokes: readonly Stroke[] = [],
): Glass[number] => ({
  points: [-46, from, 46, from, 47, to, -47, to],
  isSharp: true,
  colors: [TIN],
  cut: (x) => (x < -20 ? 0 : 1),
  outer: 6,
  inner: 2.6,
  painted: {
    ...ofTin,
    hatch: 0.12,
    strokes: [
      wash([30, from + 8, 31, (from + to) / 2, 30, to - 8], 7, 0.7, "light"),
      wash([-34, from, -34, to], 14, 0.4),
      ...strokes,
    ],
  },
})

const band = (y: number, half = 48): Glass[number] => ({
  points: limb([-half, y, 0, y + 5, half, y], [6, 7, 6]),
  colors: [GOLD],
  light: 1.05,
  outer: 4,
  painted: {
    ...ofGold,
    round: 5,
    strokes: [
      line([-half, y + 1, 0, y + 6, half, y + 1], 2, { strength: 0.5 }),
    ],
  },
})

const lozenge = (x: number, y: number): Glass[number] => ({
  points: [x, y - 13, x + 9, y, x, y + 13, x - 9, y],
  isSharp: true,
  colors: [GOLD],
  light: 1.2,
  outer: 3,
  painted: { ...ofGold, round: 4 },
})

/** The foot of a pipe is a cone, and the wind goes in at its point. */
const skirt: Glass = [
  {
    points: [-46, -62, 46, -62, 44, -42, 12, 2, -12, 2, -44, -42],
    isSharp: true,
    colors: [TIN],
    ...LEAD,
    painted: {
      ...ofTin,
      strokes: [
        line([-20, -46, -10, -20, -4, 0], 2.6, { strength: 0.6 }),
        line([14, -46, 8, -22, 3, 0], 2.6, { strength: 0.5 }),
      ],
    },
  },
  tube(-126, -60, [
    // The chest above it throws its shadow down.
    wash([-46, -122, 0, -118, 46, -122], 12, 0.6),
  ]),
  lozenge(-24, -96),
  lozenge(0, -84),
  lozenge(24, -96),
  band(-61),
]

const chest: Glass = [
  {
    // It is dark inside of her, as seen over the rim.
    points: ellipse(0, -140, 47, 10),
    colors: ["#3a2a70"],
    light: 0.55,
    outer: 5,
  },
  tube(-138, 2, [
    // Rouge, as she is to be looked at.
    spot([-38, -72, -26, -78, -16, -70, -26, -62], "#ff8ab0", {
      strength: 0.5,
      soft: 5,
    }),
    spot([34, -72, 42, -76, 44, -68, 36, -62], "#ff8ab0", {
      strength: 0.5,
      soft: 5,
    }),
    line([-42, -112, -20, -122, 2, -114], 3, { strength: 0.8 }),
    line([16, -114, 30, -122, 44, -113], 3, { strength: 0.8 }),
  ]),
  band(0),
  band(-132, 47),
]

/** The upper lip of a pipe goes up to a point, and is her nose. */
const lip: Glass = [
  {
    points: [0, -62, 11, -38, 28, 0, 0, 5, -28, 0, -11, -38],
    isSharp: true,
    colors: [GOLD],
    light: 1.12,
    outer: 4.5,
    painted: {
      ...ofGold,
      round: 11,
      strokes: [
        line([0, -54, 2, -26, 0, 3], 2.6, { strength: 0.5 }),
        wash([-22, -3, 0, 1, 22, -3], 5, 0.45),
      ],
    },
  },
]

const mouth = (wide: number, tall: number, inside = NIGHT): Glass => [
  {
    points: [
      -wide,
      -2,
      0,
      -4,
      wide,
      -2,
      wide * 0.8,
      tall * 0.7,
      0,
      tall,
      -wide * 0.8,
      tall * 0.7,
    ],
    colors: [inside],
    light: inside === NIGHT ? 0.4 : 1.5,
    outer: 5,
  },
]

const EYES = {
  at: [
    [-13, 0],
    [29, 0],
  ],
  size: 15,
} as const

const glove: Glass = [
  {
    points: limb([0, -2, 2, 12, 0, 22], [7, 9, 8]),
    colors: [VIOLET],
    outer: 4.5,
    painted: {
      ...ofSilk,
      strokes: [
        line([-7, 6, 1, 9, 9, 5], 2.2, { strength: 0.6 }),
        line([-8, 13, 1, 16, 10, 12], 2.2, { strength: 0.6 }),
      ],
    },
  },
  {
    points: [-9, 19, 9, 19, 14, 29, 9, 41, 0, 45, -9, 40, -13, 29],
    colors: [VIOLET],
    light: 1.15,
    outer: 4.5,
    painted: {
      ...ofSilk,
      strokes: [
        line([-3, 43, -3, 34, -2, 28], 2.2, { strength: 0.7 }),
        line([5, 42, 4, 34, 4, 28], 2.2, { strength: 0.7 }),
      ],
    },
  },
]

const shoe: Glass = [
  {
    points: [-8, -28, 7, -28, 9, -9, 24, -3, 22, 3, -9, 3],
    colors: [VIOLET],
    outer: 4.5,
    painted: {
      ...ofSilk,
      strokes: [line([-8, -11, 0, -8, 9, -10], 2.4, { strength: 0.7 })],
    },
  },
]

const tiara: Glass = [
  {
    points: [-36, 6, -42, -16, -20, -4, 0, -20, 20, -4, 42, -16, 36, 6, 0, 12],
    isSharp: true,
    colors: [GOLD],
    light: 1.2,
    outer: 4.5,
    painted: ofGold,
  },
  disc(0, -7, 6, 7, "#aef8ea", { light: 1.4, outer: 2 }),
]

/** All that she kept of him. */
const weight: Glass = [
  {
    points: [-9, -18, -12, -28, 0, -34, 12, -28, 9, -18, 5, -24, -5, -24],
    colors: [GOLD],
    outer: 4,
    painted: { ...ofGold, round: 5 },
  },
  {
    points: [-34, 4, -22, -22, 22, -22, 34, 4],
    isSharp: true,
    colors: [IRON],
    ...LEAD,
    painted: { deep: "#2c2470", high: "#dff0ff", round: 9, hatch: 0.1 },
  },
]

const ENTRANCE = { waits: 96, sings: 112 }

/** She draws back from him, and brings all of her down on his head. */
const swats = (steps: number) => {
  const since = steps % BUMP_EVERY
  const before = BUMP_EVERY - 12
  return since < 6
    ? 0.3
    : since < before
      ? -0.12
      : -0.12 + (since - before) * 0.035
}

/** A tall tin organ pipe, with a tiara, and her nose in the air. */
export const treble: FoeGlass = {
  scale: SCALE,
  scatters: 2,
  trick: ["lip"],
  guards: ["body", "skirt"],
  parts: {
    backShoe: { at: [-17, 0], glass: shoe },
    frontShoe: { at: [12, 0], glass: shoe },
    body: { at: [0, WAIST] },
    backGlove: { on: "body", at: [-25, -30], glass: glove },
    skirt: { on: "body", at: [0, 126], glass: skirt },
    chest: { on: "body", glass: chest },
    tiara: { on: "chest", at: [0, -137], hops: 0.1, glass: tiara },
    weight: { on: "chest", at: [0, -141], hops: 0.15, glass: weight },
    mouth: {
      on: "chest",
      at: [8, -48],
      looks: {
        idle: mouth(25, 9),
        windup: mouth(20, 15),
        strike: mouth(29, 36, "#fff0a0"),
        "strike timber": mouth(24, 24),
        "strike dive": mouth(24, 24),
        rest: mouth(18, 13),
        "rest quarrel": mouth(28, 32),
        "idle encore": mouth(26, 34, "#fff0a0"),
        "idle grief": mouth(17, 21),
      },
    },
    eyes: {
      on: "chest",
      at: [0, -99],
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        "idle encore": eyes(EYES, "shut"),
        "idle grief": eyes({ ...EYES, isHarmless: true }, "wide"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "angry"),
        "strike chord": eyes(EYES, "shut"),
        "strike yodel": eyes(EYES, "shut"),
        "strike umbrella": eyes(EYES, "shut"),
        "strike tangle": eyes({ ...EYES, isHarmless: true }, "wide"),
        "rest knot": eyes(EYES, "dazed"),
        rest: eyes(EYES, "tired"),
        "rest timber": eyes(EYES, "dazed"),
        "rest dive": eyes(EYES, "dazed"),
        "rest quarrel": eyes({ ...EYES, isHarmless: true }, "angry"),
        "rest flat": eyes(EYES, "dazed"),
      },
    },
    lip: { on: "chest", at: [8, -46], glass: lip },
    frontGlove: { on: "body", at: [28, -30], glass: glove },
  },
  poses: {
    idle: { pose: { chest: { turn: -0.02 } }, steps: 18 },
    // She sways back, with her arms up, and is about to let go.
    "windup timber": {
      pose: {
        all: { turn: -0.045 },
        chest: { turn: -0.03 },
        backGlove: { turn: 2.9, x: -2 },
        frontGlove: { turn: -2.9, x: 2 },
        lip: { turn: -0.1 },
      },
      steps: 24,
      ease: overshoot,
    },
    "strike timber": {
      pose: { backGlove: { turn: 3, x: -2 }, frontGlove: { turn: -3, x: 2 } },
      steps: 6,
    },
    "rest timber": {
      pose: {
        backGlove: { turn: 2.8, x: -2 },
        frontGlove: { turn: -2.8, x: 2 },
      },
      steps: 10,
    },
    "rest flat": {
      pose: {
        backGlove: { turn: 2.8, x: -2 },
        frontGlove: { turn: -2.8, x: 2 },
      },
      steps: 10,
    },
    // One hand up: they are to come from there.
    "windup scale": {
      pose: {
        chest: { turn: -0.06 },
        backGlove: { turn: 0.3 },
        frontGlove: { turn: -3, x: -3 },
        lip: { y: -5 },
      },
      steps: 18,
      ease: overshoot,
    },
    "strike scale": {
      pose: {
        backGlove: { turn: 3, x: -2 },
        frontGlove: { turn: -3, x: 2 },
        lip: { y: -8 },
      },
      steps: 3,
    },
    // She holds the end of a rope as she would hold a train.
    "windup rope": {
      pose: {
        chest: { turn: -0.04 },
        backGlove: { turn: 0.5 },
        frontGlove: { turn: -1.4 },
        lip: { y: -4 },
      },
      steps: 16,
      ease: overshoot,
    },
    "strike rope": {
      pose: { backGlove: { turn: 0.5 }, frontGlove: { turn: -1.4 } },
      steps: 4,
    },
    "strike tangle": {
      pose: {
        all: { turn: 0.12 },
        backGlove: { turn: 2.6 },
        frontGlove: { turn: -2.6 },
      },
      steps: 4,
    },
    // Both hands up: this time it comes from everywhere.
    "windup umbrella": {
      pose: {
        chest: { turn: -0.07, tall: 0.02 },
        backGlove: { turn: 2.9, x: -2 },
        frontGlove: { turn: -2.9, x: 2 },
        lip: { y: -5 },
      },
      steps: 26,
      ease: overshoot,
    },
    "strike umbrella": {
      pose: {
        backGlove: { turn: 2.4, x: -2 },
        frontGlove: { turn: -2.4, x: 2 },
        lip: { y: -8 },
      },
      steps: 4,
    },
    "windup chord": {
      pose: {
        chest: { turn: -0.05 },
        backGlove: { turn: 0.4 },
        frontGlove: { turn: -0.4 },
        lip: { y: -4 },
      },
      steps: 26,
    },
    "strike chord": {
      pose: {
        backGlove: { turn: 0.8 },
        frontGlove: { turn: -0.8 },
        lip: { y: -8 },
      },
      steps: 4,
    },
    "windup skylark": {
      pose: { backGlove: { turn: 0.5 }, frontGlove: { turn: -0.5 } },
      steps: 14,
    },
    "strike skylark": {
      pose: {
        backGlove: { turn: 0.1 },
        frontGlove: { turn: -0.1 },
        backShoe: { turn: 0.5 },
        frontShoe: { turn: 0.5 },
      },
      steps: 2,
    },
    "windup dive": {
      pose: {
        backGlove: { turn: 2.6, x: -2 },
        frontGlove: { turn: -2.6, x: 2 },
      },
      steps: 6,
    },
    "strike dive": {
      pose: { backGlove: { turn: 3, x: -2 }, frontGlove: { turn: -3, x: 2 } },
      steps: 3,
    },
    "windup yodel": {
      pose: {
        chest: { turn: -0.06, tall: 0.02 },
        backGlove: { turn: 0.9, x: 2 },
        frontGlove: { turn: -0.6 },
        lip: { y: -4 },
      },
      steps: 28,
    },
    "strike yodel": {
      pose: {
        backGlove: { turn: 0.6 },
        frontGlove: { turn: -0.6 },
        lip: { y: -8 },
      },
      steps: 4,
    },
    rest: {
      pose: {
        chest: { turn: 0.09 },
        backGlove: { turn: -0.1 },
        frontGlove: { turn: 0.1 },
        lip: { y: 3 },
      },
      steps: 16,
    },
    // She bends down to him, to be sure that he hears it.
    "rest quarrel": {
      pose: {
        chest: { turn: 0.1 },
        backGlove: { turn: 0.5 },
        frontGlove: { turn: -0.9 },
        lip: { y: -4 },
      },
      steps: 8,
      ease: overshoot,
    },
    "idle encore": {
      pose: {
        backGlove: { turn: 0.8 },
        frontGlove: { turn: -0.8 },
        lip: { y: -7 },
      },
      steps: 10,
    },
    "idle grief": {
      pose: {
        chest: { turn: 0.1 },
        backGlove: { turn: -2.7 },
        frontGlove: { turn: 2.8 },
        lip: { y: -5 },
      },
      steps: 12,
    },
  },
  stirs({ foe, time, walked }) {
    const { mood, attack, moodSteps, isAlone } = foe
    const look = `${mood} ${attack}`
    const lean = leanOf(foe)
    const pace = walked / 11
    const isWalking = mood === "idle" && attack !== "entrance"
    const isSinging =
      look === "strike chord" ||
      look === "strike yodel" ||
      look === "strike umbrella" ||
      attack === "encore" ||
      (attack === "entrance" && moodSteps > ENTRANCE.sings)
    const isStuck = attack === "dive" && mood === "windup"
    const isShouting = attack === "quarrel"
    const shout = Math.sin(time * 0.62 + 2)
    const tremble = isSinging ? Math.sin(time * 1.5) : 0
    const isHigh = look === "strike yodel" && isHighNow(foe)
    /** She hums on after she has come down on her point, as a fork does. */
    const hum =
      look === "rest dive"
        ? Math.sin(moodSteps * 1.1) * 0.06 * Math.exp(-moodSteps / 24)
        : 0
    const sway =
      look === "windup timber" ? Math.sin(moodSteps * 0.28) * 0.018 : 0
    const kick = isStuck ? Math.sin(moodSteps * 0.7) : 0
    /** Before he is awake she taps her foot, and then she shows off. */
    const isWaiting = attack === "entrance" && moodSteps < ENTRANCE.waits
    const tap = isWaiting ? Math.max(0, Math.sin(time * 0.35)) : 0
    const hop = isWalking ? -Math.abs(Math.sin(pace)) * 9 : 0
    const pitch =
      look === "strike yodel" ? (isHigh ? 0.03 : -0.06) : tremble * 0.006
    const flying = look === "strike dive" || look === "strike skylark"
    const crouch =
      attack === "skylark" && mood === "windup" && moodSteps > 16 ? -0.05 : 0
    const bend = mood === "rest" ? Math.sin(time * 0.09) * 0.02 : 0
    return {
      all: {
        turn: lean + sway + hum + (isShouting ? swats(moodSteps) : 0),
        x: (-HALF_HEIGHT * Math.sin(lean)) / SCALE,
        y: (-HALF_WIDTH * Math.sin(lean)) / SCALE,
        tall: flying ? 0.05 : look === "strike timber" ? -0.03 : crouch,
        wide: flying ? -0.08 : 0,
      },
      body: { y: hop },
      chest: {
        turn: tremble * 0.012 + bend + (isShouting ? shout * 0.03 : 0),
        tall: pitch,
      },
      mouth: {
        tall: isShouting ? shout * 0.35 : isHigh ? 0.35 : 0,
        wide: isHigh ? -0.35 : 0,
      },
      tiara: { wide: isAlone ? -1 : 0, tall: isAlone ? -1 : 0 },
      weight: { wide: isAlone ? 0 : -1, tall: isAlone ? 0 : -1, turn: 0.12 },
      backShoe: {
        y: isWalking ? hop + Math.min(0, Math.sin(pace)) * 6 : 0,
        turn: kick * 0.7,
      },
      frontShoe: {
        y: isWalking ? hop + Math.min(0, -Math.sin(pace)) * 6 : 0,
        turn: -kick * 0.7 - tap * 0.4,
      },
      frontGlove: {
        turn: isShouting
          ? shout * 0.6
          : look === "strike rope"
            ? Math.sin(time * 0.108) * 0.4
            : kick * 0.2,
      },
      backGlove: { turn: isShouting ? -shout * 0.2 : kick * 0.2 },
    }
  },
  splinters: [TIN, GOLD, "#d8ecf6", VIOLET, TIN, "#ffe08a"],
}
