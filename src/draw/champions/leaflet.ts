import { clamp } from "@/src/sim/between"
import { COPIES, LIMP_FOR } from "@/src/sim/champions/leaflet"
import type { Foe } from "@/src/sim/foes/foe"
import type { FoeGlass } from "../foes/figure"
import { foeGlasses } from "../foes/index"
import { NO_LEAD } from "../foes/pieces"
import { line } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { easeIn, easeOut, overshoot, swingOver } from "../pose"
import { dress, gem, gilded, GOLD } from "./dress"

const LILAC = "#d0a8ff"
const VIOLET = "#7a4ad0"

const kind = foeGlasses.leaflet
const { poses: plainPoses, parts: plainParts } = kind

const HIDDEN = { wide: -1, tall: -1 }
/** Both of its wings, raised by so much. The upper half of each is there as it opens. */
const wings = (up: number, isWhole = false) => ({
  left: { turn: up },
  right: { turn: -up },
  leftTop: isWhole ? {} : { tall: -1 },
  rightTop: isWhole ? {} : { tall: -1 },
  dart: { tall: -0.9 },
  tip: { tall: -1 },
  copies: HIDDEN,
})
const onToes = { leftFoot: { tall: 0.7 }, rightFoot: { tall: 0.7 } }

const isTrick = ({ attack }: Foe) => attack === "trick"
const isPrinting = (foe: Foe) =>
  isTrick(foe) && foe.mood === "windup" && foe.moodSteps >= COPIES.opens
/** All of the page is seen, as it is to be read. */
const isWhole = (foe: Foe) =>
  foe.attack === "hail" ||
  isPrinting(foe) ||
  (isTrick(foe) && foe.mood === "strike")

/** What its kind has there, but for its own trick and its greeting. */
const unlessOwn = (
  part: FoeGlass["parts"][string],
  own: (foe: Foe) => string | undefined | null,
) => ({
  ...part,
  wears: (foe: Foe) => {
    const look = own(foe)
    return look === null ? part.wears?.(foe) : look
  },
})
const sheet = (foe: Foe) => {
  if (isWhole(foe)) return "idle"
  return isTrick(foe) ? undefined : null
}
const face = (foe: Foe) => {
  const { mood, moodSteps } = foe
  if (!isTrick(foe)) return null
  if (mood === "windup") {
    if (moodSteps < COPIES.folds) return "wide"
    if (moodSteps < COPIES.opens) return "shut"
    return moodSteps < COPIES.thins ? "angry" : "shut"
  }
  if (mood === "strike") return "wide"
  return moodSteps < LIMP_FOR - 24 ? "dazed" : "tired"
}

/** One more of it, smeared as it is torn off: with a line or two that can be read still. */
const tornOff = (way: 1 | -1): Glass => {
  const on = (points: readonly number[]) =>
    points.map((value, i) => (i % 2 ? value : value * way))
  return [
    {
      points: on([
        20, -58, 120, -66, 214, -50, 150, -34, 236, -14, 140, 2, 190, 20, 20,
        30,
      ]),
      colors: [way > 0 ? "#fff6e0" : LILAC],
      isSharp: true,
      light: 1.3,
      outer: NO_LEAD,
      painted: {
        deep: LILAC,
        high: "#ffffff",
        round: 18,
        strokes: [-44, -24, -4].map((y) =>
          line(on([34, y, 90, y - 2, 150, y]), 4, { paint: "#8a5ad8" }),
        ),
      },
    },
  ]
}

