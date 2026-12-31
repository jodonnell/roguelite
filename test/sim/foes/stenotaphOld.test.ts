import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { oldIn, type OldName, olds } from "@/src/sim/foes/stenotaphOld"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { begin, facingHim, him, told } from "./taking"

const NAMES = Object.keys(olds) as OldName[]
const MIDDLE = SCREEN_WIDTH / 2
const LEFT = CELL * 5
/** So high everybody jumps. */
const JUMP = CELL * 3

/** He reads this one out, with him and the hero there. */
const reading = (name: OldName, heroX: number, hisX: number): Run => {
  const run = facingHim()
  him(run).x = hisX
  run.hero.x = heroX
  begin(run, name)
  play(run, {}, 1)
  return run
}
const isOver = (foe: Foe, name: OldName) =>
  foe.attack !== name || foe.mood === "rest"
/** Plays until it is over, and tells what was told. */
const hearOut = (run: Run, name: OldName) =>
  told(playUntil(run, () => isOver(him(run), name), {}, 400))

describe.each(NAMES)("the %s that he reads out", (name) => {
  it("is seen for a while before it hurts", () => {
    const run = reading(name, LEFT, MIDDLE)
    let seen = 0
    while (him(run).mood === "windup") {
      expect(oldIn(him(run))?.isHarmful).toBe(false)
      seen += 1
      play(run, {}, 1)
    }
    expect(seen).toBeGreaterThan(24)
    expect(oldIn(him(run))).not.toBeNull()
  })

  it("hurts whoever only stands there", () => {
    const run = reading(name, MIDDLE - 60, CELL * 3)
    const { health } = run.hero
    hearOut(run, name)
    expect(run.hero.health).toBeLessThan(health)
  })
})

describe("what the lords have taught", () => {
  it("lets the Bellows run into him, if he is behind the hero", () => {
    const run = reading("bellows", MIDDLE - 200, MIDDLE - 420)
    expect(hearOut(run, "bellows")).toContain("own word")
  })

  it("lets the Bellows stop short of him otherwise", () => {
    const run = reading("bellows", MIDDLE - 60, CELL * 3)
    expect(hearOut(run, "bellows")).not.toContain("own word")
  })

  it("lets the Quilt come down on him, if he is beside the hero", () => {
    const run = reading("quilt", MIDDLE + 60, MIDDLE - 60)
    expect(hearOut(run, "quilt")).toContain("own word")
  })

  it("lets the clapper swing at him in the middle, and not at the walls", () => {
    const inIt = reading("clapper", LEFT, MIDDLE)
    expect(hearOut(inIt, "clapper")).toContain("own word")
    const aside = reading("clapper", LEFT, SCREEN_WIDTH - CELL * 3)
    const { health } = aside.hero
    aside.hero.x = CELL * 2
    expect(hearOut(aside, "clapper")).not.toContain("own word")
    expect(aside.hero.health).toBe(health)
  })

  it("can be jumped, where it comes along the floor", () => {
    const run = reading("bellows", LEFT, CELL * 2)
    playUntil(run, () => him(run).mood === "strike", {}, 200)
    const box = oldIn(him(run))?.box
    expect(boxOf(him(run)).bottom - (box?.top ?? 0)).toBeLessThan(JUMP * 0.75)
  })
})
