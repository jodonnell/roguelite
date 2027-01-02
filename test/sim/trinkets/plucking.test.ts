import { describe, expect, it } from "vitest"
import { launch, type ShotLook } from "@/src/sim/shots"
import { play } from "../play"
import {
  calm,
  collarOf,
  foeOf,
  give,
  knackOf,
  magpieIn,
  pressKnack,
} from "./magpie"

const throwAt = (run: ReturnType<typeof magpieIn>, look: ShotLook) => {
  const { x, y } = run.hero
  const shape = { size: 30, damage: 9, gravity: 0, vy: 0 }
  // Burning wax lies where it is.
  const vx = look === "puddle" ? 0 : -9
  launch(run, { look, x: x + 140, y: y - 40, vx, ...shape })
}

describe("what is thrown at the magpie", () => {
  it.each([
    ["blot", "ink"],
    ["puddle", "flame"],
    ["chip", "bell"],
    ["wave", "bell"],
  ] as const)("is plucked out of the air: a %s is some %s", (look, trinket) => {
    const run = magpieIn("#.....@...........#")
    throwAt(run, look)
    pressKnack(run)
    expect(run.shots).toEqual([])
    expect(collarOf(run)).toEqual([trinket])
    play(run, {}, 30)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("goes before a foe that is there as well, unless it only lies there", () => {
    const run = magpieIn("#.....@..c........#")
    calm(foeOf(run))
    throwAt(run, "blot")
    pressKnack(run)
    expect(run.hero.move).toBe("free")
    expect(collarOf(run)).toEqual(["ink"])
    const other = magpieIn("#.....@..c........#")
    calm(foeOf(other))
    throwAt(other, "puddle")
    pressKnack(other)
    expect(other.hero.move).toBe("knack")
  })

  it("flies back as plain loot: only a dash steals the blow in it", () => {
    const run = magpieIn("#.....@...........#")
    throwAt(run, "blot")
    pressKnack(run)
    expect(knackOf(run).collar.map(({ isHot }) => !!isHot)).toEqual([false])
  })

  it("is let by with something to throw", () => {
    const run = magpieIn("#.....@...........#")
    give(run, "brass")
    throwAt(run, "blot")
    pressKnack(run)
    expect(run.shots).toHaveLength(1)
  })
})
