import { describe, expect, it } from "vitest"
import { isLoose, sheetBox } from "@/src/sim/furniture/bedsheet"
import { SCREEN_WIDTH } from "@/src/sim/grid"
import { launch, type ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { strikeFurniture } from "@/src/sim/stepFurniture"
import { atBoss, play, playUntil } from "../play"

/** The two sheets of the drying loft, with nobody there but the hero. */
const loft = () => {
  const run = atBoss("dryingLoft")
  run.rooms[run.at].foes = []
  const [near, far] = run.rooms[run.at].pieces
  return { run, near, far }
}

/** Throws something down on a sheet from above it. */
const drop = (run: Run, look: ShotLook) => {
  const [sheet] = run.rooms[run.at].pieces
  const shape = { size: 40, damage: 10, gravity: 0 }
  launch(run, { look, ...shape, x: sheet.x, y: sheet.y, vx: 0, vy: 9 })
}

describe("a bedsheet on the line", () => {
  it("slides along when it is hit, the way of the blow, and stops", () => {
    const { run, near } = loft()
    const { left, bottom } = sheetBox(near)
    const { x } = near
    Object.assign(run.hero, { x: left - 60, y: bottom + 60, facing: 1 })
    play(run, { attack: true }, 1)
    playUntil(run, () => near.x > x + 60)
    play(run, {}, 200)
    const at = near.x
    play(run, {}, 10)
    expect(near.x).toBeCloseTo(at, 1)
  })

  it("hangs loose for a while after a blow", () => {
    const { run, near } = loft()
    expect(isLoose(near)).toBe(false)
    strikeFurniture(run, sheetBox(near), [])
    expect(isLoose(near)).toBe(true)
    playUntil(run, () => !isLoose(near))
  })

  it("never leaves the line, nor hangs over the other", () => {
    const { run, near, far } = loft()
    for (const way of [1, -1]) {
      for (let i = 0; i < 300; i += 1) {
        near.vx = way * 20
        play(run, {}, 1)
        expect(sheetBox(near).left).toBeGreaterThan(0)
        expect(sheetBox(far).right).toBeLessThan(SCREEN_WIDTH)
        expect(sheetBox(near).right).toBeLessThanOrEqual(sheetBox(far).left + 1)
      }
    }
  })

  it("keeps what is thrown off whoever is under it, until it tears", () => {
    const { run, near } = loft()
    let stopped = 0
    while (near.state === "" && stopped < 50) {
      drop(run, "pillow")
      playUntil(run, ({ shots }) => shots.length === 0)
      expect(run.events.some(({ type }) => type === "burst")).toBe(true)
      stopped += 1
    }
    expect(stopped).toBeGreaterThan(2)
    expect(stopped).toBeLessThan(10)
    // A new one is hung up after a while, and is whole.
    playUntil(run, () => near.state === "", {}, 4000)
    drop(run, "pillow")
    playUntil(run, ({ shots }) => shots.length === 0)
    expect(near.state).toBe("")
  })

  it("is blown along by a honk, which it doesn't stop", () => {
    const { run, near } = loft()
    const { x } = near
    drop(run, "honk")
    Object.assign(run.shots[0], { vx: 12, vy: 0, x: x - 200, y: near.y + 150 })
    playUntil(run, () => near.x > x + 60)
    expect(run.shots).toHaveLength(1)
  })
})
