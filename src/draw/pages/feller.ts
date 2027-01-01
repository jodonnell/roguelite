import { Container, Matrix } from "pixi.js"
import { glassOf } from "@/src/draw/champions/glassOf"
import {
  createEdges,
  type Edges,
  includeGlass,
  placeOfView,
} from "@/src/draw/foes/edges"
import { createFoeFigure } from "@/src/draw/foes/figure"
import { flameOf, folk } from "@/src/draw/candles/folk"
import { trapLooks } from "@/src/draw/traps/index"
import { furnitureLooks } from "@/src/draw/furniture/index"
import { findLooks } from "@/src/draw/finds/index"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { present } from "@/src/draw/quirks/birthday"
import { stone } from "@/src/draw/quirks/giantSteps"
import { crown } from "@/src/sim/champions/crown"
import type { Feller, HarmfulQuirk } from "@/src/sim/feller"
import { type CandleName, candleOf } from "@/src/sim/candles"
import type { TrapName } from "@/src/sim/traps"
import type { FoeName } from "@/src/sim/foes"
import type { Hat } from "@/src/sim/lucky/luck"
import { createHats, heightOf, placeHat } from "@/src/draw/lucky/hats"
import { headOf } from "@/src/draw/lucky/pose"
import type { FurnitureName } from "@/src/sim/furniture"
import { createFoe } from "@/src/sim/stepFoes"

type Picture = Readonly<{ view: Container; edges: Edges }>
/** One of the glasses that a piece is made of, and where it goes in the picture. */
type Placed = Readonly<{
  glass: number
  x?: number
  y?: number
  turn?: number
  /** Long things are made shorter, as they would be too thin to be seen. */
  wide?: number
  high?: number
}>

/** What is put together of the furniture. Of all else, it is the first glass. */
const PIECES: Partial<Record<FurnitureName, readonly Placed[]>> = {
  chandelier: [
    { glass: 2, x: -44 },
    { glass: 2, x: 44 },
    { glass: 2 },
    { glass: 0, wide: 0.5 },
  ],
  inkNib: [{ glass: 0 }, { glass: 1 }],
  mouseTrap: [
    { glass: 2, x: -20, wide: 1.6 },
    { glass: 0, y: -20, turn: 0.9, wide: 0.6 },
    { glass: 1 },
  ],
  readingPile: [
    { glass: 0, y: 0, wide: 0.4 },
    { glass: 1, x: 8, y: -42, wide: 0.36 },
    { glass: 2, x: -4, y: -84, turn: -0.12, wide: 0.34 },
  ],
  saw: [
    { glass: 0, wide: 0.3 },
    { glass: 1, x: -110 },
    { glass: 2, x: 110 },
  ],
  toyRam: [
    { glass: 2, x: -44, y: -76 },
    { glass: 0 },
    { glass: 1 },
    { glass: 3, x: -32, y: -14 },
    { glass: 3, x: 24, y: -14 },
  ],
  whaleTail: [{ glass: 1, turn: -Math.PI / 2 }],
}

/** The same of the traps. */
const TRAPS: Partial<Record<TrapName, readonly Placed[]>> = {
  choir: [{ glass: 2 }],
  lens: [{ glass: 1 }, { glass: 0 }],
  overboil: [
    { glass: 1, x: -16 },
    { glass: 0, x: 18, y: 6 },
  ],
  proofreader: [{ glass: 1 }],
  quarterhand: [{ glass: 2 }],
  rug: [{ glass: 3 }, { glass: 4 }],
  snapfolio: [
    { glass: 0, turn: -0.6, high: 2 },
    { glass: 1, turn: 0.6, wide: -1, high: 2 },
    { glass: 3 },
  ],
  toaster: [
    { glass: 2, x: -33, y: -44 },
    { glass: 2, x: 33, y: -64 },
    { glass: 0 },
  ],
  tolledfloor: [{ glass: 2 }],
  tomes: [
    { glass: 2, x: -60 },
    { glass: 1, x: -4, turn: 0.22 },
    { glass: 0, x: 56, turn: 0.5 },
  ],
  cuckoo: [{ glass: 2 }],
  express: [{ glass: 2 }],
  mirror: [{ glass: 0 }, { glass: 3 }],
  needle: [{ glass: 4 }],
  usher: [{ glass: 0 }],
  lastword: [{ glass: 0 }],
  hotoven: [{ glass: 0 }],
  snore: [
    { glass: 0 },
    { glass: 1, x: -128, y: -46 },
    { glass: 2, x: -116, y: -94 },
    { glass: 3, x: -104, y: 88 },
    { glass: 4, x: -26, y: 74 },
    { glass: 5, x: -206, y: -178 },
  ],
  upright: [{ glass: 0 }],
  blot: [{ glass: 0 }],
  letters: [{ glass: 0 }, { glass: 1 }],
  yawn: [
    { glass: 2, x: -80 },
    { glass: 2, x: 80, wide: -1 },
  ],
}

