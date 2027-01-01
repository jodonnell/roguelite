import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import type { Shot, ShotLook } from "@/src/sim/shots"
import type { Room, Run } from "@/src/sim/state"
import { middleOf } from "@/src/sim/body"
import type { GameEvent } from "@/src/sim/events"
import { SHOWN_STEPS } from "./danger/blame"
import { createEdgeMarks } from "./danger/edges"
import { createTrails } from "./danger/trails"
import { createWarnings } from "./danger/warnings"
import type { Corner } from "./hud/clear"
import { placeOf } from "./between"
import { NO_LEAD } from "./foes/pieces"
import { lostBell } from "./foes/tollcrab"
import { alongLines, line, spot, wash } from "./glass/brush"
import { lampEye } from "./glass/gaze"
import { preloadHalos } from "./glass/halo"
import { ellipse, limb } from "./glass/shapes"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { ounce } from "./ounces"
import { candleGlass, candleShot } from "./shots/candle"
import { dishGlass, dishShots } from "./shots/dishes"
import { atticShots, atticShotGlass } from "./shots/attic"
import { championShots, championShotGlass } from "./shots/champions"
import { pinShot } from "./shots/pin"
import { realmShotGlass, realmShots } from "./shots/realms"
import { tomeGlass, tomeShot } from "./shots/tome"
import { insomniarchShotGlass, insomniarchShots } from "./shots/insomniarch"
import { roofShotGlass, roofShots } from "./shots/roofs"
import { weedGlass, weedShots } from "./shots/weeds"
import { willShotGlass, willShots } from "./shots/will"
import { gearShots, gearShotGlass } from "./shots/gear"
import { hoardShotGlass, hoardShots } from "./shots/hoard"
import {
  againShotGlass,
  againShotHalos,
  againShots,
} from "./shots/hundredwight"
import { createHot, DANGER } from "./danger/hot"
import {
  FRIENDLY,
  SCALE,
  type ShotView,
  turnAhead,
  shotGlass,
} from "./shots/shotView"
import { oval } from "./things/shapes"

type ShotsView = Readonly<{
  /** What the hero has sent, and apart from it what hurts: that is before all else. */
  view: Container
  hot: Container
  step: (run: Run) => void
  /** Finds what has just hit the hero, and keeps it where it is for a while. */
  blame: (
    run: Run,
    hurt: Extract<GameEvent, { type: "heroHurt" }>,
  ) => Shot | null
  /** `seen` is the corner of the part of the room that is seen. */
  draw: (run: Run, alpha: number, seen?: Corner) => void
}>

const canHurt = ({ isFriendly, isDown, damage }: Shot) =>
  !isFriendly && !isDown && damage > 0
/** What hurts is at least as large as the head of a hero, so these are painted larger. */
const BIGGER: Partial<Readonly<Record<ShotLook, number>>> = {
  // It takes a third of a life, so it is as large as a head with a helmet.
  blot: 1.35,
  button: 1.15,
  chip: 1.3,
  down: 1.25,
  note: 1.2,
  ounce: 1.2,
  pip: 1.55,
  quaver: 1.15,
  seed: 1.55,
  shard: 1.15,
}

const SOUP_GLOW = "#ffd45a"
/** What the hero has turned back has a glow of its own. */
const TURNED = "#ffe27a"
/** And so has what it sends itself. */
const SENT: Partial<Readonly<Record<ShotLook, string>>> = {
  charm: FRIENDLY,
  china: FRIENDLY,
  firefly: FRIENDLY,
  flame: FRIENDLY,
  soup: SOUP_GLOW,
  spark: SOUP_GLOW,
}

/** Ink that flies to the right, with a tail behind it. */
export const blot: Glass = [
  {
    points: [
      28, 0, 20, -20, 0, -27, -20, -19, -52, -12, -30, -4, -62, 4, -28, 9, -40,
      20, -14, 21, 4, 27, 22, 18,
    ],
    colors: ["#6a38e0"],
    light: 1.25,
    painted: {
      deep: "#1e0c66",
      high: "#d0a8ff",
      round: 20,
      strokes: [
        // It is wet.
        spot([2, -18, 12, -17, 19, -8, 14, -8, 8, -12], "#fbf0ff"),
        line([-4, 14, -20, 7, -46, 5], 3, { paint: "light" }),
      ],
    },
  },
]

/** A splinter of a bronze bell. */
const chip: Glass = [
  {
    points: [-28, 10, -14, -16, 4, -30, 14, -10, 30, 8, 8, 27, -6, 16],
    // As dark as an old bell, where a wave is as bright as its sound.
    colors: ["#a8683c"],
    isSharp: true,
    light: 0.9,
    painted: {
      deep: "#5a2440",
      high: "#e8b878",
      round: 12,
      // Where it broke, it is bright.
      strokes: [
        line([-24, 9, -11, -13, 4, -26], 5, { paint: "#fff6c0" }),
        line([4, -28, 1, -4, -5, 15], 3),
        line([1, -4, 28, 8], 3),
      ],
    },
  },
]

