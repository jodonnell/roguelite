import { AIR_COLUMNS, AIR_ROWS } from "@/src/draw/glass/paint"
import { createGlow } from "@/src/draw/pages/glow"
import type { PaintedPlate } from "@/src/draw/pages/paintPlate"

const NEAR = 1
const FAR = 2
const OTHER = 3
const LONG = 30

/** Two panes in a group, near to 0, 0 and far from it, and one in another. */
const plate: PaintedPlate = {
  glass: new Uint8Array(),
  detail: new Uint8Array(),
  count: 4,
  paneX: Float32Array.of(0, 0, 2000, 0),
  paneY: Float32Array.of(0, 0, 0, 0),
  unlit: Float32Array.of(0, 0.2, 0.2, 0.2),
  chance: Float32Array.of(0, 0, 0, 0),
  shine: new Float32Array(AIR_COLUMNS * AIR_ROWS * 3),
  shinePane: new Uint16Array(AIR_COLUMNS * AIR_ROWS),
  clear: new Float32Array(AIR_COLUMNS * AIR_ROWS),
  sun: { x: 0, y: -500 },
  airColumns: AIR_COLUMNS,
  pieces: null,
  groups: ["pair", "other"],
  groupOf: Uint16Array.of(0, 0, 0, 1),
}
const create = () => {
  const glow = createGlow(plate)
  const run = (seconds: number) => {
    for (let i = 0; i < seconds * 60; i += 1) glow.step(1 / 60)
  }
  const litOf = (pane: number) => glow.panes[pane * 4]
  const flashOf = (pane: number) => glow.panes[pane * 4 + 1]
  return { glow, run, litOf, flashOf }
}

describe("the light in the panes of a page", () => {
  it("is brought to a group, and to no other", () => {
    const { glow, run, litOf } = create()
    glow.turn("pair", 1)
    run(LONG)
    expect(litOf(NEAR)).toBe(255)
    expect(litOf(FAR)).toBe(255)
    expect(litOf(OTHER)).toBe(0)
    glow.turn("pair", 0)
    run(LONG)
    expect(litOf(NEAR)).toBe(0)
  })

  it("runs from a place to those that are farther away", () => {
    const { glow, run, litOf } = create()
    glow.turn("pair", 1, { from: { x: 0, y: 0 }, speed: 500 })
    run(1)
    expect(litOf(NEAR)).toBe(255)
    expect(litOf(FAR)).toBe(0)
    run(LONG)
    expect(litOf(FAR)).toBe(255)
  })

  it("flashes for a moment", () => {
    const { glow, run, litOf, flashOf } = create()
    glow.flash("pair")
    run(0.1)
    expect(flashOf(NEAR)).toBeGreaterThan(100)
    run(LONG)
    expect(flashOf(NEAR)).toBe(0)
    expect(litOf(NEAR)).toBe(0)
  })

  it("says when nothing changes any more", () => {
    const { glow, run } = create()
    glow.turn("pair", 1)
    expect(glow.step(0.01)).toBe(true)
    run(LONG)
    expect(glow.step(0.01)).toBe(false)
  })
})
