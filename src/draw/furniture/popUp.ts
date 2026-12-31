import { Container, Graphics } from "pixi.js"
import { CASTLE, standing, TABS, WOOD } from "@/src/sim/furniture/popUp"
import { CELL } from "@/src/sim/grid"
import { createPart } from "../glass/part"
import type { Glass, Shape } from "../glass/paintPart"
import { INK } from "../look"
import { box, oval } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

type Scene = typeof WOOD

const LEAVES = [
  ["#2f8a72", "#3a9a7c", "#2a7c6c"],
  ["#4a9a5a", "#5aa862", "#3f8c56"],
  ["#2f7a8a", "#3a8a98", "#2a6c7e"],
] as const
const WALLS = [
  ["#9a86c8", "#8a76bc", "#a894d4"],
  ["#c08ab8", "#b07aac", "#cc98c2"],
  ["#7a94cc", "#6a84c0", "#8aa2d6"],
] as const

/** A tree of cut paper, flat at the top. Its foot is at 0. */
const tree = (wide: number, high: number, which: number): Glass => {
  const half = wide / 2
  const colors = LEAVES[which % LEAVES.length]
  // Crowns in rounds, each before the one above it.
  const rounds = Math.max(1, Math.round(high / 190))
  const crown = (round: number): Shape => {
    const top = -high + 8 + round * 104
    const out = half * (1 - round * 0.13)
    const teeth = 5
    const hem = Array.from({ length: teeth * 2 + 1 }, (_, i) => [
      out - (i / (teeth * 2)) * out * 2,
      top + 92 + (i % 2 ? 26 : 0),
    ]).flat()
    return {
      points: [-out * 0.94, top, out * 0.94, top, ...hem],
      colors,
      isSharp: true,
      light: 0.62 - round * 0.05,
      outer: 5.5,
      cut: (x) => Math.floor((x + half) / 44) + round * 9,
    }
  }
  return [
    {
      points: [-22, 0, -13, -high + 40, 13, -high + 40, 22, 0],
      colors: ["#8a5a4a", "#7a4c40", "#96644e"],
      isSharp: true,
      light: 0.6,
      outer: 5.5,
      cut: (_, y) => Math.floor(-y / 62),
    },
    ...Array.from({ length: rounds }, (_, i) => crown(rounds - 1 - i)),
    lip(-half, half, -high + 1),
  ]
}

/** A tower of cut paper, with a window that is lit. */
const tower = (wide: number, high: number, which: number): Glass => {
  const half = wide / 2
  const body = half - 34
  const colors = WALLS[which % WALLS.length]
  const windows = Math.max(1, Math.floor((high - 120) / 170))
  const corbels = Array.from({ length: 9 }, (_, i) => [
    half - 6 - (i / 8) * (half - 6) * 2,
    -high + (i % 2 ? 62 : 44),
  ]).flat()
  return [
    {
      points: box(-body, -high + 30, body * 2, high - 30),
      colors,
      isSharp: true,
      light: 0.52,
      outer: 5.5,
      cut: (x, y) => {
        const course = Math.floor(-y / 50)
        return course * 7 + Math.floor((x + body + (course % 2) * 32) / 64)
      },
    },
    ...Array.from({ length: windows }, (_, i): Shape => {
      const y = -high + 170 + i * 170
      return {
        points: [-17, y, -17, y - 40, 0, y - 60, 17, y - 40, 17, y],
        colors: ["#ffd27a", "#ffc05a"],
        isSharp: true,
        light: 0.8,
        outer: 5,
        cut: (x) => (x < 0 ? 0 : 1),
      }
    }),
    {
      points: [-half + 6, -high + 8, half - 6, -high + 8, ...corbels],
      colors: [colors[2], colors[0]],
      isSharp: true,
      light: 0.62,
      outer: 5.5,
      cut: (x) => Math.floor((x + half) / 40),
    },
    lip(-half, half, -high + 1),
  ]
}
const treeOf = WOOD.map(({ wide, high }, i) =>
  tree(wide * CELL, high * CELL, i),
)
const towerOf = CASTLE.map(({ wide, high }, i) =>
  tower(wide * CELL, high * CELL, i),
)
/** A ribbon that sticks out of the page, with a ring to pull. Its foot is at 0. */
const tab: Glass = [
  {
    points: [-18, 0, -18, -52, 18, -52, 18, 0],
    colors: ["#3fc0b0", "#58d0be"],
    isSharp: true,
    light: 0.86,
    outer: 5,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  { points: oval(0, -64, 24), colors: ["#ffe08a"], light: 1, outer: 6 },
  { points: oval(0, -64, 10), colors: ["#2a2050"], light: 0.3, outer: 4 },
]

export const popUp: FurnitureLook = {
  glasses: [tab, ...treeOf, ...towerOf],
  create(piece) {
    const creases = new Graphics()
    const view = new Container<Container>({ children: [creases] })
    const stand = (scene: Scene, glasses: readonly Glass[]) =>
      scene.map(({ at }, i) => {
        const part = createPart(glasses[i]).view
        part.position.set(piece.x + at * CELL, piece.y)
        view.addChild(part)
        return part
      })
    const trees = stand(WOOD, treeOf)
    const towers = stand(CASTLE, towerOf)
    const tabs = TABS.map((at) => {
      const part = createPart(tab).view
      part.position.set(piece.x + at * CELL, piece.y)
      view.addChild(part)
      return part
    })
    /** Paper leans over to its side as it folds. */
    const fold = (parts: readonly Container[], up: number) => {
      parts.forEach((part, i) => {
        part.visible = up > 0
        part.scale.y = Math.max(0.01, up)
        part.skew.x = (1 - up) * (i % 2 ? 0.5 : -0.5)
      })
    }
    return {
      view,
      draw(run, alpha) {
        const now = standing({ ...piece, steps: piece.steps + alpha })
        fold(trees, now.wood)
        fold(towers, now.castle)
        const time = run.step + alpha
        tabs.forEach((part, i) => {
          const isResting = !piece.state.startsWith("to")
          part.scale.y = isResting ? 1 + Math.sin(time * 0.06 + i) * 0.05 : 0.7
        })
        // The flaps of paper on which it all stands up.
        creases.clear()
        for (const [scene, up] of [
          [WOOD, now.wood],
          [CASTLE, now.castle],
        ] as const) {
          for (const { at, wide } of scene) {
            if (up === 0) continue
            const x = piece.x + at * CELL
            const half = (wide / 2) * CELL * 0.8
            creases
              .poly([
                x - half,
                piece.y,
                x,
                piece.y - 26 * up,
                x + half,
                piece.y,
              ])
              .fill("#c8bca0")
              .stroke({ color: INK, width: 4, join: "round" })
          }
        }
      },
    }
  },
}