/** One that has stuck in the floor, point up. Its foot is in the middle. */
const shard: Glass = [
  {
    points: [-34, 4, -26, -26, -12, -14, 2, -58, 14, -22, 28, -36, 36, 4],
    colors: ["#f0a030"],
    isSharp: true,
    light: 1.25,
    painted: {
      deep: "#8a2c34",
      high: "#fff2a4",
      round: 10,
      // Where it broke, it is bright.
      strokes: [
        line([-29, 2, -23, -20], 4, { paint: "#f0c890" }),
        line([-7, -10, 2, -50], 5, { paint: "#f0c890" }),
        line([3, -44, 4, -20, -3, 1], 3),
        line([26, -29, 20, -8, 23, 2], 3),
      ],
    },
  },
]

/** The clapper of the Tollcrab's bell, with a bit of its chain. */
const clapper: Glass = [
  ...[0, 1, 2].map((i) => ({
    points: ellipse(-46 - i * 15, 0, 10, 6),
    colors: ["#d8902c"],
    light: 1,
    outer: 4,
  })),
  {
    points: ellipse(0, 0, 38, 36),
    colors: ["#f0603c"],
    light: 1.3,
    outer: 6,
    painted: {
      deep: "#8a1c3c",
      high: "#ffd08a",
      round: 26,
      strokes: [
        // A band round its middle, and the dents of all the hours it has struck.
        line([-6, -34, 4, 0, -6, 34], 5),
        line([14, -16, 21, -8, 19, 2], 3),
        line([12, 12, 18, 17], 3),
        spot([-24, -14, -16, -23, -9, -21, -17, -11], "#fff3c8"),
      ],
    },
  },
]

/** Sound that runs along the floor to the right. */
const wave: Glass = [
  {
    points: [
      -92, 0, -60, -12, -34, -46, -22, -84, 10, -98, 44, -82, 56, -54, 44, -46,
      30, -58, 14, -54, 18, -26, 46, 0,
    ],
    colors: ["#ffc03a"],
    light: 1.5,
    outer: 6,
    cut: alongLines([-78, 4, -22, -24, -2, -66, 40, -72]),
    painted: {
      deep: "#d0561e",
      high: "#fffbd4",
      round: 20,
      strokes: [
        line([-50, -14, -22, -44, -8, -82], 3.4, { paint: "#fff4b0" }),
        line([-24, -4, 2, -28, 6, -56, 30, -64], 3, { paint: "#b8481e" }),
      ],
    },
  },
]

/** Burning wax: the pool, and one of the flames on it. */
const pool: Glass = [
  {
    points: [
      -48, 0, -40, -11, -14, -15, 14, -13, 40, -12, 48, 0, 20, 6, -22, 6,
    ],
    colors: ["#ee9a72"],
    light: 1.15,
    painted: {
      deep: "#8a2a54",
      high: "#fff0c0",
      round: 9,
      strokes: [line([-32, -5, -6, -8, 24, -7], 3, { paint: "light" })],
    },
  },
]
const flame: Glass = [
  {
    points: [-13, 0, -14, -16, -4, -34, 2, -56, 9, -32, 15, -15, 12, 0, 0, 5],
    colors: ["#ff7a1e"],
    light: 1.35,
    outer: 4,
    painted: {
      deep: "#ff3a10",
      high: "#ffc83a",
      relief: 0.6,
      strokes: [spot([-7, -3, -7, -12, 1, -31, 7, -13, 6, -3], "#fff3b0")],
    },
  },
]

/** A flame that is on the hero's side: green, with a heart of gold. */
const kindFlame: Glass = [
  {
    points: [-13, 0, -14, -16, -4, -34, 2, -56, 9, -32, 15, -15, 12, 0, 0, 5],
    colors: ["#2fc894"],
    light: 1.3,
    outer: 4,
    painted: {
      deep: "#1470a0",
      high: "#a8ffc0",
      relief: 0.6,
      strokes: [spot([-7, -3, -7, -12, 1, -31, 7, -13, 6, -3], "#fff3a0")],
    },
  },
]

/** A swing with nobody behind it, which flies to the right. */
const charm: Glass = [
  {
    points: [
      -26, -72, 8, -56, 32, -26, 40, 0, 32, 26, 8, 56, -26, 72, -2, 34, 6, 0,
      -2, -34,
    ],
    colors: ["#a8dcff"],
    light: 1.6,
    outer: 4,
    painted: {
      deep: "#4a78f0",
      high: "#ffffff",
      round: 14,
      strokes: [
        line([-12, -58, 14, -34, 25, 0, 14, 34, -12, 58], 5, {
          paint: "#ffffff",
        }),
      ],
    },
  },
]

