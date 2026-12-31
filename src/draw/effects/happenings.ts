import type { HappeningName } from "@/src/sim/happenings"
import { GOLD, PAPER, WHITE } from "./look"
import type { Shows, Tools } from "./show"

/** The light of each of them. None is red. */
const COLORS: Readonly<Record<HappeningName, readonly string[]>> = {
  movingDay: ["#c98a52", "#ffd9a0", "#7ac8ff"],
  boo: [WHITE, "#cfe0ff", "#b79aff"],
  speakNow: ["#fff8e4", "#c8e8ff", "#ffd45a"],
  theGlove: ["#b79aff", "#fff6e0", "#ffd45a"],
  holdThis: ["#ffd9a0", "#c98a52", "#8ff0d0"],
  pig: ["#ffb0cc", "#ffe0ea", "#ffd45a"],
  dueNow: ["#ffb0cc", "#ffe0ea", "#ffd45a"],
  likeness: ["#7ac8ff", "#ffd45a", "#9be04a"],
  auction: ["#8ab0ff", "#f4f8ff", "#ffd45a"],
  goodHome: ["#cfeaff", WHITE, "#b79aff"],
  whiteFlag: [WHITE, "#fff2b8", "#d8f0ff"],
  seventh: ["#ffe08a", "#ffc8dc", "#fff8e0"],
  oneTurn: ["#c8b4ff", "#ffe0ea", "#ffd45a"],
}

type At = Readonly<{ x: number; y: number }>
type Show = (at: At, tools: Tools, colors: readonly string[]) => void

const breaks: Show = (at, { burst, crack, shakeBy }, colors) => {
  crack(at, { reach: 110, colors, count: 9 })
  burst(at, { count: 22, colors, vy: -6, speed: 11, size: 26, inFront: 6 })
  shakeBy(4)
}
const shines: Show = (at, { ring, glow, burst }, colors) => {
  ring(at, 150, colors)
  glow(at, 230, colors[0])
  burst(at, { count: 10, colors, vy: -6, speed: 7, size: 20 })
}
const puffs: Show = (at, { burst }, colors) =>
  burst(at, { count: 6, colors, vy: -3, speed: 4, size: 15 })

/** What is to be seen beside those who take part, by the words of the rules. */
const WHATS: Readonly<Record<string, Show>> = {
  comes: (at, { dust }) => dust(at, { count: 6, speed: 4, size: 20 }),
  smashed: breaks,
  burst: breaks,
  cake: breaks,
  felled: breaks,
  chipped: puffs,
  clanks: puffs,
  spills: shines,
  lent: shines,
  paid: puffs,
  sold: shines,
  right: puffs,
  key: puffs,
  parried: (at, { crack, glow, burst }, colors) => {
    crack(at, { reach: 130, colors: GOLD, count: 10 })
    glow(at, 260, GOLD[1], 14)
    burst(at, { count: 14, colors, vy: -7, speed: 10, size: 22 })
  },
  touched: puffs,
  boo: (at, { ring }, colors) =>
    ring({ x: at.x, y: at.y - 60 }, 170, colors, 22),
  gavel: (at, { ring }, colors) =>
    ring({ x: at.x, y: at.y - 20 }, 90, colors, 16),
  blown: (at, { burst }) =>
    burst(at, {
      count: 9,
      colors: ["#b9b6e0", "#e6e2ff"],
      vy: -3,
      speed: 2,
      size: 18,
      gravity: -0.04,
    }),
  surrenders: puffs,
  wed: (at, { burst }) =>
    burst(
      { x: at.x, y: at.y - 160 },
      { count: 24, colors: PAPER, vy: -3, speed: 8, size: 13, life: 80 },
    ),
}

const POT = ["#e0935a", "#ffc890", "#8fe07a"]
const GIFTS: Readonly<Record<string, Show>> = {
  comes: (at, { ring, glow, burst }) => {
    for (const reach of [90, 170, 260]) ring(at, reach, PAPER)
    glow(at, 300, GOLD[1])
    burst(at, { count: 16, colors: GOLD, vy: -6, speed: 8, size: 20 })
  },
  breaks: (at, tools) => breaks(at, tools, POT),
  windup: (at, { burst }) =>
    burst(at, { count: 3, colors: POT, vy: 1, speed: 2, size: 12 }),
  pays: (at, tools) => puffs(at, tools, PAPER),
  takes: (at, tools) => puffs(at, tools, COLORS.pig),
  opens: (at, tools) => shines(at, tools, ["#ffb45e", "#ffe0a0"]),
  rattles: (at, tools) => puffs(at, tools, COLORS.holdThis),
  boo: (at, { ring, glow }) => {
    for (const reach of [160, 340, 560]) ring(at, reach, COLORS.boo, 30)
    glow(at, 260, WHITE)
  },
  "comes true": (at, { ring, glow, beams }) => {
    for (const reach of [130, 250, 380]) ring(at, reach, COLORS.seventh, 34)
    glow(at, 400, COLORS.seventh[0], 34)
    beams(at, 340, COLORS.seventh, 40)
  },
  "is there": (at, { dust }) => dust(at, { count: 6, speed: 4, size: 20 }),
}

export const happenings = {
  happening({ x, y, happening, what }, tools) {
    WHATS[what]?.({ x, y }, tools, COLORS[happening])
  },
  gift({ x, y, what }, tools) {
    GIFTS[what]?.({ x, y }, tools, PAPER)
  },
} satisfies Partial<Shows>
