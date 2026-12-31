import { isHighNow, leanOf } from "@/src/sim/foes/treble"
import type { Glass } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const TIN = ["#b9d8ec", "#98bfe0", "#d8ecf6", "#a8b8ea"]
const GOLD = ["#ffcf4a", "#ffe08a", "#ffb93a"]
const IRON = ["#5f78b8", "#7a94d0", "#4c62a0"]
const VIOLET = ["#7a5ae8", "#9474f4"]
const LEAD = { outer: 6.5 }

const SCALE = 0.68
/** Half of her height, and of her width, in the rules. */
const HALF_HEIGHT = 115
const HALF_WIDTH = 35
/** Where she can bend a little. */
const WAIST = -148

const stave = (x: number) => Math.floor((x + 48) / 32)

const tube = (from: number, to: number): Glass[number] => ({
  points: [-46, from, 46, from, 47, to, -47, to],
  isSharp: true,
  colors: TIN,
  cut: (x, y) => stave(x) + 5 * Math.floor((y - from) / 58),
  outer: 7.5,
})

const band = (y: number, half = 48): Glass[number] => ({
  points: limb([-half, y, 0, y + 5, half, y], [6, 7, 6]),
  colors: GOLD,
  cut: (x) => Math.floor((x + 50) / 34),
  light: 1.05,
  outer: 4,
})

const lozenge = (x: number, y: number): Glass[number] => ({
  points: [x, y - 13, x + 9, y, x, y + 13, x - 9, y],
  isSharp: true,
  colors: [GOLD[0]],
  light: 1.2,
  outer: 3,
})

/** The foot of a pipe is a cone, and the wind goes in at its point. */
const skirt: Glass = [
  {
    points: [-46, -62, 46, -62, 44, -42, 12, 2, -12, 2, -44, -42],
    isSharp: true,
    colors: [TIN[1], TIN[3], TIN[0]],
    cut: (x) => Math.floor((x + 46) / 31),
    ...LEAD,
  },
  tube(-126, -60),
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
  tube(-138, 2),
  band(0),
  band(-132, 47),
]

/** The upper lip of a pipe goes up to a point, and is her nose. */
const lip: Glass = [
  {
    points: [0, -62, 11, -38, 28, 0, 0, 5, -28, 0, -11, -38],
    isSharp: true,
    colors: GOLD,
    cut: (x, y) => (y < -30 ? 0 : x < 0 ? 1 : 2),
    light: 1.12,
    outer: 5,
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
    colors: VIOLET,
    cut: (_, y) => (y < 11 ? 0 : 1),
    outer: 5,
  },
  {
    points: [-9, 19, 9, 19, 14, 29, 9, 41, 0, 45, -9, 40, -13, 29],
    colors: [VIOLET[1]],
    outer: 5,
  },
]

const shoe: Glass = [
  {
    points: [-8, -28, 7, -28, 9, -9, 24, -3, 22, 3, -9, 3],
    colors: VIOLET,
    cut: (_, y) => (y < -10 ? 0 : 1),
    outer: 5,
  },
]

const tiara: Glass = [
  {
    points: [-36, 6, -42, -16, -20, -4, 0, -20, 20, -4, 42, -16, 36, 6, 0, 12],
    isSharp: true,
    colors: GOLD,
    cut: (x) => Math.floor((x + 42) / 28),
    light: 1.2,
    outer: 5,
  },
  disc(0, -7, 6, 7, "#aef8ea", { light: 1.4, outer: 2 }),
]

/** All that she kept of him. */
const weight: Glass = [
  {
    points: [-9, -18, -12, -28, 0, -34, 12, -28, 9, -18, 5, -24, -5, -24],
    colors: [GOLD[0]],
    outer: 4,
  },
  {
    points: [-34, 4, -22, -22, 22, -22, 34, 4],
    isSharp: true,
    colors: IRON,
    cut: (x) => Math.floor((x + 34) / 24),
    ...LEAD,
  },
]

const ENTRANCE = { waits: 96, sings: 112 }

/** A tall tin organ pipe, with a tiara, and her nose in the air. */
export const treble: FoeGlass = {
  scale: SCALE,
  scatters: 2,
  trick: ["lip"],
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
        "idle grief": eyes({ ...EYES, rage: NIGHT }, "wide"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "angry"),
        "strike chord": eyes(EYES, "shut"),
        "strike yodel": eyes(EYES, "shut"),
        rest: eyes(EYES, "tired"),
        "rest timber": eyes(EYES, "dazed"),
        "rest dive": eyes(EYES, "dazed"),
        "rest flat": eyes(EYES, "dazed"),
        "rest quarrel": eyes({ ...EYES, rage: NIGHT }, "angry"),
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
        turn: lean + sway + hum,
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
      frontGlove: { turn: isShouting ? shout * 0.6 : kick * 0.2 },
      backGlove: { turn: isShouting ? -shout * 0.2 : kick * 0.2 },
    }
  },
  splinters: [TIN[0], GOLD[0], TIN[1], VIOLET[1], TIN[2], GOLD[1]],
}