const firefly: Glass = [
  {
    points: ellipse(-4, 0, 17, 13),
    colors: ["#c8f05a"],
    light: 1.75,
    outer: 4,
    painted: {
      deep: "#4ab03a",
      high: "#ffffc0",
      relief: 0.6,
      strokes: [
        wash([-8, 0, -4, 0], 12, 0.8, "#ffffe0"),
        line([2, -13, 6, 0, 2, 13], 2.6, { strength: 0.7 }),
      ],
    },
  },
  {
    points: ellipse(15, -2, 9, 9),
    colors: ["#5a7a3a"],
    outer: 4,
    painted: { deep: "#1c2050", high: "#d8f090", round: 8 },
  },
]
const wing: Glass = [
  {
    points: [0, 0, -16, -14, -24, -36, -8, -34, 6, -14],
    colors: ["#d8f4e8"],
    light: 1.3,
    outer: 3,
    painted: {
      deep: "#7aa0e0",
      high: "#ffffff",
      strokes: [line([0, -4, -8, -18, -15, -32], 1.8, { strength: 0.6 })],
    },
  },
]

/** A deep note, that rolls along the floor: a mouth, and what comes out of it. */
const groan: Glass = [0, 1].map((i) => ({
  points: [
    -34 + i * 40,
    4,
    -24 + i * 42,
    -44,
    -40 + i * 36,
    -88 + i * 6,
    -18 + i * 38,
    -96 + i * 6,
    2 + i * 38,
    -46,
    -12 + i * 38,
    4,
  ],
  colors: ["#34b4b0"],
  light: 1.45,
  outer: 5,
  painted: {
    deep: "#1a4aa0",
    high: "#d0fff0",
    round: 12,
    strokes: [
      line([-20 + i * 38, -4, -9 + i * 39, -45, -25 + i * 37, -86 + i * 6], 4, {
        paint: "#e8fff4",
      }),
    ],
  },
}))

/** The same note, broken: high, thin and with points. */
const squeal: Glass = [
  {
    points: [
      -30, -40, 4, -34, 2, -20, 28, -18, 22, -5, 44, 0, 22, 5, 28, 18, 2, 20, 4,
      34, -30, 40, -12, 22, -16, 10, -4, 0, -16, -10, -12, -22,
    ],
    isSharp: true,
    colors: ["#cc6cec"],
    light: 1.4,
    outer: 4.5,
    painted: {
      deep: "#6a24c8",
      high: "#fff4ff",
      round: 11,
      strokes: [
        line([-16, -32, -4, -14, 10, 0, -4, 14, -16, 32], 4, {
          paint: "#fff0ff",
        }),
      ],
    },
  },
]

/** A ball of old dust, that is no happier about it than anyone. */
const puff: Glass = [
  {
    points: [
      -34, 4, -38, -14, -22, -22, -14, -36, 6, -32, 24, -34, 28, -16, 39, -4,
      31, 14, 26, 31, 6, 29, -10, 38, -20, 24, -37, 20,
    ],
    colors: ["#b89ac4"],
    light: 1.2,
    painted: {
      deep: "#4c2c78",
      high: "#fff0f4",
      round: 24,
      strokes: [
        // Fluff, that curls every way.
        line([-30, -8, -22, -12, -15, -6], 2.8, { strength: 0.6 }),
        line([-28, 16, -20, 10, -12, 16], 2.8, { strength: 0.6 }),
        line([-6, 29, 2, 22, 11, 25], 2.8, { strength: 0.6 }),
        spot(oval(12, 11, 7, 4.5), "#2a1440"),
      ],
    },
  },
  ...[2, 21].flatMap((x, i) =>
    lampEye(
      {
        x,
        y: -6,
        size: 5.5,
        color: "#ffb02e",
        high: "#fff6b0",
        inward: i ? -1 : 1,
        dark: "#2a1440",
      },
      "tired",
    ),
  ),
]

/** A note of tin. It hangs by a thread, and that is not a good one. */
const quaver: Glass = [
  {
    points: [6, 14, 6, -44, 17, -44, 34, -22, 30, -4, 25, -18, 15, -26, 15, 14],
    isSharp: true,
    colors: ["#d8e4f0"],
    light: 1.35,
    outer: 4.5,
    painted: { deep: "#4a5cb8", high: "#ffffff", round: 6 },
  },
  {
    points: ellipse(-6, 16, 25, 18),
    colors: ["#a8c4e4"],
    light: 1.35,
    outer: 5,
    painted: {
      deep: "#343c94",
      high: "#ffffff",
      round: 16,
      // A dent, as it has come down before.
      strokes: [line([-20, 20, -12, 25, -2, 24], 3)],
    },
  },
]

/** A dollop, with a pea and a piece of carrot in it. */
const soup: Glass = [
  {
    points: [
      -62, 4, -34, -14, -14, -26, 12, -30, 32, -14, 34, 8, 18, 26, -8, 28, -30,
      16,
    ],
    colors: ["#f08a24"],
    light: 1.45,
    painted: {
      deep: "#b8402a",
      high: "#fff08a",
      round: 20,
      strokes: [
        spot(oval(12, -9, 8, 7), "#4f8f1c"),
        spot(oval(-9, 9, 8, 6), "#fff0b0"),
        line([-46, 2, -26, -8, -8, -16], 3, { paint: "light" }),
      ],
    },
  },
]

