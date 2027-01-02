import { describe, expect, it } from "vitest"
import { comingFrom, MAP_CORNER, OWN_CORNER } from "@/src/draw/danger/edges"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { CELL, type Grid } from "@/src/sim/grid"
import { launch, type Shot } from "@/src/sim/shots"
import { newRun } from "../../sim/play"

const SEEN = { x: 1000, y: 0, scale: 1 }
/** Far larger than the picture, and with nothing in it. */
const EMPTY: Grid = Array.from({ length: 40 }, () =>
  Array.from({ length: 80 }, () => "empty" as const),
)
/** The same with a wall between the left edge of the picture and what is beyond. */
const WALLED: Grid = EMPTY.map((cells) =>
  cells.map((cell, column) =>
    column === Math.floor(SEEN.x / CELL) - 1 ? "solid" : cell,
  ),
)
const HERO = { x: SEEN.x + 300, y: STAGE_HEIGHT / 2 }

const shotAt = (place: Partial<Shot>): Shot => {
  const run = newRun()
  launch(run, {
    look: "blot",
    size: 26,
    damage: 5,
    gravity: 0,
    x: SEEN.x - 200,
    y: HERO.y,
    vx: 12,
    vy: 0,
    ...place,
  })
  return run.shots[0]
}

describe("the mark of what is about to fly into the picture", () => {
  it("is at the edge that it comes over, and points the way it goes", () => {
    const mark = comingFrom(shotAt({}), SEEN, HERO)
    expect(mark?.x).toBeGreaterThan(SEEN.x)
    expect(mark?.x).toBeLessThan(HERO.x)
    expect(mark?.angle).toBeCloseTo(0)
  })

  it("is there for what falls in from above", () => {
    const falling = { x: HERO.x, y: -100, vx: 0, vy: 4, gravity: 0.5 }
    const mark = comingFrom(shotAt(falling), SEEN, HERO)
    expect(mark?.y).toBeLessThan(STAGE_HEIGHT / 4)
    expect(mark?.angle).toBeCloseTo(Math.PI / 2)
  })

  it("is there for what crosses the whole picture to the hero", () => {
    const across = { x: SEEN.x + STAGE_WIDTH + 200, vx: -12 }
    const mark = comingFrom(shotAt(across), SEEN, HERO)
    expect(mark?.x).toBeGreaterThan(HERO.x)
  })

  it("isn't there for what is seen already, flies away or stays far off", () => {
    expect(comingFrom(shotAt({ x: HERO.x + 200 }), SEEN, HERO)).toBeNull()
    expect(comingFrom(shotAt({ vx: -12 }), SEEN, HERO)).toBeNull()
    const far = { x: SEEN.x + STAGE_WIDTH + 100, vx: -2 }
    expect(comingFrom(shotAt(far), SEEN, HERO)).toBeNull()
  })
})

describe("a mark in a corner", () => {
  /** In pixels of the picture. */
  const markOf = (place: Partial<Shot>, hero: typeof HERO) => {
    const mark = comingFrom(shotAt(place), SEEN, hero)
    if (!mark) throw new Error("There is no mark")
    return { x: mark.x - SEEN.x, y: mark.y - SEEN.y }
  }
  const high = 150
  const atTop = { x: SEEN.x + 200, y: 100 }

  it("is beside the health and the map, and not under them, on its own edge", () => {
    const fromLeft = markOf({ y: high }, { ...atTop, y: high })
    expect(fromLeft.x).toBeLessThan(100)
    expect(fromLeft.y).toBeGreaterThan(OWN_CORNER.bottom)
    const falls = { x: atTop.x, y: -100, vx: 0, vy: 6 }
    const fromAbove = markOf(falls, atTop)
    expect(fromAbove.y).toBeLessThan(100)
    expect(fromAbove.x).toBeGreaterThan(OWN_CORNER.right)
    const right = { x: SEEN.x + STAGE_WIDTH - 200, y: 100 }
    const atMap = markOf({ ...falls, x: right.x }, right)
    expect(atMap.y).toBeLessThan(100)
    expect(atMap.x).toBeLessThan(MAP_CORNER.left)
  })
})

describe("the mark of what can't come in", () => {
  it("isn't there for what bursts on a wall first", () => {
    expect(comingFrom(shotAt({}), SEEN, HERO, EMPTY)).not.toBeNull()
    expect(comingFrom(shotAt({}), SEEN, HERO, WALLED)).toBeNull()
  })

  it("isn't there for what goes out first", () => {
    expect(comingFrom(shotAt({ lasts: 5 }), SEEN, HERO, EMPTY)).toBeNull()
  })

  it("is there for what the wind carries in", () => {
    const blown = shotAt({ vx: 0, drift: 0.5 })
    expect(comingFrom(blown, SEEN, HERO, EMPTY)).not.toBeNull()
  })
})
