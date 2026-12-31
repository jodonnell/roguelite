import { EYES, openEyes } from "@/src/sim/foes/fortywink"
import type { Foe } from "@/src/sim/foes/foe"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const SKIN = "#d8a85a"
const DARK_SKIN = "#b0803e"
const PALE_SKIN = "#f0c880"
const SPROUT = "#a8e05a"
const CAP = "#4a7ae0"
const CAP_STRIPE = "#bfe0ff"
/** Its middle over its feet. */
const MIDDLE = -62
/** How far it rolls while it turns by 1. */
const RADIUS = 44

/** How far each is turned as it rolls. It rocks back to where its face is up. */
const turned = new WeakMap<Foe, number>()
const SETTLES = 0.8
const rollOf = (foe: Foe, walked: number) => {
  const was = turned.get(foe) ?? 0
  const now =
    foe.mood === "strike"
      ? Math.asin(Math.sin(walked / RADIUS / 2)) * 2
      : was * SETTLES
  turned.set(foe, now)
  return now
}

const foot: Glass = [
  { points: [-11, 0, -12, -11, 4, -13, 15, -7, 17, 1], colors: [DARK_SKIN] },
]

const one = (size: number) => ({ at: [[0, 0]] as const, size })

/** They open one after the other, from the one that looks out for the others. */
const PLACES = [
  { at: [30, -14], size: 15 },
  { at: [-4, -26], size: 11 },
  { at: [38, 18], size: 9 },
  { at: [-34, -6], size: 12 },
  { at: [-10, 24], size: 10 },
] as const

const eyeParts = Object.fromEntries(
  PLACES.map(({ at, size }, i) => {
    const open = eyes(one(size), "wide")
    const shut = eyes(one(size), "shut")
    // One look for each number of eyes that are open.
    const looks = Array.from({ length: EYES + 1 }, (_, count) => [
      count > 0 ? `idle ${count}` : "idle",
      count > i ? eyes(one(size), "calm") : shut,
    ])
    return [
      `eye${i}`,
      {
        on: "body",
        at,
        looks: {
          ...Object.fromEntries(looks),
          windup: eyes(one(size), "angry"),
          strike: open,
          rest: eyes(one(size), i % 2 ? "dazed" : "tired"),
        },
      },
    ]
  }),
)

const mouth = (a: number, b: number): Glass => [
  disc(14, 8, a, b, NIGHT, { light: 0.4, outer: 2.6 }),
]

/** A potato with five eyes, all of which it wants to keep shut. */
export const fortywink: FoeGlass = {
  parts: {
    farFoot: { at: [-24, 0], glass: foot },
    nearFoot: { at: [16, 0], glass: foot },
    body: {
      at: [0, MIDDLE],
      glass: [
        {
          points: [
            -62, 10, -60, -22, -38, -46, -8, -50, 20, -56, 50, -40, 64, -10, 58,
            22, 38, 46, 4, 52, -34, 48, -56, 34,
          ],
          colors: [SKIN, "#cc9a4c", PALE_SKIN],
          cut: (x, y) =>
            Math.floor((x + y * 0.3 + 70) / 34) * 2 + (y > x * 0.2 ? 1 : 0),
        },
        disc(-46, 18, 5, 4, DARK_SKIN, { outer: 1.6, light: 0.7 }),
        disc(22, 38, 6, 4, DARK_SKIN, { outer: 1.6, light: 0.7 }),
      ],
    },
    ...eyeParts,
    mouth: {
      on: "body",
      looks: {
        idle: mouth(6, 4),
        windup: mouth(13, 6),
        strike: mouth(12, 11),
        rest: mouth(9, 7),
      },
    },
    sprout: {
      on: "body",
      at: [-52, -28],
      late: 0.5,
      points: -2.4,
      isBehind: true,
      glass: [
        {
          points: [6, 6, -8, -4, -12, -20, -4, -14, 6, -22, 6, -8, 12, 0],
          colors: [SPROUT],
          light: 1.2,
          outer: 3.6,
        },
      ],
    },
    cap: {
      on: "body",
      at: [-2, -44],
      late: 0.12,
      glass: [
        {
          points: [-30, 8, -28, -8, -4, -17, 24, -14, 34, 4, 20, 9, -8, 11],
          colors: [CAP_STRIPE, CAP],
          cut: (x) => Math.floor((x + 32) / 14) % 2,
          light: 1.1,
        },
      ],
    },
    tip: {
      on: "cap",
      at: [-22, -4],
      late: 0.6,
      points: 2.6,
      glass: [
        {
          points: [8, -8, -14, -6, -30, 6, -26, 14, -8, 10, 8, 8],
          colors: [CAP, CAP_STRIPE],
          cut: (x) => Math.floor(x / 13),
        },
        disc(-30, 12, 8, 8, "#fff4dc", { light: 1.2, outer: 3.4 }),
      ],
    },
    // It snores. Awake, `stirs` leaves nothing of it.
    bubble: {
      on: "body",
      at: [40, 4],
      light: "#bfe8ff",
      glass: [
        disc(12, 0, 13, 13, "#bfe8ff", { light: 1.3, outer: 1.6 }),
        disc(8, -5, 3, 4, "#ffffff", { light: 1.8, outer: 0 }),
      ],
    },
  },
  poses: {
    idle: { pose: { body: { y: 10, tall: -0.08, wide: 0.02 } } },
    // It pulls in its feet, and swells with rage.
    windup: {
      pose: {
        body: { y: 4, wide: 0.02, tall: 0.06, turn: -0.42 },
        nearFoot: { tall: -0.4 },
        farFoot: { tall: -0.4 },
      },
      steps: 50,
      ease: creep,
    },
    strike: {
      pose: {
        body: { y: 2, wide: -0.05, tall: -0.05 },
        nearFoot: { wide: -1, tall: -1 },
        farFoot: { wide: -1, tall: -1 },
      },
      steps: 4,
    },
    rest: {
      pose: {
        body: { y: 12, tall: -0.14, wide: 0.04 },
      },
      steps: 12,
      ease: easeOut,
    },
  },
  stirs({ foe, time, walked }) {
    const { mood, moodSteps } = foe
    const breath = Math.sin(time * 0.045)
    const open = openEyes(foe)
    const isAsleep = mood === "idle" && open === 0
    const sway = mood === "rest" ? Math.sin(moodSteps * 0.16) * 0.12 : 0
    /** With each eye that opens it starts, and it trembles before it goes. */
    const start = mood === "idle" && open > 0 && moodSteps < 14
    const tremble = start ? Math.sin(moodSteps * 1.3) * (14 - moodSteps) : 0
    const roll = rollOf(foe, walked)
    const blow = isAsleep ? breath * 0.45 - 0.2 : -1
    return {
      body: {
        tall: mood === "idle" ? breath * 0.035 : 0,
        turn: roll + sway + tremble * 0.007,
      },
      bubble: { wide: blow, tall: blow },
    }
  },
  splinters: [SKIN, PALE_SKIN, SPROUT, CAP, "#fff4dc"],
}