/** What flies off a sharp edge: a long star. */
const spark: Glass = [
  {
    points: [-44, 0, -8, -7, 2, -24, 9, -7, 34, 0, 9, 7, 2, 24, -8, 7],
    isSharp: true,
    colors: ["#ffe27a"],
    light: 1.7,
    outer: 4,
    painted: {
      deep: "#ff9a2e",
      high: "#ffffff",
      round: 8,
      strokes: [line([-34, 0, 26, 0], 4, { paint: "#ffffff" })],
    },
  },
]

/** A piece of the good china, with a part of the blue bird on it. */
const china: Glass = [
  {
    points: [-26, 14, -18, -20, 10, -24, 28, 4, 4, 22],
    isSharp: true,
    colors: ["#eef4ff"],
    light: 1.4,
    outer: 5,
    painted: {
      deep: "#8a9ad8",
      high: "#ffffff",
      round: 10,
      strokes: [
        line([-14, -14, 8, -18, 20, 2], 3.4, { paint: "#3f62d4" }),
        spot([-10, 6, -2, -6, 10, -4, 4, 8], "#3f62d4"),
      ],
    },
  },
]

const KNELL_REACH = 150
/** A ring of sound. It is light, and so it has no lead. */
const knell: Glass = Array.from({ length: 10 }, (_, i) => {
  const at = (turn: number, reach: number) => {
    const way = ((i + turn) / 10) * Math.PI * 2
    return [Math.cos(way) * reach, Math.sin(way) * reach]
  }
  const [inner, outer] = [KNELL_REACH - 17, KNELL_REACH]
  return {
    points: [
      ...at(0.06, outer),
      ...at(0.5, outer + 6),
      ...at(0.94, outer),
      ...at(0.94, inner),
      ...at(0.5, inner + 4),
      ...at(0.06, inner),
    ],
    colors: [i % 2 ? "#fff2b8" : "#ffd45a"],
    light: 1.7,
    outer: NO_LEAD,
  }
})

const FLAMES = [
  { x: -22, tall: 0.62 },
  { x: 24, tall: 0.58 },
  { x: 2, tall: 1 },
]
/** It goes out over so many steps, so that it is seen when that will be. */
const DYING_STEPS = 50

/** One that waits swells until it goes. */
const grownBy = ({ waits = 0 }: Shot, age: number) =>
  age < waits ? 0.25 + 0.6 * (age / waits) : 1
const FAR_DOWN = 1000
const FLOOR = 16 * CELL
const SHIVER_STEPS = 14

/** The bell is smaller when it is flung, to be where it hits. */
const BELL_SCALE = 0.42
const BRIM = 170 * BELL_SCALE
/** A ring of sound is as far as it goes after so many steps. */
const RINGING_STEPS = 7

/** One of her feathers, with a point to it. It flies to the right. */
const quill: Glass = [
  {
    points: [
      -46, -4, -38, -17, -8, -18, 20, -9, 48, 0, 20, 7, -10, 15, -36, 13,
    ],
    colors: ["#d8d4f4"],
    light: 1.3,
    outer: 5,
    painted: {
      deep: "#4452d0",
      high: "#ffffff",
      round: 12,
      strokes: [
        line([-44, -2, 0, -1, 44, 0], 4, { paint: "#b86a1c" }),
        ...[-24, -4, 16].flatMap((x) => [
          line([x + 9, -2, x, -7, x - 7, -14], 2.4, { strength: 0.6 }),
          line([x + 9, 1, x, 6, x - 6, 12], 2.4, { strength: 0.6 }),
        ]),
      ],
    },
  },
]

/** Plump in the middle, and with a tassel at each corner. */
const pillow: Glass = [
  ...[-1, 1].flatMap((side) =>
    [-1, 1].map((end) => ({
      points: limb(
        [side * 46, end * 38, side * 56, end * 46, side * 62, end * 56],
        [4, 7, 5],
      ),
      colors: ["#f0b83c"],
      light: 1.3,
      outer: 4,
      painted: { deep: "#8a3f2c", high: "#fff0a0", round: 6 },
    })),
  ),
  {
    points: [
      -52, -44, -26, -33, 0, -38, 26, -33, 52, -44, 43, -20, 49, 0, 43, 20, 52,
      44, 26, 33, 0, 38, -26, 33, -52, 44, -43, 20, -49, 0, -43, -20,
    ],
    colors: ["#eed8e4"],
    light: 1.3,
    outer: 6,
    painted: {
      deep: "#7a5ac0",
      high: "#fffbf0",
      round: 30,
      strokes: [
        // Everything in it is held by one button.
        ...[
          [-34, -28],
          [34, -28],
          [-34, 28],
          [34, 28],
        ].map(([x, y]) =>
          line([x * 0.25, y * 0.25, x * 0.6, y * 0.5, x, y], 3, {
            strength: 0.6,
          }),
        ),
        wash([-2, 2, 2, 2], 22, 0.5),
        spot(oval(0, 0, 7), "#e8a020"),
      ],
    },
  },
]

