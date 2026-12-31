import { Container, Matrix } from "pixi.js"
import { glassOf } from "@/src/draw/champions/glassOf"
import {
  createEdges,
  type Edges,
  includeGlass,
  placeOfView,
} from "@/src/draw/foes/edges"
import { createFoeFigure } from "@/src/draw/foes/figure"
import { furnitureLooks } from "@/src/draw/furniture/index"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { crown } from "@/src/sim/champions/crown"
import type { Feller } from "@/src/sim/feller"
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
  whaleTail: [{ glass: 1, turn: -Math.PI / 2 }],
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
  for (const { glass, x = 0, y = 0, turn = 0, wide = 1 } of placed) {
    const { view: part } = createPart(glasses[glass])
    part.position.set(x, y)
    part.rotation = turn
    part.scale.set(wide, 1)
    includeGlass(edges, glasses[glass], placeOfView(part, new Matrix()))
    view.addChild(part)
  }
  return { view, edges }
}

const pictureOf = (by: Feller): Picture => {
  switch (by.type) {
    case "foe":
      return pictureOfFoe(by)
    case "piece": {
      const { glasses } = furnitureLooks[by.kind]
      return pictureOfGlass(glasses, PIECES[by.kind] ?? [{ glass: 0 }])
    }
    case "spikes":
      return pictureOfGlass([hedge], [{ glass: 0 }])
  }
}

/** A picture of who or what felled an heir, in a square of this size around 0, 0. */
export const createFeller = (by: Feller, size: number): Container => {
  const { view, edges } = pictureOf(by)
  const { left, right, top, bottom } = edges
  const scale = size / Math.max(right - left, bottom - top)
  view.scale.set(scale)
  view.position.set(
    (-(left + right) / 2) * scale,
    (-(top + bottom) / 2) * scale,
  )
  return new Container({ children: [view] })
}
