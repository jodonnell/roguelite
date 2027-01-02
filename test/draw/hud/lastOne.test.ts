import { describe, expect, it } from "vitest"
import { angleTo, edgeTowards, missedIn } from "@/src/draw/hud/lastOne"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { CELL } from "@/src/sim/grid"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun } from "../../sim/play"

/** The hero in the middle of the picture, and foes so far from it to the right. */
const withFoesAt = (...far: readonly number[]) => {
  const run = newRun({ seed: 1 })
  const { hero } = run
  run.rooms[run.at].foes = far.map((x, id) =>
    createFoe("lonesole", id, hero.x + x, hero.y),
  )
  const seen = {
    x: hero.x - STAGE_WIDTH / 2,
    y: hero.y - STAGE_HEIGHT / 2,
    scale: 1,
  }
  return { run, seen }
}

describe("the pane that points to whom one doesn't see", () => {
  it("tells of the nearest", () => {
    const { run, seen } = withFoesAt(3 * STAGE_WIDTH, -STAGE_WIDTH)
    expect(missedIn(run, seen)).toBe(run.rooms[run.at].foes[1])
  })

  it("tells of nobody while there is one in the picture", () => {
    const { run, seen } = withFoesAt(3 * STAGE_WIDTH, 4 * CELL)
    expect(missedIn(run, seen)).toBeNull()
  })

  it("tells of nobody when all are gone", () => {
    const { run, seen } = withFoesAt()
    expect(missedIn(run, seen)).toBeNull()
  })

  it("points around a wall, and not at it", () => {
    const { run } = withFoesAt()
    const { hero, rooms, at } = run
    const [wide, high] = [20, 20]
    // A wall in the middle, which is open only at the top.
    rooms[at].grid = Array.from({ length: high }, (_, row) =>
      Array.from({ length: wide }, (_, column) =>
        row === 0 ||
        row === high - 1 ||
        column === 0 ||
        column === wide - 1 ||
        (column === 10 && row > 3)
          ? ("solid" as const)
          : ("empty" as const),
      ),
    )
    Object.assign(hero, { x: 8.5 * CELL, y: 18 * CELL })
    const foe = createFoe("lonesole", 1, 14 * CELL, 18 * CELL)
    expect(Math.sin(angleTo(run, foe))).toBeLessThan(-0.9)
  })

  it("is all in the picture, whichever way it points", () => {
    const { run, seen } = withFoesAt()
    for (let angle = 0; angle < 2 * Math.PI; angle += 0.1) {
      const { x, y } = edgeTowards(run, angle, seen)
      expect(x).toBeGreaterThan(0)
      expect(x).toBeLessThan(STAGE_WIDTH)
      expect(y).toBeGreaterThan(0)
      expect(y).toBeLessThan(STAGE_HEIGHT)
    }
  })
})