/** To be copied it opens up, and never folds itself to a dart. */
const own: FoeGlass = {
  ...kind,
  parts: {
    copies: {
      at: [0, -44],
      light: LILAC,
      shine: 0.3,
      isSeldom: true,
      glass: [...tornOff(1), ...tornOff(-1)],
    },
    ...plainParts,
    leftTop: unlessOwn(plainParts.leftTop, sheet),
    rightTop: unlessOwn(plainParts.rightTop, sheet),
    eyes: unlessOwn(plainParts.eyes, face),
  },
  poses: {
    ...Object.fromEntries(
      Object.entries(plainPoses).map(([name, { pose, next, ...one }]) => [
        name,
        {
          ...one,
          pose: { ...pose, copies: HIDDEN },
          ...(next && {
            next: next.map((then) => ({
              ...then,
              pose: { ...then.pose, copies: HIDDEN },
            })),
          }),
        },
      ]),
    ),
    // It opens, so that one sees at once which page it is, and lifts its hat.
    "idle hail": {
      pose: {
        ...wings(0.08, true),
        ...onToes,
        page: { y: -10, wide: 0.1, tall: 0.2, turn: -0.08 },
        hat: { y: -34, x: 10, turn: 0.4 },
        letter: { wide: 0.3, tall: 0.3 },
        tail: { turn: -0.4 },
      },
      steps: 14,
      ease: overshoot,
      next: [
        {
          // A bow, with the hat swept low before it.
          after: 20,
          steps: 9,
          ease: easeOut,
          pose: {
            ...wings(0.3, true),
            page: { x: 10, y: 4, tall: -0.14, wide: 0.08, turn: 0.42 },
            hat: { x: 34, y: 6, turn: 0.9 },
            tail: { turn: -0.8 },
          },
        },
        {
          after: 34,
          steps: 10,
          ease: overshoot,
          pose: {
            ...wings(0.02, true),
            ...onToes,
            page: { y: -6, wide: 0.06, tall: 0.12, turn: -0.06 },
            letter: { wide: 0.3, tall: 0.3 },
          },
        },
      ],
    },
    "windup trick": {
      pose: {
        ...wings(1.1),
        ...onToes,
        page: { y: -14, tall: 0.14 },
        hat: { y: -14 },
        jaw: { turn: 0.5 },
      },
      steps: 4,
      next: [
        {
          // It folds itself up small, and lies low.
          after: COPIES.folds,
          steps: 9,
          ease: easeOut,
          pose: {
            ...wings(1.5),
            page: { y: 20, tall: -0.3, wide: -0.16 },
            hat: { y: 8 },
            leftFoot: { y: -12, turn: 0.5 },
            rightFoot: { y: -12, turn: -0.5 },
            tail: { turn: 0.5 },
          },
        },
        {
          // And throws itself open, twice as large as it was: look at all of it.
          after: COPIES.opens,
          steps: 16,
          ease: overshoot,
          pose: {
            ...wings(0.12, true),
            ...onToes,
            page: { x: -8, y: -24, wide: 0.5, tall: 0.62, turn: -0.12 },
            hat: { y: -8, turn: -0.1 },
            letter: { wide: 0.35, tall: 0.35 },
            jaw: { turn: 0.4 },
            tail: { turn: -0.5 },
          },
        },
        {
          // It stands on its edge, as thin as paper is.
          after: COPIES.thins,
          steps: 7,
          ease: easeOut,
          pose: {
            ...wings(0.3, true),
            ...onToes,
            page: { y: -32, wide: -0.66, tall: 0.95 },
            eyes: { wide: 0.5, tall: -0.3 },
            hat: { y: -4, wide: 0.9, tall: -0.3 },
            leftFoot: { x: 8, tall: 0.5, wide: 0.6 },
            rightFoot: { x: -8, tall: 0.5, wide: 0.6 },
          },
        },
      ],
    },
    "strike trick": {
      // There are three of it.
      pose: {
        ...wings(-0.1, true),
        copies: {},
        page: { y: -8, wide: 0.62, tall: -0.1 },
        hat: { y: -22 },
        jaw: { turn: 0.8 },
      },
      steps: 3,
      ease: easeOut,
      next: [
        {
          after: 4,
          steps: 7,
          ease: easeIn,
          pose: {
            ...wings(0.1, true),
            copies: { wide: 0.3, tall: -1 },
            page: { y: -4, wide: 0.3, tall: 0.1 },
            hat: { y: 0 },
          },
        },
      ],
    },
    "rest trick": {
      // So much was copied that there is hardly any of it left.
      pose: {
        ...wings(-0.3),
        page: { y: 22, tall: -0.34, wide: 0.14 },
        jaw: { turn: 0.6 },
        hat: { y: 24, x: 10, turn: 0.34 },
        leftFoot: { y: -18, turn: 0.9 },
        rightFoot: { y: -18, turn: -0.9 },
        tail: { turn: -0.5 },
      },
      steps: 9,
      ease: overshoot,
      next: [
        {
          // It pulls itself up, and puts its hat straight.
          after: LIMP_FOR - 24,
          steps: 20,
          ease: swingOver,
          pose: {
            ...wings(0.4),
            page: { y: 4 },
            hat: { y: -6, turn: -0.1 },
          },
        },
      ],
    },
  },
  stirs(scene) {
    const { foe } = scene
    const { mood, moodSteps } = foe
    const plain = kind.stirs?.(scene) ?? {}
    if (!isTrick(foe) || mood === "idle") return plain
    if (mood === "windup") {
      const held = clamp(
        (moodSteps - COPIES.opens) / (COPIES.thins - COPIES.opens),
        0,
        1,
      )
      const isThin = moodSteps >= COPIES.thins
      const hums = Math.sin(moodSteps * 2.2) * held * (isThin ? 1.6 : 1)
      const fills = isThin ? 0 : held * 0.12
      return {
        page: { turn: hums * 0.02, wide: fills, tall: fills },
        left: { turn: hums * 0.05 },
        right: { turn: hums * -0.05 },
        letter: { turn: hums * 0.06 },
      }
    }
    if (mood === "strike") return {}
    const pants = Math.sin(moodSteps * 0.28)
    return {
      page: { tall: pants * 0.06 },
      left: { turn: pants * 0.1 },
      right: { turn: pants * -0.1 },
      hat: { y: -pants * 1.5 },
      jaw: { turn: pants * 0.2 },
    }
  },
}

