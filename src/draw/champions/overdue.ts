import { HAIL, TRICK } from "@/src/sim/champions/champion"
import { HUSH } from "@/src/sim/champions/overdue"
import { overdue as plain } from "../foes/overdue"
import { easeOut, overshoot } from "../pose"
import { dress, gem, GOLD, PEARL } from "./dress"

const SEA = "#2cb090"
const FACE = "#c4ecdc"
const HAIR = "#c06030"

const bright = { deep: "#a0502c", high: "#fff8b8" }

const TINES = 3

/** What a pose of hers has no use for. */
const GONE = { wide: -1, tall: -1 }
const PUT_AWAY = { smear: GONE, sack: { wide: -0.3, tall: -0.3 } }
const brows = (up: number, anger: number) => ({
  browNear: { y: -up, turn: anger },
  browFar: { y: -up, turn: -anger },
})
/** Her train, each flounce turned by so much against the one before. */
const train = (...turns: readonly [number, number, number, number]) =>
  Object.fromEntries(turns.map((turn, i) => [`train${i + 1}`, { turn }]))

/** She has the keys to all the shelves, and a comb as high as a door. */
export const overdue = dress("overdue", {
  crown: "comb",
  colors: {
    "#4c2eae": SEA,
    "#5f4cc8": "#48bea4",
    "#7a74de": "#70d0c4",
    "#1c0f62": "#1c4a90",
    "#c09aff": "#d0ffd0",
    "#8c2c8c": HAIR,
    "#3c1268": "#5a1a50",
    "#ff9ad0": "#ffc870",
    "#c4b2f4": FACE,
    "#5a3ab4": "#4a8ab8",
    "#fff4e8": "#fffff0",
  },
  parts: {
    comb: {
      on: "head",
      at: [4, -55],
      isBehind: true,
      late: 0.12,
      glass: Array.from({ length: TINES }, (_, i) => {
        const way = -Math.PI / 2 + (i - (TINES - 1) / 2) * 0.66
        const at = (far: number, aside: number) => [
          Math.cos(way) * far - Math.sin(way) * aside,
          Math.sin(way) * far + Math.cos(way) * aside,
        ]
        return [
          {
            points: [
              ...at(0, 5),
              ...at(27, 12),
              ...at(42, 0),
              ...at(27, -12),
              ...at(0, -5),
            ],
            colors: [i % 2 ? "#ffd050" : GOLD],
            light: 1.45,
            outer: 4,
            painted: bright,
          },
          gem(
            ...(at(29, 0) as [number, number]),
            4.5,
            i % 2 ? PEARL : "#c86aff",
          ),
        ]
      }).flat(),
    },
    keys: {
      on: "gown",
      at: [-22, 0],
      late: 0.6,
      hangs: true,
      glass: [-7, 6].map((x, i) => ({
        points: [
          x - 6,
          2,
          x - 2.5,
          8,
          x - 2.5,
          30 - i * 6,
          x + 9,
          30 - i * 6,
          x + 9,
          23 - i * 6,
          x + 2.5,
          23 - i * 6,
          x + 2.5,
          8,
          x + 6,
          2,
          x,
          -6,
        ],
        colors: [i ? "#ffd050" : GOLD],
        isSharp: true,
        light: 1.4,
        outer: 3,
        painted: bright,
      })),
    },
  },
  poses: {
    // She has it here in writing, and it is long.
    "idle hail": {
      pose: {
        ...PUT_AWAY,
        all: { x: 4, wide: 0.06, tall: 0.06 },
        gown: { turn: -1.15 },
        head: { turn: 1.2, y: -3 },
        arm: { turn: 0.1, wide: -0.1 },
        hand: { turn: 0.35 },
        farArm: { turn: 0.72, wide: 0.1 },
        farHand: { turn: 0.2 },
        bill: { wide: 0.45, tall: 0.5 },
        glasses: { y: 7 },
        ...brows(5, -0.15),
        mouth: { tall: -0.35, wide: -0.2 },
        ...train(0.1, 0.5, 0.45, 0.3),
      },
      steps: 15,
      ease: overshoot,
    },
    // A finger goes to her lips, as she rises like a snake out of a basket.
    "windup trick": {
      pose: {
        ...PUT_AWAY,
        all: { wide: 0.08, tall: 0.08 },
        gown: { turn: -1.42 },
        head: { turn: 1.5, y: -2 },
        arm: { turn: 0.86, wide: -0.16 },
        hand: { turn: -0.98, wide: 0.45, tall: 0.45 },
        farArm: { turn: 2.5, wide: -0.2 },
        bill: GONE,
        glasses: { y: 5 },
        ...brows(-4, 0.35),
        mouth: { tall: 0, wide: -0.55 },
        ...train(0.05, 0.5, 0.7, 0.4),
      },
      steps: 15,
      ease: overshoot,
      next: [
        {
          // While nobody sees it, she makes herself small on the other side.
          after: HUSH.gone,
          steps: 1,
          pose: {
            ...PUT_AWAY,
            all: { tall: -0.2, wide: -0.1 },
            gown: { turn: -0.7 },
            head: { turn: 1.1, x: -14 },
            arm: { turn: 1.6, wide: -0.3 },
            farArm: { turn: 1.2, wide: -0.3 },
            bill: GONE,
            ...brows(-5, 0.45),
            mouth: { tall: -0.7, wide: 0.1 },
            ...train(0.5, 0.8, 0.9, 0.9),
          },
        },
        {
          // And there she stands, taller than any door, with her sleeves spread.
          after: HUSH.gone + 3,
          steps: 26,
          ease: overshoot,
          pose: {
            ...PUT_AWAY,
            all: { x: -8, wide: 0.16, tall: 0.16 },
            gown: { turn: -1.55 },
            head: { turn: 1.75, y: 2 },
            arm: { turn: 1.22, wide: 0.3, tall: 0.2, y: 6 },
            hand: { turn: -0.35, wide: 0.5, tall: 0.5 },
            farArm: { turn: -0.95, wide: 0.22, tall: 0.2 },
            farHand: { turn: -0.5, wide: 0.5, tall: 0.5 },
            bill: GONE,
            glasses: { y: 4 },
            ...brows(-5, 0.5),
            mouth: { tall: -0.45, wide: 0.15 },
            ...train(0.05, 0.3, 0.75, 0.75),
            comb: { wide: 0.1, tall: 0.15 },
          },
        },
        {
          // The last sign: over she bends, backwards, and all that she has flies up.
          after: HUSH.tells,
          steps: 7,
          ease: overshoot,
          pose: {
            ...PUT_AWAY,
            all: { x: -30, wide: 0.18, tall: 0.1 },
            gown: { turn: -1.95 },
            head: { turn: 1.72, x: -2, y: -8 },
            arm: { turn: 1.24, wide: 0.4, tall: 0.25, y: 8 },
            hand: { turn: -0.5, wide: 0.6, tall: 0.6 },
            farArm: { turn: -0.72, wide: 0.4, tall: 0.25 },
            farHand: { turn: 0.5, wide: 0.6, tall: 0.6 },
            bill: GONE,
            glasses: { y: -7, turn: -0.12 },
            ...brows(5, 0.6),
            mouth: { tall: 0.75, wide: 0.35, y: -4 },
            ...train(0.5, 0.45, 0.75, 0.7),
            comb: { wide: 0.4, tall: 0.4, y: -4 },
            keys: { turn: -1.2 },
          },
        },
      ],
    },
    // She is longer than she is drawn, and so she reaches further.
    strike: {
      pose: {
        all: { x: 18, y: 18 },
        comb: { turn: -0.5, tall: 0.1 },
        keys: { turn: 1.3 },
      },
    },
    // All of it slips: that was her breath, and her hairdo.
    "rest dazed": {
      pose: {
        comb: { turn: 0.75, x: 12, y: 7 },
        keys: { y: 6 },
        smear: GONE,
      },
      steps: 9,
      ease: easeOut,
    },
  },
  stirs(scene) {
    const { foe, time } = scene
    const posed = plain.stirs?.(scene) ?? {}
    const { mood, moodSteps, attack } = foe
    if (attack === HAIL) {
      // Her finger goes down the lines, and she looks up over each.
      const nod = Math.sin(time * 0.32)
      return {
        ...posed,
        head: { ...posed.head, turn: nod * 0.05 },
        hand: { turn: nod * 0.14 },
        mouth: { tall: nod * 0.2 },
        bill: { turn: nod * 0.03 },
      }
    }
    if (mood !== "windup" || attack !== TRICK) return posed
    // The keys chime as she trembles, more and more.
    const held = Math.max(0, Math.min(1, (moodSteps - HUSH.there) / 30))
    const shiver = Math.sin(moodSteps * 1.5) * held
    const sways = Math.sin(moodSteps * 0.16)
    return {
      ...posed,
      gown: { turn: sways * 0.05 + shiver * 0.01 },
      head: { turn: -sways * 0.05 },
      arm: { turn: shiver * 0.03 - sways * 0.05 },
      farArm: { turn: -shiver * 0.03 + sways * 0.05 },
      keys: { turn: shiver * 0.25 },
      comb: { turn: shiver * 0.02 },
    }
  },
  fits: 0.84,
  glow: { color: "#2a8a80", floor: "#8af0c0" },
  splinters: [SEA, FACE, HAIR, GOLD, "#fff0c4"],
})
