import { describe, expect, it } from "vitest"
import type { FurnitureName } from "@/src/sim/furniture"
import { DRUM_HEIGHT } from "@/src/sim/furniture/drum"
import { boxesLeft } from "@/src/sim/furniture/hatStack"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"
import { pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

/** A room with a way out of it that is as high as a door, and something in that. */
const wayWith = (kind: FurnitureName, foe = ".") =>
  runIn(
    `
####################
#..................#
#..................#
#.......############
#..................#
#..................#
#.${foe}..@...11........#
####################
`,
    { furniture: { 1: kind } },
  )

const isBehind = (run: Run) => run.hero.x > 13 * CELL
/** Whether a hero that only runs gets by. */
const getsBy = (run: Run) => {
  const { x, y } = run.hero
  play(run, { right: true }, 200, isBehind)
  const isBy = isBehind(run)
  Object.assign(run.hero, { x, y, vx: 0 })
  return isBy
}

describe("a stack of hat boxes", () => {
  it("is in the way, and gives way to a few blows", () => {
    const run = wayWith("hatStack")
    expect(getsBy(run)).toBe(false)
    while (boxesLeft(pieceOf(run)) > 0) {
      expect(getsBy(run)).toBe(false)
      strikeAt(run)
    }
    expect(getsBy(run)).toBe(true)
  })

  it("is hit by whoever runs into it and strikes", () => {
    const run = wayWith("hatStack")
    playUntil(run, () => {
      play(run, { right: true, attack: true }, 1)
      return isBehind(run)
    })
  })
})

describe("a doorman", () => {
  it("lets nobody by before all foes have fallen, and then by himself", () => {
    const run = wayWith("doorman", "c")
    run.hero.safeSteps = 1e6
    expect(getsBy(run)).toBe(false)
    for (let blow = 0; blow < 10; blow += 1) strikeAt(run)
    expect(getsBy(run)).toBe(false)
    hurtFoe(run, run.rooms[run.at].foes[0], 1000, 1)
    playUntil(run, () => pieceOf(run).state === "open")
    expect(getsBy(run)).toBe(true)
  })
})

describe("a drum", () => {
  const drumRoom = () => roomWith("drum", { 16: "1" }, 18)
  const JUMP = 4 * CELL
  const highest = (run: Run) => {
    let top = run.hero.y
    playUntil(run, ({ hero }) => {
      top = Math.min(top, hero.y)
      return hero.vy > 0
    })
    return top
  }

  it("holds whoever comes down on it, as a floor does", () => {
    const run = drumRoom()
    setOn(run)
    play(run, {}, 60)
    expect(run.hero.isGrounded).toBe(true)
    expect(run.hero.y).toBe(pieceOf(run).y - DRUM_HEIGHT)
  })

  it("throws up who plunges on it, higher than any jump", () => {
    const run = drumRoom()
    setOn(run)
    play(run, {}, 10)
    play(run, { jump: true }, 24)
    play(run, { down: true, attack: true }, 2)
    playUntil(run, () => run.events.some(({ type }) => type === "furniture"))
    const top = pieceOf(run).y - DRUM_HEIGHT
    expect(top - highest(run)).toBeGreaterThan(JUMP * 1.8)
  })
})

describe("the map on a wall", () => {
  it("goes along with whoever walks by", () => {
    const run = wayWith("wallMap")
    run.hasMap = false
    play(run, {}, 5)
    expect(run.hasMap).toBe(false)
    expect(getsBy(run)).toBe(true)
    expect(run.hasMap).toBe(true)
  })
})