/** As large as a saucer, and with four holes. */
const button: Glass = [
  {
    points: oval(0, 0, 25),
    colors: ["#f0b83c"],
    light: 1.3,
    outer: 6,
    painted: {
      deep: "#8a3f2c",
      high: "#fff0a0",
      round: 14,
      strokes: [
        spot(oval(0, 0, 15), "#ffe08a"),
        ...[-5.5, 5.5].flatMap((x) =>
          [-5.5, 5.5].map((y) => spot(oval(x, y, 3.4), "#4a2438")),
        ),
      ],
    },
  },
]

/** A mothball, as large as a head, and pressed by hand. */
const mothball: Glass = [
  {
    points: oval(0, 0, 41),
    colors: ["#e4dcff"],
    light: 1.3,
    outer: 6.5,
    painted: {
      deep: "#7a68c8",
      high: "#ffffff",
      round: 22,
      strokes: [
        ...[-20, 0, 20].map((y) =>
          line([-34, y - 5, 0, y + 5, 34, y - 5], 3, {
            paint: "#8a78d0",
            strength: 0.55,
          }),
        ),
        spot(oval(-15, -18, 8, 6), "#ffffff"),
      ],
    },
  },
]

/** A curled feather with a fluffy end. */
const tuft: Glass = [
  {
    points: [
      -4, 24, -18, 24, -14, 17, -27, 10, -19, 4, -28, -10, -17, -12, -12, -28,
      4, -35, 27, -32, 15, -24, 23, -14, 13, -8, 19, 5, 10, 8, 14, 19, 4, 23,
    ],
    colors: ["#e4d0e4"],
    light: 1.35,
    outer: 4.5,
    painted: {
      deep: "#6a58d0",
      high: "#fffdf0",
      round: 12,
      strokes: [line([1, 26, -7, 6, 3, -22], 4.5, { paint: "#b86a1c" })],
    },
  },
  {
    points: limb([1, 20, 2, 26, 1, 33], [2.6, 2.4, 1.6]),
    colors: ["#f0b83c"],
    light: 1.4,
    outer: 3,
    painted: {},
  },
]

/** One honk: it opens to the right, as a mouth does. */
const honk: Glass = [
  [-34, 22],
  [-6, 38],
  [24, 54],
].map(([x, r], i) => {
  const bow = [
    x - r * 0.35,
    -r,
    x + r * 0.42,
    -r * 0.55,
    x + r * 0.62,
    0,
    x + r * 0.42,
    r * 0.55,
    x - r * 0.35,
    r,
  ]
  return {
    points: limb(bow, [3, 9, 11, 9, 3]),
    colors: [["#ffe07a", "#ffc03a", "#f8a02e"][i]],
    light: 1.5,
    outer: 4.5,
    painted: {
      deep: "#c0501e",
      high: "#fffbd4",
      round: 10,
      strokes: [line(bow, 5, { paint: "#fff6c0" })],
    },
  }
})