/** The first page of all, with a painted letter, and a hat folded from another. */
export const leaflet = dress("leaflet", {
  from: own,
  crown: "hat",
  colors: {
    "#f6d890": "#f4e6cc",
    "#b0603e": "#8a5a9a",
    "#e8a04a": LILAC,
    "#ffe8a0": "#f0dcff",
    "#8a3450": "#4a2a9a",
    "#5a34a8": "#4a2a8a",
  },
  parts: {
    letter: {
      on: "left",
      at: [-46, -2],
      glass: [
        {
          points: [-17, -18, 16, -19, 17, 17, -16, 18],
          colors: [VIOLET],
          isSharp: true,
          outer: 3.4,
          painted: {
            deep: "#2a1a7a",
            high: "#b88aff",
            round: 6,
            strokes: [
              line([-13, 12, -14, -6, -8, -15, 8, -16, 13, -12], 2, {
                width: [2],
                paint: "#ffd878",
              }),
            ],
          },
        },
        {
          points: [
            -7, -8, 3, -14, 6, -14, 6, 7, 11, 7, 11, 13, -8, 13, -8, 7, -2, 7,
            -2, -5,
          ],
          colors: [GOLD],
          isSharp: true,
          light: 1.3,
          outer: 2,
          painted: gilded(),
        },
      ],
    },
    hat: {
      on: "page",
      at: [6, -33],
      late: 0.2,
      hops: 0.35,
      // Folded like a boat: a peak, with a brim turned up around it.
      glass: [
        {
          points: [-30, 2, -20, -20, 2, -46, 24, -20, 34, 2],
          colors: [GOLD],
          isSharp: true,
          light: 1.1,
          outer: 5,
          cut: (x) => (x < 2 ? 0 : 1),
          painted: gilded(),
        },
        {
          points: [-46, -22, -12, -8, 2, -14, 16, -8, 50, -22, 32, 7, -28, 7],
          colors: [GOLD],
          isSharp: true,
          light: 1.15,
          outer: 5,
          painted: gilded([
            line([-40, -14, -12, -1, 2, -6, 16, -1, 44, -14], 2.4, {
              width: [2.4],
              paint: "#9a4a3c",
              strength: 0.7,
            }),
          ]),
        },
        gem(2, -22, 6, VIOLET),
      ],
    },
  },
  poses: {
    "idle hail": { pose: {} },
    windup: { pose: { hat: { y: 6, x: -8 } } },
    rest: { pose: { hat: { y: 8, turn: 0.3 } } },
  },
  fits: 0.66,
  glow: { color: "#7a5ad8", floor: "#ffe0a0" },
  splinters: ["#fff2d0", LILAC, GOLD, VIOLET],
})
