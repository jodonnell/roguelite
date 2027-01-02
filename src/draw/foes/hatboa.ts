import { isHung, limpOf, neckOf, RIM as RIM_UP } from "@/src/sim/foes/hatboa"
import {
  along,
  alongLines,
  line,
  ring,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { overshoot } from "../pose"
import type { FoeGlass } from "./figure"

type Stirs = NonNullable<FoeGlass["stirs"]>

const DOWN = "#d23c86"
const DOWN_LIGHT = "#ffc4b4"
const DOWN_DEEP = "#4a1278"
const PLUM = "#9a2a86"
const PLUM_LIGHT = "#ff9ac0"
const PLUM_DEEP = "#2c0c5c"
const CREAM = "#f0c084"
const CREAM_LIGHT = "#fff4d0"
const CREAM_DEEP = "#8a3a6a"
const RIBBON = "#ffb23a"
const RIBBON_DEEP = "#8a3a4a"
const NIGHT = "#150a28"

const SCALE = 0.72
/** The rim of the box, from which its neck comes. */
const RIM = -RIM_UP / SCALE
/** How long the neck is painted. It is stretched to be as long as it has to. */
const NECK = 520
const HEAD_BACK = 50

/** Down has no edge: it ends in tufts. Goes around a line, on both sides of it. */
const tufted = (
  spine: readonly number[],
  half: number,
  count: number,
): number[] => {
  const side = (way: 1 | -1) =>
    along(spine, count * 2, (x, y, turn, i) => {
      const part = i / (count * 2 - 1)
      const ends = Math.min(1, 0.55 + Math.sin(part * Math.PI) * 1.2)
      const out = half * ends * (i % 2 ? 1.2 : 0.74) * way
      // The tips are combed back.
      const back = i % 2 ? half * 0.35 : 0
      return [
        x - Math.sin(turn) * out - Math.cos(turn) * back,
        y + Math.cos(turn) * out - Math.sin(turn) * back,
      ]
    })
  return [...side(-1), ...side(1).toReversed()].flat()
}

/** Each feather, combed back from the middle. */
const combed = (
  spine: readonly number[],
  half: number,
  count: number,
): Stroke[] =>
  along(spine, count, (x, y, turn, i) => {
    const way = i % 2 ? 1 : -1
    const at = (back: number, out: number) => [
      x - Math.cos(turn) * back - Math.sin(turn) * out * way,
      y - Math.sin(turn) * back + Math.cos(turn) * out * way,
    ]
    const points = [
      ...at(0, 2),
      ...at(half * 0.3, half * 0.45),
      ...at(half * 0.75, half * 0.8),
    ]
    return line(points, 3.4, {
      paint: i % 4 < 2 ? "ink" : "light",
      strength: i % 4 < 2 ? 0.5 : 0.55,
    })
  })

const boa = (
  spine: readonly number[],
  half: number,
  count: number,
  cuts: readonly (readonly number[])[],
): Shape => ({
  points: tufted(spine, half, count),
  colors: [DOWN, "#ec6a94"],
  light: 1.14,
  outer: 5,
  inner: 2.6,
  cut: alongLines(...cuts),
  painted: {
    deep: DOWN_DEEP,
    high: DOWN_LIGHT,
    round: half * 0.8,
    hatch: 0.08,
    strokes: combed(spine, half, count * 2),
  },
})

/** It begins well inside of its box. */
const straight = [-60, 0, NECK * 0.33, 0, NECK * 0.66, 0, NECK, 0]
const neck: Glass = [
  boa(
    straight,
    31,
    17,
    [1, 2, 3, 4].map((i) => {
      const x = (NECK * i) / 5
      return [x - 14, -60, x + 8, 0, x - 14, 60]
    }),
  ),
]

type Face = Readonly<{ look: Look; isRaging?: boolean; gapes?: number }>

/** It has no beak and no teeth, only an opinion. */
const face = ({ look, isRaging = false, gapes = 0 }: Face): Glass => {
  const eye = {
    color: isRaging ? "#ff9a2e" : "#ffd23a",
    high: "#fff8c0",
    dark: NIGHT,
    pupil: isRaging ? "#e81c10" : undefined,
  }
  const fluff = round(0, 0, 1).flatMap((_, i, all) => {
    if (i % 2) return []
    const turn = Math.atan2(all[i + 1], all[i])
    const next = turn + Math.PI / 12
    return [
      Math.cos(turn) * 54,
      Math.sin(turn) * 48,
      Math.cos(next) * 42,
      Math.sin(next) * 38,
    ]
  })
  const mouth: Shape[] =
    gapes > 0
      ? [
          {
            points: [
              14,
              16,
              34,
              12,
              48,
              14,
              44,
              16 + gapes,
              28,
              20 + gapes,
              15,
              14 + gapes * 0.6,
            ],
            colors: [NIGHT],
            light: 0.4,
            outer: 4,
            painted: {
              strokes: [
                spot(ring(30, 14 + gapes * 0.8, 9, gapes * 0.3), "#c04a7a"),
              ],
            },
          },
        ]
      : []
  return [
    {
      points: fluff,
      colors: [DOWN],
      light: 1.2,
      outer: 5,
      painted: {
        deep: DOWN_DEEP,
        high: DOWN_LIGHT,
        round: 30,
        hatch: 0.08,
        strokes: [
          line([-44, -10, -28, -20, -22, -34], 3.2, { strength: 0.5 }),
          line([-46, 8, -28, 4, -18, -6], 3.2, { strength: 0.5 }),
          line([-36, 26, -20, 22, -10, 12], 3.2, { strength: 0.5 }),
          ...(gapes > 0 ? [] : [line([12, 20, 28, 26, 42, 18], 4)]),
        ],
      },
    },
    ...mouth,
    ...lampEye({ ...eye, x: 2, y: -10, size: 14, inward: 1 }, look),
    ...lampEye({ ...eye, x: 34, y: -10, size: 12, inward: -1 }, look),
  ]
}

/** It hangs out over the rim, and has laid its chin on the floor. */
const slump = [
  18,
  RIM - 2,
  60,
  RIM - 16,
  98,
  RIM + 20,
  110,
  RIM + 90,
  112,
  -84,
  134,
  -42,
  176,
  -32,
  236,
  -34,
]

const bow = (way: 1 | -1): Shape => ({
  points: [0, -2, way * 16, -20, way * 38, -18, way * 36, 6, way * 14, 8],
  colors: [RIBBON],
  light: 1.25,
  outer: 4.5,
  painted: {
    deep: RIBBON_DEEP,
    high: "#fff0a8",
    round: 9,
    strokes: [line([way * 5, -3, way * 18, -8, way * 28, -8], 3.4)],
  },
})

/** Where its head lies then. */
const CHIN = [238, -48] as const
/** What there is of it only when it lies about. */
const HIDDEN = {
  neck: { wide: -1 },
  slump: { wide: -1, tall: -1 },
  chin: { wide: -1, tall: -1 },
}

/** Round, as a hat is: what is nearest to us hangs lowest. Its lid stands out a little. */
const hatbox = (
  half: number,
  top: number,
  bottom: number,
  isStriped: boolean,
): Shape[] => {
  const colors = isStriped ? [PLUM, CREAM] : [CREAM]
  const [deep, high] = isStriped
    ? [PLUM_DEEP, PLUM_LIGHT]
    : [CREAM_DEEP, CREAM_LIGHT]
  const curve = (y: number, wide = half) => [
    [-wide, y - 9],
    [-wide * 0.5, y - 2],
    [0, y],
    [wide * 0.5, y - 2],
    [wide, y - 9],
  ]
  return [
    {
      points: [...curve(top), ...curve(bottom, half - 3).toReversed()].flat(),
      colors,
      isSharp: true,
      light: 1.1,
      outer: 6,
      inner: 3,
      cut: isStriped
        ? alongLines(
            ...[-0.6, -0.2, 0.2, 0.6].map((part) => [
              part * half,
              top - 30,
              part * half,
              bottom + 20,
            ]),
          )
        : undefined,
      painted: {
        deep,
        high,
        round: 30,
        hatch: 0.12,
        grain: Math.PI / 2,
        strokes: [
          wash([-half, top + 8, 0, top + 18, half, top + 8], 12, 0.5),
          wash([half - 9, top, half - 9, bottom - 12], 14, 0.4),
        ],
      },
    },
    // The rim of its lid.
    {
      points: [
        ...curve(top + 2, half + 6),
        ...curve(top + 18, half + 6).toReversed(),
      ].flat(),
      colors: [isStriped ? RIBBON : PLUM],
      isSharp: true,
      light: 1.2,
      outer: 5,
      painted: {
        deep: isStriped ? RIBBON_DEEP : PLUM_DEEP,
        high: isStriped ? "#fff0a8" : PLUM_LIGHT,
        round: 8,
      },
    },
  ]
}

/** A boa that has moved into the top of a tower of hatboxes, to be taller than anybody. */
export const hatboa: FoeGlass = {
  scale: SCALE,
  gives: 0.4,
  parts: {
    neck: { at: [0, RIM], glass: neck },
    head: {
      at: [0, RIM],
      looks: {
        idle: face({ look: "sly" }),
        windup: face({ look: "wide", isRaging: true }),
        strike: face({ look: "angry", isRaging: true, gapes: 22 }),
        rest: face({ look: "tired", gapes: 7 }),
      },
    },
    base: { glass: hatbox(75, -92, 0, true) },
    middle: { glass: hatbox(60, -173, -90, false) },
    box: {
      glass: [
        ...hatbox(69, RIM + 3, -171, true),
        // The dark in it, right under its lid.
        {
          points: [
            -68,
            RIM - 16,
            68,
            RIM - 16,
            70,
            RIM + 20,
            0,
            RIM + 24,
            -70,
            RIM + 20,
          ],
          colors: [NIGHT],
          isSharp: true,
          light: 0.4,
          outer: 3,
          painted: {},
        },
      ],
    },
    // Somebody looks out through the gap.
    gap: {
      at: [0, RIM + 4],
      glass: [
        ...lampEye(
          {
            color: "#ffd23a",
            high: "#fff8c0",
            x: 6,
            y: 0,
            size: 12,
            inward: 1,
          },
          "sly",
        ),
        ...lampEye(
          {
            color: "#ffd23a",
            high: "#fff8c0",
            x: 40,
            y: 0,
            size: 12,
            inward: -1,
          },
          "sly",
        ),
      ],
    },
    slump: {
      glass: [
        boa(slump, 27, 15, [
          [50, RIM - 60, 74, RIM + 40],
          [60, RIM + 70, 160, RIM + 66],
          [60, -90, 160, -94],
          [170, -80, 164, 10],
        ]),
      ],
    },
    chin: {
      at: [0, RIM],
      glass: face({ look: "dazed", gapes: 9 }),
    },
    // The end of it that there was no room for.
    tail: {
      at: [-41, RIM + 4],
      late: 0.35,
      points: 2,
      glass: [
        boa([10, -4, -8, -6, -15, 18, -14, 50, -19, 76], 13, 7, [
          [-50, 24, 10, 30],
          [-60, 58, 10, 54],
        ]),
      ],
    },
    lid: {
      at: [-78, RIM + 2],
      glass: [
        {
          points: [
            0, 0, 6, -30, 40, -40, 78, -42, 116, -40, 150, -30, 156, 0, 120, 6,
            78, 8, 36, 6,
          ],
          colors: [PLUM],
          light: 1.14,
          outer: 6,
          painted: {
            deep: PLUM_DEEP,
            high: PLUM_LIGHT,
            round: 18,
            hatch: 0.1,
            strokes: [
              line([6, -10, 78, -4, 150, -10], 3.4, { strength: 0.7 }),
              wash([78, -40, 76, -16, 78, 4], 12, 0.4),
            ],
          },
        },
        {
          points: [70, -43, 86, -43, 87, 8, 69, 8],
          colors: [RIBBON],
          isSharp: true,
          light: 1.2,
          outer: 4,
          painted: { deep: RIBBON_DEEP, high: "#fff0a8", round: 6 },
        },
      ],
    },
    bow: {
      on: "lid",
      at: [78, -42],
      hops: 0.1,
      glass: [
        bow(-1),
        bow(1),
        {
          points: round(0, -3, 8),
          colors: [RIBBON],
          light: 1.3,
          outer: 4,
          painted: { deep: RIBBON_DEEP, high: "#fff0a8", round: 5 },
        },
      ],
    },
  },
  poses: {
    idle: {
      pose: {
        ...HIDDEN,
        head: { y: 46 },
        lid: { y: -5 },
        bow: { tall: -0.4 },
      },
      steps: 6,
    },
    // Up it comes, with its lid on, to see who that was.
    windup: {
      pose: {
        ...HIDDEN,
        head: { y: -18 },
        gap: { tall: -1, wide: -1 },
        middle: { x: -6 },
        box: { x: -3 },
        lid: { y: -40, turn: -0.06 },
        bow: { tall: -0.4 },
      },
      steps: 10,
      ease: overshoot,
    },
    // The lid is its hat after all.
    strike: {
      pose: {
        ...HIDDEN,
        gap: { tall: -1, wide: -1 },
        middle: { x: 7 },
        box: { x: -4 },
      },
      steps: 3,
    },
    rest: { pose: { ...HIDDEN, head: { y: 46 } }, steps: 5 },
  },
  stirs({ foe, time, walked, ahead }): ReturnType<Stirs> {
    const { mood, moodSteps, facing, aimX, aimY } = foe
    if (mood === "strike") {
      // The whole of it is drawn upside down when it hangs.
      const up = isHung(foe) ? -aimY : aimY
      const turn = Math.atan2(up, aimX * facing)
      const long = Math.max(0, neckOf(foe) / SCALE - HEAD_BACK)
      const x = Math.cos(turn) * long
      const y = Math.sin(turn) * long + Math.sin(moodSteps * 1.5) * 6
      return {
        neck: { turn, wide: long / NECK, tall: -0.12 },
        head: { x, y, turn: turn * 0.35 },
        // So far back that it sees who it is after.
        lid: { x: x + 12, y: y - 24, wide: -0.2, tall: -0.2, turn: -0.12 },
      }
    }
    const limp = limpOf(foe)
    if (limp > 0) {
      const pant = Math.sin(moodSteps * 0.2)
      const x = CHIN[0] * limp
      const y = (CHIN[1] - RIM) * limp
      return {
        gap: { wide: -1, tall: -1 },
        slump: { wide: limp, tall: Math.min(1, limp * 1.5) },
        chin: { x, y: y + pant * -3, wide: 1, tall: 1, turn: pant * 0.04 },
        // It has slipped back, and there are stars in its eyes.
        lid: { x: x - 14, y: y - 18 + pant * -4, turn: -0.27 * limp },
      }
    }
    if (mood === "windup") return { head: { x: Math.sin(time * 1.4) * 3 } }
    // It lifts its lid a little more now and then, and shuffles along on its bottom.
    const looks = Math.max(0, Math.sin(time * 0.045) - 0.4)
    /** The higher up a box is, the more it sways. */
    const sway =
      Math.sin(time * 0.04) * 3 +
      (ahead === 0 ? 0 : Math.sin(walked * 0.12) * 9)
    return {
      middle: { x: sway * 0.5 },
      box: { x: sway },
      head: { x: sway },
      gap: { x: sway },
      tail: { x: sway, turn: -sway * 0.02 },
      lid: { x: sway * 1.2, y: -looks * 5, turn: -looks * 0.05 },
    }
  },
  glow: { color: "#b8568a", floor: "#ffb0a8" },
  splinters: [DOWN, PLUM, CREAM, RIBBON, DOWN_LIGHT],
}