const createShotView: Readonly<Record<ShotLook, (glow: string) => ShotView>> = {
  ...atticShots,
  ...championShots,
  ...realmShots,
  ...roofShots,
  ...insomniarchShots,
  ...dishShots,
  ...weedShots,
  ...willShots,
  candle: candleShot,
  pin: pinShot,
  tome: tomeShot,
  ...gearShots,
  ...againShots,
  ...hoardShots,
  bell(glow) {
    const inner = shotGlass(lostBell, glow)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        // It skids along on its brim, leans back while it is fast, and rattles.
        const lean = -shot.vx * 0.012 + Math.sin(age * 0.45) * 0.06
        inner.rotation = lean
        // One end of its brim is on the floor.
        inner.y = shot.height / 2 - Math.abs(Math.sin(lean)) * BRIM - 4
        inner.scale.set(BELL_SCALE)
      },
    }
  },
  knell(glow) {
    const waves = [0, 1, 2].map(() => shotGlass(knell, glow))
    const view = new Container({ children: waves })
    return {
      view,
      draw(shot, age) {
        waves.forEach((one, i) => {
          const part = Math.max(0, Math.min(1, (age - i * 4) / RINGING_STEPS))
          one.scale.set((shot.height / 2 / KNELL_REACH) * (1 - (1 - part) ** 2))
          one.rotation = i * 0.3 + age * 0.02
          one.alpha = part && 1 - Math.max(0, age / (shot.lasts ?? 18) - 0.6)
        })
      },
    }
  },
  blot(glow) {
    const view = shotGlass(blot, glow)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        const wobble = Math.sin(age * 0.6) * 0.1
        view.scale.set(SCALE * (1 + wobble), SCALE * (1 - wobble))
      },
    }
  },
  charm(glow) {
    const view = shotGlass(charm, glow)
    return {
      view,
      draw(shot, age) {
        const left = shot.lasts ? (shot.lasts - age) / 8 : 1
        view.alpha = Math.max(0, Math.min(1, left))
        const wide = Math.min(1, 0.5 + age / 8)
        view.rotation = Math.atan2(shot.vy, shot.vx)
        view.scale.set(wide, 0.7 + Math.min(0.3, age / 30))
      },
    }
  },
  chip(glow) {
    const view = shotGlass(chip, glow)
    return {
      view,
      draw(shot, age) {
        view.rotation = age * 0.16 * Math.sign(shot.vx || 1)
        view.scale.set(SCALE)
      },
    }
  },
  shard(glow) {
    // It stands still, so it has the edge of what hurts, but not the white heat of what
    // comes at somebody: a wave behind it is seen at once.
    const inner =
      glow === DANGER
        ? new Container({
            children: [createHot(shard).under, createPart(shard).view],
          })
        : shotGlass(shard, glow)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        inner.y = shot.height / 2
        const left = (shot.lasts ?? 1e3) - age
        // It springs up as it lands, and rattles before it falls apart.
        const up = Math.min(1, 0.3 + age / 6)
        inner.scale.set(SCALE, SCALE * up)
        inner.rotation = left < DYING_STEPS ? Math.sin(age * 1.2) * 0.08 : 0
        view.alpha = Math.max(0.3, Math.min(1, left / DYING_STEPS))
      },
    }
  },
  clapper(glow) {
    const view = shotGlass(clapper, glow)
    return {
      view,
      draw(shot, age) {
        // Its chain trails behind it.
        turnAhead(view, shot)
        view.y += Math.sin(age * 0.4) * 2
        view.scale.set(SCALE)
      },
    }
  },
  ounce(glow) {
    const flying = shotGlass(ounce("wide"), glow)
    const lying = createPart(ounce("calm")).view
    const view = new Container({ children: [flying, lying] })
    return {
      view,
      draw(shot, age) {
        const isDown = !!shot.isDown
        flying.visible = !isDown
        lying.visible = isDown
        flying.rotation = age * 0.13 * Math.sign(shot.vx || 1)
        // It is a little too long in the pan, and looks around.
        lying.rotation = Math.sin(age / 14) * 0.08
        const left = (shot.lasts ?? 1e3) - age
        view.alpha = isDown ? Math.max(0, Math.min(1, left / 20)) : 1
      },
    }
  },
  wave(glow) {
    const inner = shotGlass(wave, glow)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        // It rises out of the floor, and rolls.
        const grown = Math.min(1, 0.4 + age / 10)
        const roll = Math.sin(age * 0.5) * 0.08
        inner.y = shot.height / 2
        inner.skew.x = -roll
        inner.scale.set(SCALE * Math.sign(shot.vx), SCALE * grown * (1 + roll))
      },
    }
  },
  puddle(glow) {
    const flames = FLAMES.map(({ x }) => {
      const one = shotGlass(flame, glow)
      one.position.set(x, -8)
      return one
    })
    const inner = new Container({
      children: [shotGlass(pool, glow), ...flames],
    })
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const left = shot.lasts ? (shot.lasts - age) / DYING_STEPS : 1
        const big = Math.max(0.25, Math.min(1, age / 8, left))
        inner.y = shot.height / 2 - 2
        inner.scale.set(SCALE * (0.4 + 0.6 * big), SCALE)
        flames.forEach((one, i) => {
          const flicker = Math.sin(age / 4 + i * 2.2 + shot.x) * 0.14
          one.scale.set(
            0.7 + 0.3 * big - flicker * 0.5,
            (FLAMES[i].tall + flicker) * big * 1.05,
          )
          one.rotation = Math.sin(age / 7 + i * 1.7) * 0.12
        })
      },
    }
  },
  flame(glow) {
    const inner = shotGlass(kindFlame, glow)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const left = shot.lasts ? (shot.lasts - age) / DYING_STEPS : 1
        const big = Math.max(0.2, Math.min(1, age / 6, left))
        const flicker = Math.sin(age / 4 + shot.x) * 0.12
        inner.y = shot.height / 2 - 2
        inner.scale.set(big * (1 - flicker * 0.5), big * (1 + flicker))
        inner.rotation = Math.sin(age / 7 + shot.x) * 0.1
      },
    }
  },
  quill(glow) {
    const view = shotGlass(quill, glow)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        view.scale.set(SCALE, SCALE * (1 + Math.sin(age * 0.9) * 0.14))
      },
    }
  },
  pillow(glow) {
    const view = shotGlass(pillow, glow)
    const [under, , core] = view.children
    return {
      view,
      draw(shot, age) {
        // One that lies there is no danger, and breathes.
        under.visible = !shot.isDown
        if (core) core.visible = !shot.isDown
        if (shot.isDown) {
          const breath = Math.sin(age * 0.09 + shot.x) * 0.03
          view.rotation = 0
          view.scale.set(SCALE * (1.1 - breath), SCALE * (0.82 + breath))
          return
        }
        // The faster it falls, the longer it gets.
        const long = Math.min(0.16, shot.vy * 0.009)
        const wobble = Math.sin(age * 0.45) * 0.05
        view.rotation = Math.sin(shot.x + age * 0.12) * 0.16
        view.scale.set(SCALE * (1 - long + wobble), SCALE * (1 + long - wobble))
      },
    }
  },
  mothball(glow) {
    const view = shotGlass(mothball, glow)
    return {
      view,
      draw(shot, age) {
        view.rotation = age * (shot.vx === 0 ? 0.05 : Math.sign(shot.vx) * 0.13)
        view.scale.set(SCALE)
      },
    }
  },
  button(glow) {
    const view = shotGlass(button, glow)
    return {
      view,
      draw(shot, age) {
        // It trembles once the thread is pulled, and spins as it goes.
        const isPulled = shot.vx !== 0 || shot.vy !== 0
        const isGoing = age > (shot.waits ?? 0)
        const shake = isPulled && !isGoing ? Math.sin(age * 2.2) * 0.12 : 0
        view.rotation = isGoing ? age * 0.4 : Math.sin(age * 0.12) * 0.2
        view.scale.set(SCALE * (Math.min(1, age / 5) + shake))
      },
    }
  },
  down(glow) {
    const view = shotGlass(tuft, glow)
    return {
      view,
      draw(shot, age) {
        view.rotation = Math.sin(shot.x + age * 0.11) * 0.5
        view.scale.set(SCALE)
      },
    }
  },
  honk(glow) {
    const inner = shotGlass(honk, glow)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const swell = Math.min(1, 0.5 + age / 12) + Math.sin(age * 0.7) * 0.07
        inner.scale.set(
          SCALE * Math.sign(shot.vx) * swell,
          SCALE * (2 - swell) * Math.min(1, 0.4 + age / 8),
        )
      },
    }
  },
  groan(glow) {
    const inner = shotGlass(groan, glow)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const roll = Math.sin(age * 0.5) * 0.08
        const grown = grownBy(shot, age)
        inner.y = shot.height / 2
        inner.scale.set(
          SCALE * 0.9 * Math.sign(shot.vx) * grown,
          SCALE * 0.86 * grown * (1 + roll),
        )
      },
    }
  },
  squeal(glow) {
    const view = shotGlass(squeal, glow)
    return {
      view,
      draw(shot, age) {
        const grown = grownBy(shot, age)
        const shrill = Math.sin(age * 1.7) * 0.1
        view.scale.set(
          SCALE * 0.95 * Math.sign(shot.vx) * grown,
          SCALE * 0.95 * grown * (1 + shrill),
        )
      },
    }
  },
  puff(glow) {
    const view = shotGlass(puff, glow)
    return {
      view,
      draw({ vx }, age) {
        const wobble = Math.sin(age * 0.35) * 0.07
        const grown = Math.min(1, 0.4 + age / 12)
        view.rotation = Math.sin(age * 0.2) * 0.16
        view.scale.set(
          SCALE * grown * (1 + wobble) * (Math.sign(vx) || 1),
          SCALE * grown * (1 - wobble),
        )
      },
    }
  },
  quaver(glow) {
    const note = shotGlass(quaver, glow)
    const thread = new Graphics()
      .rect(-1.5, -200, 3, 200)
      .fill({ color: "#ffe9c9", alpha: 0.7 })
    const way = new Graphics()
      .rect(-22, 0, 44, FAR_DOWN)
      .fill({ color: glow, alpha: 0.1 })
      .rect(-2, 0, 4, FAR_DOWN)
      .fill({ color: glow, alpha: 0.55 })
    const view = new Container({ children: [way, thread, note] })
    return {
      view,
      draw({ waits = 0, y, height, endsAt = FLOOR }, age) {
        const left = waits - age
        const isHanging = left > 0
        way.visible = isHanging
        thread.visible = isHanging
        // It ends at the floor, or on what is held over it.
        way.scale.y = (endsAt - y + height / 2) / FAR_DOWN
        // It is coming when it shivers.
        const isComing = left < SHIVER_STEPS
        way.alpha = Math.min(1, age / 10) * (isComing ? 1 : 0.6)
        const swing = Math.sin(age * 0.12 + waits) * 0.12
        note.rotation = isHanging
          ? isComing
            ? Math.sin(age * 1.8) * 0.14
            : swing
          : 0
        const grown = Math.min(1, age / 8)
        note.scale.set(SCALE * grown, SCALE * grown * (isHanging ? 1 : 1.12))
      },
    }
  },
  soup(glow) {
    const view = shotGlass(soup, glow)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        const wobble = Math.sin(age * 0.7) * 0.12
        view.scale.set(SCALE * (1 + wobble), SCALE * (1 - wobble))
      },
    }
  },
  spark(glow) {
    const view = shotGlass(spark, glow)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        view.scale.set(SCALE * 1.15, SCALE * (0.9 + 0.3 * Math.sin(age * 1.9)))
      },
    }
  },
  china(glow) {
    const view = shotGlass(china, glow)
    return {
      view,
      draw(shot, age) {
        view.rotation = age * 0.3 * (Math.sign(shot.vx) || 1)
        view.scale.set(SCALE)
      },
    }
  },
  firefly(glow) {
    const wings = [createPart(wing).view, createPart(wing).view]
    const view = new Container({
      children: [wings[0], shotGlass(firefly, glow), wings[1]],
    })
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        const isBack = Math.cos(view.rotation) < 0
        view.scale.set(SCALE, isBack ? -SCALE : SCALE)
        wings.forEach((one, i) => {
          one.position.set(-2, -8)
          one.rotation = Math.sin(age * 1.4 + i) * 0.6 - i * 0.4
        })
      },
    }
  },
}

