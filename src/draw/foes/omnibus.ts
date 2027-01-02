import type { Foe } from "@/src/sim/foes/foe"
import {
  IN_STEPS,
  LAST_SIGN,
  OPENS_BY,
  OUT_STEPS,
  REST_STEPS,
  snapOf,
  STARTS,
  TURNS_AFTER,
  WINDUP_STEPS,
} from "@/src/sim/foes/omnibus"
import { clamp01, smoothFrom } from "../between"
import { between, line, round, spot, type Stroke, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { type Ease, easeIn, easeOut, overshoot, thump } from "../pose"
import type { FoeGlass } from "./figure"
import { NO_LEAD } from "./pieces"

const LEAF = "#44b04c"
const LEAF_DEEP = "#1c6a74"
const LEAF_HIGH = "#d8f884"
const PLUM = "#a8449c"
const PLUM_DEEP = "#6a2490"
const PLUM_HIGH = "#ffb0d0"
const PAPER = "#ffdf9c"
const PAPER_DEEP = "#b05a50"
const PAPER_HIGH = "#fffbd8"
const PENCIL = "#a0584c"
const GOLD = "#f4b83a"
const GOLD_DEEP = "#a0442c"
const GOLD_HIGH = "#fff4a8"
const LEATHER = "#8a4a3c"
const NIGHT = "#1a0c3c"

const leaf = { deep: LEAF_DEEP, high: LEAF_HIGH }
const plum = { deep: PLUM_DEEP, high: PLUM_HIGH }
const gold = { deep: GOLD_DEEP, high: GOLD_HIGH }
const leather = { deep: "#30104c", high: "#f0a878" }
const paper = { deep: PAPER_DEEP, high: PAPER_HIGH }

/**
 * A closed book that lies there, from `left` on: a round spine behind, and the pages in
 * front. It opens at its back, and so that is where 0, 0 is in those that do.
 */
const tome = (
  left: number,
  width: number,
  height: number,
  color: string,
  cloth: typeof leaf,
): Shape[] => {
  const right = left + width
  const board = height * 0.29
  /** Gold is pressed into both of its boards, in a row of small lozenges. */
  const tooling = (y: number): Stroke[] =>
    between([left + 40, y], [right - 34, y], 6, ([x]) =>
      spot([x - 4.5, y, x, y - 2.6, x + 4.5, y, x, y + 2.6], GOLD, {
        strength: 0.85,
      }),
    )
  return [
    {
      points: [
        left + 18,
        -height,
        right - 3,
        -height,
        right + 3,
        -height + 3,
        right + 3,
        -3,
        right - 3,
        0,
        left + 18,
        0,
        left + 5,
        -height * 0.1,
        left - 3,
        -height * 0.32,
        left - 5,
        -height / 2,
        left - 3,
        -height * 0.68,
        left + 5,
        -height * 0.9,
      ],
      colors: [color],
      isSharp: true,
      light: 1.3,
      outer: 5.5,
      painted: {
        ...cloth,
        round: 7,
        relief: 0.7,
        hatch: 0.12,
        strokes: [
          // The cords that it is bound on, under the cloth of its back.
          ...[3, 11, 19].map((x) =>
            line(
              [
                left + x,
                -height * 0.88,
                left + x - 5,
                -height / 2,
                left + x,
                -height * 0.12,
              ],
              3,
              { width: [3], paint: GOLD, strength: 0.9 },
            ),
          ),
          ...tooling(-height + board * 0.46),
          ...tooling(-board * 0.46),
        ],
      },
    },
    {
      points: [
        left + 32,
        -height + board,
        right + 1,
        -height + board,
        right - 6,
        -height / 2,
        right + 1,
        -board,
        left + 32,
        -board,
        left + 26,
        -height / 2,
      ],
      colors: [PAPER],
      isSharp: true,
      light: 1.35,
      outer: 2.4,
      painted: {
        ...paper,
        round: 8,
        strokes: [
          ...between(
            [left + 34, -height + board + 4, right - 7, -height + board + 4],
            [left + 34, -board - 4, right - 7, -board - 4],
            3,
            (points) => line(points, 1.8, { paint: PENCIL, strength: 0.6 }),
          ),
          // The board over it throws its shadow.
          wash(
            [left + 30, -height + board + 1, right, -height + board + 1],
            5,
            0.5,
          ),
        ],
      },
    },
  ]
}

/** Brass on the corners of a book, that have been knocked about a good deal. */
const corners = (x: number, height: number): Shape[] =>
  ([1, -1] as const).map((up) => {
    const y = up > 0 ? -height : 0
    return {
      points: [
        x - 24,
        y,
        x + 5,
        y - up * 2,
        x + 5,
        y + up * 15,
        x - 4,
        y + up * 12,
      ],
      colors: [GOLD],
      isSharp: true,
      light: 1.35,
      outer: 3.4,
      painted: {
        ...gold,
        round: 5,
        strokes: [spot(round(x - 3, y + up * 5, 2), "ink")],
      },
    }
  })

/** Folded pages between its books, like those of an accordion, from 0, 0 ahead. */
const FOLDS = 10
const FOLD = 17
const bellows: Glass = Array.from({ length: FOLDS }, (_, i) => {
  const x = i * FOLD
  const tall = 29 - Math.abs(i - 4) * 0.7
  return {
    points: [
      x,
      -tall,
      x + FOLD / 2,
      -tall + 7,
      x + FOLD,
      -tall,
      x + FOLD,
      tall,
      x + FOLD / 2,
      tall - 7,
      x,
      tall,
    ],
    colors: [PAPER],
    isSharp: true,
    light: i % 2 ? 1.05 : 1.3,
    outer: 3.4,
    painted: {
      ...paper,
      round: 6,
      strokes: [
        wash([x + 2, -tall + 3, x + 2, tall - 3], 6, 0.6),
        ...between(
          [x + 5, -tall + 14, x + FOLD - 3, -tall + 14],
          [x + 5, tall - 14, x + FOLD - 3, tall - 14],
          5,
          (points) =>
            line(points, 2, { width: [2], paint: PENCIL, strength: 0.55 }),
        ),
      ],
    },
  }
})

/** Each is as long as it happens to be. */
const teeth = (from: number, count: number, way: 1 | -1): Shape[] =>
  Array.from({ length: count }, (_, i) => {
    const x = from + i * 21
    const long = [17, 23, 15, 20, 26][i % 5]
    return {
      points: [x, way * -5, x + 20, way * -5, x + 11, way * long],
      colors: ["#ffeec0"],
      isSharp: true,
      light: 1.7,
      outer: 2.6,
      painted: { deep: "#f0b0a0", high: "#fffce8", relief: 0.4 },
    }
  })

/** A stocking that has slipped, and a boot that is too large for it. */
const boot: Glass = [
  {
    points: [-10, -16, 10, -16, 9, 16, -9, 16],
    colors: [PLUM],
    light: 1.2,
    outer: 4.4,
    painted: {
      ...plum,
      strokes: [-8, 1, 10].map((y) =>
        line([-10, y, 0, y + 2, 10, y], 3.4, {
          width: [3.4],
          paint: PLUM_HIGH,
        }),
      ),
    },
  },
  {
    points: [
      -15, 7, 0, 4, 14, 8, 16, 16, 30, 18, 38, 28, 36, 38, -17, 38, -19, 24,
    ],
    colors: [LEATHER],
    light: 1.15,
    painted: {
      ...leather,
      round: 9,
      strokes: [
        line([-17, 32, 35, 32], 3, { width: [3], strength: 0.8 }),
        line([6, 12, 15, 19], 2.4, { paint: GOLD_HIGH, strength: 0.8 }),
        line([1, 16, 10, 23], 2.4, { paint: GOLD_HIGH, strength: 0.8 }),
        wash([24, 22, 32, 27], 6, 0.6, "light"),
      ],
    },
  },
]

/** Its eyes bulge out of its cover as those of a frog do, each in a hollow of its own. */
const LAMP = 14
const LAMP_AT = { x: 3, y: -19 }
const bulge: Glass = [
  {
    points: [-28, 6, -26, -24, -13, -40, 13, -40, 26, -24, 28, 6],
    colors: [LEAF],
    light: 1.4,
    outer: 5.5,
    painted: {
      ...leaf,
      round: 10,
      relief: 0.7,
      strokes: [
        wash([-12, -35, 10, -36], 5, 0.5, "light"),
        line([-22, -1, 0, 3, 22, -1], 2.4, { strength: 0.5 }),
      ],
    },
  },
  {
    points: round(LAMP_AT.x, LAMP_AT.y, LAMP * 1.45, LAMP * 1.3),
    colors: [NIGHT],
    light: 0.5,
    outer: NO_LEAD,
    painted: {},
  },
]

/** And in there is a lamp. */
const lamp = (look: Look, inward: 1 | -1, isHot = false): Glass =>
  lampEye(
    {
      x: 0,
      y: 0,
      size: LAMP,
      color: isHot ? "#ffdc4a" : "#ffc83a",
      high: isHot ? "#ffffe8" : "#fffbd0",
      inward,
    },
    look,
  )
const eye = (inward: 1 | -1) =>
  ({
    idle: lamp("calm", inward),
    reads: lamp("sly", inward),
    starts: lamp("wide", inward, true),
    glares: lamp("angry", inward, true),
    squints: lamp("sly", inward, true),
    dazed: lamp("dazed", inward),
    tired: lamp("tired", inward),
    shut: lamp("shut", inward),
  }) satisfies Record<string, Glass>
type Face = keyof ReturnType<typeof eye>

/** It lays its pages back from here on. */
const LAST_AT = WINDUP_STEPS - LAST_SIGN
const LANDS_AT = OUT_STEPS + 1
/** Until then it only lies there. */
const PULLS_AT = REST_STEPS - IN_STEPS
/** Its strap gives way in the middle of its start. */
const UNDONE_AT = 4

/** What it does while nobody is near, one thing after the other. */
const ROUND = 540
const HABITS = { leafs: 90, licks: 260, slumps: 330, squares: 480 } as const
/** How far it is in one of these, which takes so long: from 0 to 1 and back. */
const habit = (
  { mood, moodSteps, attack, isAsleep }: Foe,
  which: keyof typeof HABITS,
  steps: number,
) => {
  if (mood !== "idle" || attack || isAsleep) return 0
  const since = (moodSteps % ROUND) - HABITS[which]
  return smoothFrom(0, 14, since) * (1 - smoothFrom(steps - 14, steps, since))
}
const LEAFS_FOR = 110
const LICKS_FOR = 46

const faceOf = (foe: Foe): Face => {
  const { mood, moodSteps, attack } = foe
  switch (mood) {
    case "windup":
      if (moodSteps < STARTS + 3) return "starts"
      return !attack && moodSteps >= LAST_AT ? "squints" : "glares"
    case "strike":
      return !attack && moodSteps >= LANDS_AT ? "shut" : "starts"
    case "rest":
      if (attack) return attack === "dazed" ? "dazed" : "tired"
      if (moodSteps < 46) return "dazed"
      return moodSteps < PULLS_AT ? "tired" : "shut"
    case "idle":
      return habit(foe, "leafs", LEAFS_FOR) > 0.5 ? "reads" : "idle"
  }
}

/** Only the one that it licks is shut. */
const nearFaceOf = (foe: Foe): Face =>
  habit(foe, "licks", LICKS_FOR) > 0.6 ? "shut" : faceOf(foe)

/** Whether its strap is open. Then all that it has in it can get out. */
const isUndone = ({ mood, moodSteps, attack }: Foe) =>
  attack === "" &&
  (mood === "strike" ||
    mood === "rest" ||
    (mood === "windup" && moodSteps >= UNDONE_AT))

/** So long it takes to close what it has in it. */
const CLOSES = 20
/** Whether its books are apart, so that one sees what it has in it. */
const isAjar = ({ mood, moodSteps }: Foe) =>
  mood !== "idle" || moodSteps < CLOSES
/** What is hidden in it isn't drawn at all, as that would take as long as if it were. */
const inside = (
  glass: Glass,
  isSeen: (foe: Foe) => boolean = isAjar,
): Pick<FoeGlass["parts"][string], "looks" | "wears"> => ({
  looks: { out: glass },
  wears: (foe) => (isSeen(foe) ? "out" : undefined),
})

/** Whether it has gone for somebody, or is still on its way back. */
const isOut = ({ mood, attack }: Foe) =>
  !attack && (mood === "strike" || mood === "rest")

/** The end of its strap that stays where it is, around the lowest book. */
const strapEnd: Shape = {
  points: [-42, 3, -22, 3, -22, -45, -42, -45],
  colors: [LEATHER],
  isSharp: true,
  light: 1.1,
  outer: 5,
  painted: {
    ...leather,
    round: 8,
    strokes: [-9, -29].map((y) => spot(round(-32, y, 2.8), "ink")),
  },
}

/** Torn off at its end: what its glass leaves behind on its way round the hinge. */
const streak = (far: number, thick: number, until: number): number[] => {
  const at = (away: number, turn: number) => [
    Math.cos(turn) * away,
    -Math.sin(turn) * away,
  ]
  const along = [0.06, 0.25, 0.45, 0.65, 0.85]
  return [
    ...along.flatMap((part) => at(far, part * until)),
    ...at(far - thick * 0.35, until),
    ...at(far - thick * 0.5, until * 0.8),
    ...at(far - thick * 0.8, until * 0.88),
    ...along
      .toReversed()
      .flatMap((part) => at(far - thick, part * until * 0.8)),
  ]
}
const smear: Glass = [
  { color: LEAF, high: LEAF_HIGH, far: 162, thick: 29, until: 1.15 },
  { color: PAPER, high: PAPER_HIGH, far: 134, thick: 25, until: 0.95 },
  { color: PLUM, high: PLUM_HIGH, far: 110, thick: 22, until: 1.05 },
].map(({ color, high, far, thick, until }) => ({
  points: streak(far, thick, until),
  colors: [color],
  light: 1.4,
  outer: 3,
  painted: { high, round: 12 },
}))

/** One of the pages that it raises behind its eyes, as a lizard does its frill. */
const PAGE = 124
const page = (color: string, cloth: typeof leaf): Glass => [
  {
    points: [
      -6,
      -5,
      40,
      -14,
      88,
      -21,
      112,
      -22,
      PAGE,
      -6,
      PAGE - 5,
      8,
      108,
      22,
      86,
      21,
      40,
      14,
      -6,
      5,
    ],
    colors: [PAPER, color],
    light: 1.3,
    inner: 2.6,
    outer: 4.4,
    // Its edge is marbled.
    cut: (x, y) => (x > 92 + Math.sin(y * 0.3) * 4 ? 1 : 0),
    painted: {
      ...paper,
      round: 9,
      strokes: [
        ...between([24, -5, 82, -10], [24, 5, 82, 10], 4, (points) =>
          line(points, 2.2, { width: [2.2], paint: PENCIL, strength: 0.6 }),
        ),
        line([97, -13, 103, -4, 98, 4, 103, 13], 3, {
          width: [3],
          paint: cloth.high as `#${string}`,
          strength: 0.9,
        }),
        spot(round(112, 0, 4.5), GOLD),
      ],
    },
  },
]
const PAGES = 5
/** The first of them is the lowest at its back, and lies on the others. */
const pageNames = Array.from({ length: PAGES }, (_, i) => `page${i}`)
const pageParts = Object.fromEntries(
  pageNames.map((name, i) => [
    name,
    {
      on: "top",
      at: [13, -21],
      isBehind: true,
      late: 0.06 + i * 0.03,
      points: -2,
      ...inside(
        i % 2 ? page(LEAF, leaf) : page(PLUM, plum),
        // The last ones are always there, to sail away when it falls apart.
        (foe) => i > 1 || isAjar(foe) || habit(foe, "leafs", LEAFS_FOR) > 0,
      ),
    } as const,
  ]),
)
/** How they stand: the first is turned so far, and the last. */
const fanned = (from: number, to: number) =>
  Object.fromEntries(
    pageNames.map((name, i) => [
      name,
      { turn: from + ((to - from) * (PAGES - 1 - i)) / (PAGES - 1) },
    ]),
  )

/** Whatever is only seen when it opens its mouth. */
const SHUT = {
  lowTeeth: { y: 14 },
  topTeeth: { y: -20 },
  maw: { tall: -1 },
} as const
/** And when it has opened it. */
const OPEN = { ...SHUT, topTeeth: {}, maw: {} } as const

/** How far out its jaws are in a snap, which is as far as it hurts. */
const SNAPS_BY = 114

/** Slow, then fast, and slow again: something heavy is heaved up. */
const heave: Ease = (part) => part * part * (3 - 2 * part)

/** The end of its strap that flies about, with the buckle on it. */
const looseEnd: Glass = [
  {
    points: [0, -9, 46, -9, 46, 9, 0, 9],
    colors: [LEATHER],
    isSharp: true,
    light: 1.1,
    outer: 4.6,
    painted: {
      ...leather,
      round: 7,
      strokes: [13, 30].map((x) => spot(round(x, 0, 2.8), "ink")),
    },
  },
  {
    points: [42, -17, 74, -17, 74, 17, 42, 17],
    colors: [GOLD],
    isSharp: true,
    light: 1.4,
    outer: 4.6,
    painted: {
      ...gold,
      round: 8,
      strokes: [
        spot([50, -8, 67, -8, 67, 8, 50, 8], "#4a2038"),
        line([48, 0, 72, 0], 4, { width: [4], paint: GOLD_HIGH }),
      ],
    },
  },
]

/** What is not seen of it takes no room either, or it would be held up by that. */
const AWAY = { wide: -1 } as const
const FOLDED = { bellows: AWAY, loose: AWAY, light: AWAY } as const
/** And all of it, once it is shut. */
const PUT_AWAY = {
  ...FOLDED,
  maw: AWAY,
  lowTeeth: AWAY,
  topTeeth: AWAY,
} as const

type Stirs = NonNullable<FoeGlass["stirs"]>

/** It thinks nothing of anybody yet: it breathes like an accordion, and has habits. */
const lives: Stirs = ({ foe, time, walked, ahead }) => {
  const isWalking = Math.abs(ahead) > 0.1
  const at = walked / 21
  const sway = (after: number) => (isWalking ? Math.sin(at - after) : 0)
  const lift = (way: number) =>
    isWalking ? Math.max(0, Math.cos(at) * way) : 0
  // It drops from one boot onto the other, and its books come down after that.
  const drop = isWalking ? Math.abs(Math.sin(at)) : 0
  const breath = (after: number) => Math.sin(time * 0.062 - after)
  const leafs = habit(foe, "leafs", LEAFS_FOR)
  const licks = habit(foe, "licks", LICKS_FOR)
  // Its books slide apart, until it has had enough, and squares them with a hop.
  const since = foe.moodSteps % ROUND
  const slump =
    smoothFrom(HABITS.slumps, HABITS.squares, since) *
    (1 - smoothFrom(HABITS.squares + 8, HABITS.squares + 12, since))
  const hop = habit(foe, "squares", 30)
  const wag = Math.sin(time * 0.09) * 0.16
  // Somebody is behind it. Its eyes know that first, and then it goes round, from its top
  // to its feet.
  const { behindSteps } = foe
  const turns = heave(clamp01((behindSteps - TURNS_AFTER + 14) / 14))
  const minds = smoothFrom(4, 16, behindSteps) * (1 - turns)
  return {
    ...(foe.moodSteps < CLOSES ? FOLDED : PUT_AWAY),
    all: {
      turn: sway(0) * 0.05,
      y: -drop * 4,
      x: sway(0.3) * 3,
    },
    farBoot: {
      turn: -lift(1) * 0.34 + hop * 0.2,
      y: -lift(1) * 15,
      x: (isWalking ? Math.sin(at) * 13 : 0) + turns * 16,
    },
    nearBoot: {
      turn: -lift(-1) * 0.34 - hop * 0.2,
      y: -lift(-1) * 15,
      x: (isWalking ? -Math.sin(at) * 13 : 0) - turns * 12,
    },
    low: {
      turn: sway(0.5) * 0.03,
      y: 0.5 - breath(0) * 2,
      tall: -hop * 0.1,
      wide: -turns * 0.12,
    },
    middle: {
      x: -sway(0.9) * 7 + slump * 20 + breath(0.4) * 3 - minds * 7 + turns * 12,
      wide: -turns * 0.26,
      y: -1 - breath(0.7) * 4.5 - hop * 2,
      turn: slump * 0.05 + breath(0.8) * 0.012,
    },
    top: {
      x:
        -sway(1.4) * 9 - slump * 34 - breath(0.9) * 4 - minds * 11 + turns * 25,
      wide: -turns * 0.42,
      y: -0.5 - breath(1.4) * 4.5 + leafs * 3 - hop,
      turn:
        -leafs * 0.13 -
        licks * 0.06 +
        sway(1.6) * 0.03 -
        slump * 0.09 -
        minds * 0.09 -
        turns * 0.05,
    },
    strap: { tall: 0.04 + breath(1.2) * 0.04, turn: slump * 0.07 },
    // Page after page runs past, and it follows each of them.
    ...Object.fromEntries(
      pageNames.map((name, i) => [
        name,
        {
          turn:
            leafs *
            (0.15 + 0.17 * Math.max(0, Math.sin(time * 0.2 - i * 1.05))),
        },
      ]),
    ),
    lampFar: { x: leafs * Math.sin(time * 0.1) * 5, y: leafs * 3 },
    lampNear: { x: leafs * Math.sin(time * 0.1) * 5, y: leafs * 3 },
    eyeFar: { x: -minds * 18 - turns * 16, y: -minds * 3 },
    eyeNear: {
      x: -minds * 20 - turns * 12,
      y: -minds * 5,
      tall: -licks * 0.3,
    },
    // It cleans its own eye, as a gecko does.
    tongue: {
      turn: -licks * (2.25 + Math.sin(time * 0.35) * 0.16),
      wide: licks * 0.25 - leafs * 0.3,
      x: -licks * 24,
    },
    bookmark: { turn: wag + sway(2) * 0.3 - minds * 0.3 - turns * 0.5 },
  }
}

/** It means to look dreadful: its pages rattle, and its light swells. */
const threatens: Stirs = ({ foe: { moodSteps } }) => {
  const opened = smoothFrom(STARTS, OPENS_BY, moodSteps)
  const isLast = moodSteps >= LAST_AT
  const held = clamp01((moodSteps - OPENS_BY) / (LAST_AT - OPENS_BY))
  const rattle = isLast ? 0 : opened * (0.02 + held * 0.035)
  const strain = Math.sin(moodSteps * 1.7) * held * 0.008
  const light = opened * (0.55 + held * 0.35) + (isLast ? 0.35 : 0)
  return {
    bellows: FOLDED.bellows,
    loose: moodSteps < UNDONE_AT ? FOLDED.loose : {},
    top: { turn: strain * 2 },
    low: { turn: strain },
    ...Object.fromEntries(
      pageNames.map((name, i) => [
        name,
        { turn: Math.sin(moodSteps * 1.15 - i * 0.9) * rattle },
      ]),
    ),
    light: { wide: light - 1, tall: light - 1 },
    tongue: { turn: Math.sin(moodSteps * 0.45) * 0.22 * opened },
    bookmark: { turn: Math.sin(moodSteps * 0.8) * 0.25 * opened },
    nearBoot: {
      turn: isLast ? 0 : Math.sin(moodSteps * 0.5) * 0.1 * held,
    },
  }
}

const bites: Stirs = ({ foe }) => {
  const out = snapOf(foe)
  return {
    middle: { x: out * SNAPS_BY },
    bellows: { wide: out - 1 },
  }
}

/** It is out of breath like a squeeze box, and then hauls itself in. */
const pants: Stirs = ({ foe, time }) => {
  const out = snapOf(foe)
  const { moodSteps } = foe
  const pulls = clamp01((moodSteps - PULLS_AT) / IN_STEPS)
  const isPulling = pulls > 0 && pulls < 1
  const pull = isPulling ? Math.max(0, 1 - ((pulls * 3) % 1) * 1.5) : 0
  const lies = smoothFrom(8, 20, moodSteps) * (1 - smoothFrom(0, 0.2, pulls))
  const gasp = Math.sin(time * 0.17) * lies
  return {
    all: { turn: -pull * 0.07, x: -pull * 7 },
    low: { tall: gasp * 0.03, x: gasp * 2 },
    bellows: { wide: out - 1 + gasp * 0.02, tall: gasp * 0.12 },
    middle: { x: out * SNAPS_BY + gasp * 3 },
    top: { turn: -Math.max(0, gasp) * 0.13 },
    topTeeth: { y: Math.max(0, gasp) * 8 },
    page4: { turn: gasp * 0.1 },
    loose: { wide: -pulls },
    tongue: { wide: gasp * 0.08 },
    nearBoot: { turn: -pull * 0.3 },
    farBoot: { turn: -pull * 0.2 },
    eyeFar: { y: -Math.max(0, gasp) * 2 },
  }
}

/** Three old books bound up in one strap, that go everywhere together. */
export const omnibus: FoeGlass = {
  scale: 1.38,
  // It hardly notices most of what hits it.
  gives: 0.45,
  tells: true,
  trick: ["strap"],
  parts: {
    farBoot: { at: [-36, -38], glass: boot },
    nearBoot: { at: [24, -38], glass: boot },
    low: {
      at: [0, -28],
      hops: 0.2,
      glass: [...tome(-76, 152, 42, LEAF, leaf), ...corners(76, 42), strapEnd],
    },
    loose: {
      on: "low",
      isSeldom: true,
      at: [-34, -36],
      isBehind: true,
      late: 0.5,
      bends: [-2.5, -2.35, -1.9, -1.3],
      looks: { idle: looseEnd },
      wears: (foe) => (isUndone(foe) ? "idle" : undefined),
    },
    lowTeeth: {
      on: "low",
      isInner: true,
      isSeldom: true,
      at: [0, -42],
      isBehind: true,
      ...inside(teeth(-16, 4, -1)),
    },
    // What holds its books together, when they go for somebody.
    bellows: {
      on: "low",
      isSeldom: true,
      at: [-46, -46],
      late: 0.12,
      bends: [-0.5, -0.3, 0, 0.3, 0.55, 0.7],
      ...inside(bellows, isOut),
    },
    middle: {
      on: "low",
      at: [-62, -42],
      hops: 0.45,
      late: 0.08,
      glass: [...tome(0, 134, 36, PLUM, plum), ...corners(134, 36)],
    },
    maw: {
      on: "middle",
      isInner: true,
      isSeldom: true,
      at: [4, -34],
      isBehind: true,
      ...inside([
        {
          points: [0, 6, 0, -8, 104, -98, 88, -58, 88, -28, 118, 6],
          colors: ["#7a1c5c"],
          isSharp: true,
          light: 0.75,
          outer: 3,
          painted: {
            deep: NIGHT,
            high: "#e0609a",
            round: 30,
            strokes: between(
              [14, -6, 50, -24, 84, -60],
              [14, 0, 50, -8, 88, -14],
              3,
              (points) => line(points, 4, { paint: "#d8508c", strength: 0.55 }),
            ),
          },
        },
        ...teeth(32, 4, -1),
      ]),
    },
    light: {
      on: "middle",
      isSeldom: true,
      at: [46, -52],
      isBehind: true,
      light: "#ffd84a",
      shine: 0.75,
      ...inside(
        [
          {
            points: round(0, 0, 25, 18),
            colors: ["#ffd84a"],
            light: 1.8,
            outer: NO_LEAD,
            painted: { deep: "#f0902c", high: "#fffce0", round: 22 },
          },
        ],
        ({ mood, attack }) =>
          !attack && (mood === "windup" || mood === "strike"),
      ),
    },
    bookmark: {
      on: "middle",
      at: [15, -22],
      isBehind: true,
      late: 0.3,
      bends: [2.45, 2, 1.65, 1.5],
      glass: [
        {
          points: [0, -9, 24, -9, 58, -11, 48, 0, 58, 11, 24, 9, 0, 9],
          colors: [PLUM],
          isSharp: true,
          light: 1.15,
          painted: {
            ...plum,
            round: 8,
            strokes: [line([6, 0, 44, 0], 3, { paint: GOLD, strength: 0.8 })],
          },
        },
      ],
    },
    top: {
      on: "middle",
      at: [-7, -36],
      hops: 0.7,
      late: 0.1,
      glass: [...tome(0, 146, 42, LEAF, leaf), ...corners(146, 42)],
    },
    ...pageParts,
    // Where its jaw has just been, as it comes down.
    smear: {
      on: "top",
      isBehind: true,
      light: LEAF_HIGH,
      shine: 0.3,
      ...inside(
        smear,
        ({ mood, moodSteps, attack }) =>
          !attack && mood === "strike" && moodSteps > 5 && moodSteps < 9,
      ),
    },
    topTeeth: {
      on: "top",
      isInner: true,
      isSeldom: true,
      isBehind: true,
      ...inside(teeth(38, 5, 1)),
    },
    eyeFar: { on: "top", at: [102, -41], glass: bulge },
    lampFar: {
      on: "eyeFar",
      isInner: true,
      at: [LAMP_AT.x, LAMP_AT.y],
      blinks: true,
      gazes: 4,
      looks: eye(-1),
      wears: faceOf,
    },
    eyeNear: { on: "top", at: [53, -41], glass: bulge },
    lampNear: {
      on: "eyeNear",
      isInner: true,
      at: [LAMP_AT.x, LAMP_AT.y],
      blinks: true,
      gazes: 4,
      looks: eye(1),
      wears: nearFaceOf,
    },
    // It tastes everything that it has read.
    tongue: {
      on: "middle",
      at: [78, -36],
      late: 0.6,
      bends: [0.15, 0.6, 1.1, 1.35],
      glass: [
        {
          points: [
            -4, -8, 20, -10, 46, -10, 60, -13, 53, 0, 60, 13, 46, 10, 20, 10,
            -4, 8,
          ],
          colors: ["#ff7a96"],
          isSharp: true,
          light: 1.1,
          outer: 4.4,
          painted: {
            deep: "#a02a7a",
            high: "#ffd0b8",
            relief: 0.5,
            grain: 0,
            strokes: [line([4, 0, 48, 0], 3, { strength: 0.45 })],
          },
        },
      ],
    },
    strap: {
      on: "low",
      at: [-32, -42],
      wears: (foe) => (isUndone(foe) ? undefined : "idle"),
      looks: {
        idle: [
          {
            points: [-10, 2, 10, 2, 10, -81, -10, -81],
            colors: [LEATHER],
            isSharp: true,
            light: 1.1,
            outer: 5,
            painted: {
              ...leather,
              round: 8,
              strokes: [-49, -65].map((y) => spot(round(0, y, 2.8), "ink")),
            },
          },
          {
            points: [-18, 0, 18, 0, 18, -36, -18, -36],
            colors: [GOLD],
            isSharp: true,
            light: 1.35,
            outer: 5,
            painted: { ...gold, round: 8 },
          },
          {
            points: [-8, -10, 8, -10, 8, -27, -8, -27],
            colors: [LEATHER],
            isSharp: true,
            light: 0.8,
            outer: 3,
            painted: {
              ...leather,
              strokes: [
                line([0, -9, 0, -28], 4, { width: [4], paint: GOLD_HIGH }),
              ],
            },
          },
        ],
      },
    },
  },
  poses: {
    idle: {
      pose: {
        ...SHUT,
        low: { turn: 0.01 },
        middle: { x: 4, turn: -0.015 },
        top: { x: -5, turn: 0.02 },
        tongue: { wide: -0.14 },
        bookmark: { wide: -0.14 },
      },
      steps: 14,
      ease: overshoot,
    },
    windup: {
      // All of it jumps, and its strap bursts open.
      pose: {
        ...SHUT,
        farBoot: { turn: 0.16 },
        nearBoot: { turn: -0.16 },
        low: { y: -6 },
        middle: { y: -8, x: -3 },
        top: { y: -9, x: -4, turn: -0.08 },
        eyeFar: { tall: 0.1 },
        eyeNear: { tall: 0.14 },
        bookmark: { turn: 1.1 },
      },
      steps: 6,
      ease: easeOut,
      next: [
        // It leans back onto one boot and opens, as far as it goes.
        {
          after: STARTS,
          steps: OPENS_BY - STARTS,
          ease: heave,
          pose: {
            ...OPEN,
            all: { x: -12, turn: -0.07 },
            farBoot: { x: -8, turn: 0.07 },
            nearBoot: { x: 20, y: -16, turn: -0.3 },
            low: { turn: -0.07, x: -4 },
            lowTeeth: { y: 4 },
            middle: { x: -12, y: -6, turn: -0.13 },
            top: { x: -4, y: -4, turn: -0.66 },
            eyeFar: { turn: 0.5, y: 6 },
            eyeNear: { turn: 0.5, y: 4 },
            ...fanned(-0.4, -1.65),
            tongue: { turn: -0.9 },
            bookmark: { turn: 0.9 },
          },
        },
        {
          after: OPENS_BY,
          steps: LAST_AT - OPENS_BY,
          pose: {
            ...OPEN,
            all: { x: -18, turn: -0.09 },
            farBoot: { x: -10, turn: 0.09 },
            nearBoot: { x: 24, y: -22, turn: -0.42 },
            low: { turn: -0.08, x: -6 },
            lowTeeth: { y: 2 },
            middle: { x: -16, y: -8, turn: -0.16 },
            top: { x: -4, y: -5, turn: -0.76 },
            eyeFar: { turn: 0.6, y: 6 },
            eyeNear: { turn: 0.6, y: 4 },
            ...fanned(-0.36, -1.84),
            tongue: { turn: -1.3, wide: 0.1 },
            bookmark: { turn: 1.2 },
          },
        },
        // The last sign: all of its pages clap together, and it crouches.
        {
          after: LAST_AT,
          steps: 7,
          pose: {
            ...OPEN,
            all: { x: -30, turn: -0.05 },
            farBoot: { x: -4 },
            nearBoot: { x: 34, turn: -0.1 },
            low: { turn: -0.02, x: -10, y: 5, tall: -0.1 },
            lowTeeth: { y: 8 },
            middle: { x: -22, y: 4, turn: -0.06 },
            top: { x: -8, turn: -0.6 },
            eyeFar: { turn: 0.5, y: 4, tall: -0.34 },
            eyeNear: { turn: 0.5, y: 3, tall: -0.34 },
            ...fanned(-2.4, -2.5),
            tongue: { turn: -0.3, wide: -0.5 },
            bookmark: { turn: 0.2 },
          },
        },
      ],
    },
    strike: {
      // Wide open it flies out, over its own feet.
      pose: {
        ...OPEN,
        all: { x: 2, turn: 0.03 },
        farBoot: { x: -12, turn: 0.3 },
        nearBoot: { x: 22 },
        low: { turn: 0.04, x: 4 },
        middle: { x: -4, y: 6, turn: 0.05 },
        top: { turn: -0.62, x: 0 },
        eyeFar: { turn: 0.3, y: 2 },
        eyeNear: { turn: 0.3, y: 2 },
        ...fanned(-2.2, -2.8),
        tongue: { turn: -0.4, wide: 0.1 },
        bookmark: { turn: 0.6 },
      },
      steps: 3,
      next: [
        // And shuts at the end of its way, with its chin on the floor.
        {
          after: 4,
          steps: 4,
          ease: easeIn,
          pose: {
            ...SHUT,
            all: { x: 6, turn: 0.03 },
            farBoot: { x: -16, y: -10, turn: 0.55 },
            nearBoot: { x: 18 },
            low: { turn: 0.06, x: 12 },
            middle: { y: 52, turn: 0.02, tall: -0.1 },
            top: { turn: 0.03, tall: -0.12 },
            eyeFar: { tall: -0.3 },
            eyeNear: { tall: -0.3 },
            ...fanned(-1.1, -1.8),
            tongue: { turn: -0.5, wide: -0.6 },
            bookmark: { turn: 0.9 },
            loose: { turn: 0.6 },
          },
        },
      ],
    },
    // There it lies, with its tongue hanging out.
    rest: {
      pose: {
        ...SHUT,
        all: { x: 4 },
        farBoot: { x: -14, turn: 0.2 },
        nearBoot: { x: 14, turn: -0.12 },
        low: { turn: 0.03, x: 8 },
        middle: { y: 54, turn: 0.03 },
        top: { x: -4, turn: -0.05 },
        ...fanned(-0.12, -0.5),
        page4: { turn: -0.95 },
        page3: { turn: -0.72 },
        tongue: { turn: -1.05, wide: -0.2 },
        bookmark: { turn: 0.95 },
        loose: { turn: -1.15 },
      },
      steps: 16,
      ease: thump,
      next: [
        {
          after: PULLS_AT,
          steps: IN_STEPS,
          ease: heave,
          pose: {
            ...SHUT,
            farBoot: { x: -4, turn: 0.06 },
            nearBoot: { x: 20, turn: -0.2 },
            low: { turn: -0.03 },
            middle: { x: 2, turn: 0 },
            top: { x: -3, turn: 0.02 },
            tongue: { turn: 0.1 },
            loose: { turn: -0.9 },
            bookmark: { turn: 0.05, wide: -0.5 },
          },
        },
      ],
    },
    // What its champion can besides. For its leap it presses itself flat.
    "windup trick": {
      pose: {
        ...SHUT,
        bookmark: { wide: -0.35 },
        farBoot: { x: -18, y: 14, tall: -0.38 },
        nearBoot: { x: 18, y: 14, tall: -0.38 },
        tongue: { wide: -0.2 },
        low: { y: 14, wide: 0.1, tall: -0.2 },
        middle: { tall: -0.26, x: 7 },
        top: { tall: -0.26, x: -9 },
        eyeFar: { tall: -0.2 },
        eyeNear: { tall: -0.2 },
        strap: { tall: -0.24, wide: 0.45 },
      },
      steps: 24,
    },
    // In the air it comes apart as far as the strap lets it.
    "strike trick": {
      pose: {
        ...SHUT,
        bookmark: { wide: -0.35 },
        all: { turn: 0.04 },
        farBoot: { turn: 0.55, y: -20, tall: -0.2 },
        nearBoot: { turn: -0.3, y: -20, tall: -0.2 },
        low: { y: 22, turn: 0.04 },
        middle: { y: -14, turn: -0.06 },
        top: { turn: -0.06 },
        strap: { tall: 0.12, wide: -0.2 },
        lowTeeth: {},
      },
      steps: 6,
    },
    "rest trick": {
      pose: {
        ...SHUT,
        bookmark: { wide: -0.35 },
        farBoot: { x: -16, turn: 0.7, y: 4 },
        nearBoot: { x: 16, turn: -0.7, y: 4 },
        low: { y: 20, tall: -0.05 },
        middle: { x: 10, turn: 0.03 },
        top: { x: -16, turn: -0.06, tall: -0.05 },
        strap: { tall: -0.02, turn: -0.03 },
        tongue: { turn: 0.5 },
      },
      steps: 10,
      ease: easeOut,
    },
    // Blown wide open, at the wrong page.
    "rest dazed": {
      pose: {
        ...OPEN,
        bookmark: { wide: -0.35 },
        top: { turn: -0.28, x: -6 },
        middle: { turn: 0.05 },
        eyeFar: { turn: 0.4 },
        eyeNear: { turn: 0.4 },
        ...fanned(-0.12, -0.5),
        strap: { tall: 0.1 },
      },
      steps: 10,
      ease: overshoot,
    },
  },
  stirs(moment) {
    const { foe, time } = moment
    if (foe.isAsleep)
      return { ...FOLDED, top: { turn: Math.sin(time * 0.05) * -0.03 } }
    if (foe.mood === "idle") return lives(moment)
    if (foe.attack) return FOLDED
    if (foe.mood === "windup") return threatens(moment)
    return foe.mood === "strike" ? bites(moment) : pants(moment)
  },
  glow: { color: "#4a8a4a", floor: "#c8e87a" },
  splinters: [LEAF, PLUM, PAPER, GOLD, LEAF_HIGH],
}
