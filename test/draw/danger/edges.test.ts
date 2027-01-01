import { describe, expect, it } from "vitest"
import { comingFrom, throwerAt } from "@/src/draw/danger/edges"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { launch, type Shot } from "@/src/sim/shots"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun } from "../../sim/play"

const SEEN = { x: 1000, y: 0, scale: 1 }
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

describe("the mark of who throws from out of the picture", () => {
  const winding = (kind: "sloshpot" | "biter", x: number) => ({
    ...createFoe(kind, 1, x, HERO.y),
    mood: "windup" as const,
  })

  it("is there as soon as it winds up, on its side", () => {
    const mark = throwerAt(winding("sloshpot", SEEN.x - 200), SEEN, HERO)
    expect(mark?.x).toBeLessThan(HERO.x)
  })

  it("isn't there for who is seen, or has to come near first", () => {
    const seen = winding("sloshpot", SEEN.x + 50)
    expect(throwerAt(seen, SEEN, HERO)).toBeNull()
    const biter = winding("biter", SEEN.x - 200)
    expect(throwerAt(biter, SEEN, HERO)).toBeNull()
  })
})