/** All that flies or burns, cut from glass. */
export const createShotsView = (): ShotsView => {
  const glowing = [
    lostBell,
    knell,
    blot,
    candleGlass,
    charm,
    chip,
    clapper,
    shard,
    wave,
    flame,
    kindFlame,
    firefly,
    soup,
    groan,
    squeal,
    puff,
    quaver,
    quill,
    pillow,
    tuft,
    button,
    mothball,
    honk,
    ounce("wide"),
    spark,
    china,
  ]
  preloadGlass([
    ...glowing,
    pool,
    wing,
    ...atticShotGlass,
    ...tomeGlass,
    ...championShotGlass,
    ...realmShotGlass,
    ...roofShotGlass,
    ...insomniarchShotGlass,
    ...dishGlass,
    ...weedGlass,
    ...willShotGlass,
    ...gearShotGlass,
    ...againShotGlass,
    ...hoardShotGlass,
  ])
  preloadHalos([
    ...glowing,
    ...againShotHalos,
    ...atticShotGlass,
    ...tomeGlass,
    ...weedGlass,
    ...willShotGlass,
    ...hoardShotGlass,
    ...insomniarchShotGlass,
  ])
  const view = new Container()
  const burning = new Container()
  const trails = createTrails()
  const marks = createEdgeMarks()
  const warnings = createWarnings()
  const hot = new Container({
    children: [warnings.view, trails.view, burning, marks.view],
  })
  const views = new Map<Shot, ShotView & { isFriendly: boolean }>()
  /** What has just hit the hero stays where it did, for so many steps more. */
  let guilty: { shot: Shot; steps: number; room: Room } | null = null

  return {
    view,
    hot,
    step({ rooms, at }) {
      if (guilty) guilty.steps -= 1
      if (guilty && (guilty.steps <= 0 || guilty.room !== rooms[at]))
        guilty = null
    },
    blame(run, { shot: look }) {
      guilty = null
      const me = middleOf(run.hero)
      const far = ({ x, y, height }: Shot) =>
        Math.hypot(x - me.x, y - height / 2 - me.y)
      const [shot] = [...views.keys()]
        .filter((one) => one.look === look && !one.isFriendly)
        .sort((a, b) => far(a) - far(b))
      if (!shot) return null
      guilty = { shot, steps: SHOWN_STEPS, room: run.rooms[run.at] }
      return shot
    },
    draw(run, alpha, seen) {
      const isOver = guilty && !run.shots.includes(guilty.shot)
      const shots = isOver && guilty ? [...run.shots, guilty.shot] : run.shots
      for (const [shot, shown] of views) {
        // One that was turned back is a danger no more, and looks so.
        const isSame = shot.isFriendly === shown.isFriendly
        if (isSame && shots.includes(shot)) continue
        shown.view.parent?.destroy({ children: true })
        views.delete(shot)
      }
      for (const shot of shots) {
        let shown = views.get(shot)
        if (!shown) {
          const { isFriendly, look } = shot
          const glow = isFriendly ? (SENT[look] ?? TURNED) : DANGER
          shown = { ...createShotView[look](glow), isFriendly }
          views.set(shot, shown)
        }
        // All that hurts is before whatever is ours.
        const place = canHurt(shot) ? burning : view
        const held = shown.view.parent
        if (held?.parent !== place) {
          const holder = new Container()
          const big = canHurt(shot) ? (BIGGER[shot.look] ?? 1) : 1
          holder.scale.set(big)
          holder.addChild(shown.view)
          place.addChild(holder)
          held?.destroy()
        }
        const part = isOver && shot === guilty?.shot ? 1 : alpha
        const { x, y } = placeOf(shot, part)
        shown.view.parent?.position.set(x, y - shot.height / 2)
        shown.view.position.set(0, 0)
        shown.draw(shot, shot.age + part)
      }
      const dangers = shots.filter(canHurt)
      trails.draw(dangers, alpha)
      // What has hit already comes down nowhere.
      warnings.draw(run.shots.filter(canHurt), run)
      if (seen) marks.draw(dangers, run, seen)
    },
  }
}
