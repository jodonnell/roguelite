import { describe, expect, it } from "vitest"
import { glassOf, type Pane, panesOf, rimOf } from "@/src/draw/hud/mapShape"

const at = (...places: [column: number, row: number][]) =>
  places.map(([column, row]) => ({ column, row }))
const SHAPES = {
  one: at([0, 0]),
  hall: at([0, 0], [1, 0], [2, 0]),
  well: at([0, 0], [0, 1]),
  L: at([0, 0], [0, 1], [1, 1]),
  T: at([0, 0], [1, 0], [2, 0], [1, 1]),
  block: at([0, 0], [1, 0], [0, 1], [1, 1]),
  ring: at([0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]),
}
const areaOf = (panes: readonly Pane[]) =>
  panes.reduce((sum, { width, height }) => sum + width * height, 0)
const isOver = (a: Pane, b: Pane) =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height
const isWithin = (panes: readonly Pane[], x: number, y: number) =>
  panes.some((one) => isOver(one, { x, y, width: 0.01, height: 0.01 }))

describe.each(Object.entries(SHAPES))("a room like this: %s", (_, screens) => {
  const panes = panesOf(screens)

  it("is laid of panes that never lie over each other, in glass too", () => {
    for (const all of [panes, glassOf(screens)]) {
      all.forEach((one, i) =>
        all.slice(i + 1).forEach((two) => expect(isOver(one, two)).toBe(false)),
      )
      expect(areaOf(all)).toBe(areaOf(panes))
    }
  })

  it("has a rim all along its edge, and only there", () => {
    const WIDE = 4
    const rim = rimOf(screens, WIDE)
    for (let x = -1; x < 200; x += 2) {
      for (let y = -1; y < 160; y += 2) {
        const isNearEdge = [-WIDE, 0, WIDE].some((right) =>
          [-WIDE, 0, WIDE].some(
            (down) => !isWithin(panes, x + right, y + down),
          ),
        )
        const wanted = isWithin(panes, x, y) && isNearEdge
        if (isWithin(rim, x, y) !== wanted) expect([x, y]).toBe(wanted)
      }
    }
  })
})
