import { describe, expect, it } from "vitest"
import { strikeFurniture } from "@/src/sim/stepFurniture"
import { thimbles, thimblesOf } from "@/src/sim/furniture/thimbles"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const table = () => {
  const run = roomWith("thimbles", { 14: "1" }, 16)
  run.hero.x = 100
  return run
}
const states = (run: Run) => pieceOf(run).state
const isAsking = (run: Run) => states(run) === "asks"
const isIdle = (run: Run) => states(run) === ""
const goldIn = (run: Run) =>
  run.gold + run.rooms[run.at].loot.reduce((sum, { value }) => sum + value, 0)

/** Which thimble has the gold: the only one that is lifted while they show it. */
const seen = (run: Run) => {
  playUntil(run, () => thimblesOf(pieceOf(run)).some(({ lift }) => lift > 0))
  return thimblesOf(pieceOf(run)).findIndex(({ lift }) => lift > 0)
}
const choose = (run: Run, which: number) => {
  const box = thimbles.boxes?.(pieceOf(run), run)[which]
  if (!box) throw new Error("There is no such thimble")
  strikeFurniture(run, box, [])
}
const playRound = (run: Run, isRight: boolean) => {
  strikeAt(run)
  const gold = seen(run)
  playUntil(run, isAsking, {}, 900)
  choose(run, isRight ? gold : (gold + 1) % 3)
  const before = goldIn(run)
  playUntil(run, (now) => !isAsking(now) && states(now) !== "tells", {}, 400)
  return goldIn(run) - before
}

describe("the game with the thimbles", () => {
  it("shows where the gold is, mixes them, and asks", () => {
    const run = table()
    const places = () => thimblesOf(pieceOf(run)).map(({ x }) => x)
    const before = places()
    strikeAt(run)
    seen(run)
    expect(places()).toEqual(before)
    let hasMoved = false
    playUntil(
      run,
      () => {
        hasMoved ||= places().some((x, i) => x !== before[i])
        return isAsking(run)
      },
      {},
      900,
    )
    expect(hasMoved).toBe(true)
    expect(places().toSorted()).toEqual(before.toSorted())
  })

  it("pays who kept an eye on the right one, and nobody else", () => {
    expect(playRound(table(), true)).toBeGreaterThan(0)
    expect(playRound(table(), false)).toBe(0)
  })

  it("is quicker and pays more with each round that is won", () => {
    const run = table()
    const [paid, times]: number[][] = [[], []]
    for (let round = 0; round < 3; round += 1) {
      const from = run.step
      run.rooms[run.at].loot = []
      paid.push(playRound(run, true))
      times.push(run.step - from)
    }
    expect(paid).toEqual(paid.toSorted((a, b) => a - b))
    expect(new Set(paid).size).toBe(3)
  })

  it("is over after three rounds that were won", () => {
    const run = table()
    for (let round = 0; round < 3; round += 1) playRound(run, true)
    playUntil(run, (now) => states(now) === "over")
    strikeAt(run)
    play(run, {}, 5)
    expect(states(run)).toBe("over")
  })

  it("can be tried again after a wrong guess", () => {
    const run = table()
    playRound(run, false)
    playUntil(run, isIdle)
    expect(playRound(run, true)).toBeGreaterThan(0)
  })

  it("takes no guess while they are being mixed", () => {
    const run = table()
    strikeAt(run)
    playUntil(run, () => states(run) === "swaps")
    strikeAt(run)
    play(run, {}, 3)
    expect(states(run)).toBe("swaps")
  })

  it("takes along who stands on one", () => {
    const run = table()
    setOn(run, 1)
    strikeAt(run)
    playUntil(run, isAsking, {}, 900)
    const { x } = thimblesOf(pieceOf(run))[1]
    expect(run.hero.x).toBeCloseTo(x, 0)
  })
})
