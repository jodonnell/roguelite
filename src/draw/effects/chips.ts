import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { madeOf, type Matter } from "@/src/sim/foes/madeOf"
import type { BitName } from "../sparks/sheet"

/** What a blow knocks out of a foe: bits of what it is made of. */
type Chips = Readonly<{
  bit: BitName
  /** As a part of how many splinters of glass it would be, and how large those are. */
  many: number
  size: number
  life: number
  gravity?: number
  /** What is left of their speed after each step. */
  drag?: number
  /** Else they have the colors of the foe. */
  colors?: readonly string[]
}>

const DOWN = ["#fffaf0", "#ffe9d2", "#ffffff"]
const PAGES = ["#fff8e4", "#ffe6b0", "#fffdf4"]
const SPARKS = ["#fff6c8", "#ffd25a", "#ffffff"]
const CRUMBS = ["#e0a050", "#ffd48a", "#b8763a"]
const SPLINTS = ["#e09a50", "#ffd9a0", "#b87436"]

const CHIPS: Readonly<Record<Matter, Chips>> = {
  bell: { bit: "spark", many: 0.8, size: 0.8, life: 14, gravity: 0.2 },
  cloth: {
    bit: "feather",
    many: 1.1,
    size: 1,
    life: 36,
    gravity: 0.09,
    drag: 0.88,
    colors: DOWN,
  },
  crust: { bit: "crumb", many: 1.5, size: 0.9, life: 26, colors: CRUMBS },
  ghost: {
    bit: "drop",
    many: 0.6,
    size: 0.9,
    life: 24,
    gravity: -0.12,
    drag: 0.9,
  },
  glass: { bit: "splinter", many: 1, size: 1, life: 30 },
  ink: { bit: "drop", many: 1.2, size: 0.9, life: 26 },
  metal: {
    bit: "spark",
    many: 1.1,
    size: 0.9,
    life: 14,
    gravity: 0.25,
    colors: SPARKS,
  },
  paper: {
    bit: "page",
    many: 0.8,
    size: 0.9,
    life: 36,
    gravity: 0.12,
    drag: 0.9,
    colors: PAGES,
  },
  rag: {
    bit: "snip",
    many: 0.7,
    size: 0.9,
    life: 32,
    gravity: 0.2,
    drag: 0.92,
  },
  rubber: { bit: "crumb", many: 0.7, size: 0.8, life: 26 },
  shell: { bit: "splinter", many: 1, size: 0.8, life: 28 },
  stone: { bit: "crumb", many: 1, size: 1.3, life: 26, gravity: 0.9 },
  wax: { bit: "drop", many: 1.1, size: 0.9, life: 26 },
  wood: { bit: "sliver", many: 1, size: 1, life: 26, colors: SPLINTS },
}

export const chipsOf = (
  kind: FoeName,
  splinters: readonly string[],
): Chips & Readonly<{ colors: readonly string[] }> => ({
  colors: splinters,
  ...CHIPS[madeOf(kind)],
})

/** So close by, what flies about makes another foe hard to see. */
const CLOSE = 330
const FEWER = 0.4

/** As a part of the usual: how many chips may fly where others are close. */
export const roomForChips = (
  { x, y }: Readonly<{ x: number; y: number }>,
  others: readonly Foe[],
): number =>
  others.some((foe) => Math.hypot(foe.x - x, foe.y - y) < CLOSE) ? FEWER : 1