/** Three spikes with pale tips. */
const hedge: Glass = [-30, 30, 0].flatMap((x, i) => {
  const tip = i === 2 ? -96 : -74
  const lean = x * 1.3
  const down = tip * 0.6
  const half = 11
  return [
    {
      points: [x - 26, 0, lean, tip, x + 26, 0],
      colors: ["#e8405f", "#f0607a"],
      isSharp: true,
      light: 1.05,
      cut: (px: number) => (px < x ? 0 : 1),
    },
    {
      points: [
        x + (lean - x) * 0.6 - half,
        down,
        lean,
        tip,
        x + (lean - x) * 0.6 + half,
        down,
      ],
      colors: ["#ffe9d0"],
      isSharp: true,
      light: 1.2,
    },
  ]
})

const pictureOfFoe = (by: Extract<Feller, { type: "foe" }>): Picture => {
  const foe = createFoe(by.kind, 0, 0, 0)
  if (by.isChampion) crown(foe)
  // Bosses fall in from above, and this one is there already.
  Object.assign(foe, { facing: 1, y: 0, wasY: 0 })
  const figure = createFoeFigure(glassOf(foe), 0)
  figure.step(foe, false)
  figure.draw(foe, 1)
  return { view: figure.view, edges: figure.edges(false) }
}

const pictureOfGlass = (
  glasses: readonly Glass[],
  placed: readonly Placed[],
): Picture => {
  const view = new Container()
  const edges = createEdges()
  for (const { glass, x = 0, y = 0, turn = 0, wide = 1, high = 1 } of placed) {
    const { view: part } = createPart(glasses[glass])
    part.position.set(x, y)
    part.rotation = turn
    part.scale.set(wide, high)
    includeGlass(edges, glasses[glass], placeOfView(part, new Matrix()))
    view.addChild(part)
  }
  return { view, edges }
}

/** A candle that is lit, and awake. */
const pictureOfCandle = (name: CandleName): Picture => {
  const { body, awake, wicks } = folk[name]
  const flame = flameOf(candleOf(name).flame)
  return pictureOfGlass(
    [body, awake, flame],
    [
      { glass: 0 },
      { glass: 1 },
      ...wicks.map(({ x, y, size }) => ({
        glass: 2,
        x,
        y,
        wide: size,
        high: size,
      })),
    ],
  )
}

/** What lies over the box of a present begins where that ends. */
const LID = -31
const QUIRKS: Record<HarmfulQuirk, readonly Glass[]> = {
  birthday: present,
  giantSteps: [stone],
}

const pictureOf = (by: Feller): Picture => {
  switch (by.type) {
    case "foe":
      return pictureOfFoe(by)
    case "piece": {
      const { glasses } = furnitureLooks[by.kind]
      return pictureOfGlass(glasses, PIECES[by.kind] ?? [{ glass: 0 }])
    }
    case "trap": {
      const { glasses } = trapLooks[by.kind]
      return pictureOfGlass(glasses, TRAPS[by.kind] ?? [{ glass: 0 }])
    }
    case "candle":
      return pictureOfCandle(by.kind)
    case "quirk": {
      const glasses = QUIRKS[by.kind]
      return pictureOfGlass(
        glasses,
        glasses.map((_, glass) => ({ glass, y: glass * LID })),
      )
    }
    case "find":
      return pictureOfGlass([findLooks[by.kind].emblem], [{ glass: 0 }])
    case "spikes":
      return pictureOfGlass([hedge], [{ glass: 0 }])
  }
}

const fitIn = ({ view, edges }: Picture, size: number): Container => {
  const { left, right, top, bottom } = edges
  const scale = size / Math.max(right - left, bottom - top)
  view.scale.set(scale)
  view.position.set(
    (-(left + right) / 2) * scale,
    (-(top + bottom) / 2) * scale,
  )
  return new Container({ children: [view] })
}

/** A picture of who or what felled a ringer, in a square of this size around 0, 0. */
export const createFeller = (by: Feller, size: number): Container =>
  fitIn(pictureOf(by), size)

/** The same of the lucky one, with the hats on that it has. */
export const createLuckyFeller = (
  kind: FoeName,
  hats: readonly Hat[],
  size: number,
): Container => {
  const { view, edges } = pictureOfFoe({ type: "foe", kind, isChampion: false })
  const worn = createHats()
  worn.wear(hats)
  const { x, up, size: wide } = headOf(kind)
  worn.view.children.forEach((hat, i) => placeHat(hat, i, wide))
  worn.view.position.set(x, -up)
  const top = Math.min(edges.top, -up - heightOf(hats.length, wide))
  const all = new Container({ children: [view, worn.view] })
  return fitIn({ view: all, edges: { ...edges, top } }, size)
}
