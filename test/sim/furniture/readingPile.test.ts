import { describe, expect, it } from "vitest"
import { BOOKS, footOf } from "@/src/sim/furniture/readingPile"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const pile = (more = "") =>
  roomWith("readingPile", { 10: `1${more}...........` })
const topsOf = (run: ReturnType<typeof pile>) =>
  Array.from({ length: BOOKS }, (_, book) => ledgeOf(run, book).y)

describe("the reading pile", () => {
  it("stands until its first book is struck, and wobbles before it falls", () => {
    const run = pile()
    const before = topsOf(run)
    play(run, {}, 100)
    expect(topsOf(run)).toEqual(before)
    strikeAt(run)
    play(run, {}, 10)
    expect(topsOf(run)).toEqual(before)
  })

  it("lies as a stair that goes up towards the first", () => {
    const run = pile()
    strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "lie")
    const tops = topsOf(run)
    for (let book = 1; book < BOOKS; book += 1) {
      const rise = tops[book] - tops[book - 1]
      expect(rise).toBeGreaterThan(0)
      // Even a basic jump gets up each step.
      expect(rise).toBeLessThan(180)
    }
    setOn(run, 0)
    play(run, {}, 10)
    expect(run.hero.y).toBe(tops[0])
  })

  it("comes down one after the other", () => {
    const run = pile()
    strikeAt(run)
    const slams = playUntil(run, () => pieceOf(run).state === "lie").filter(
      (event) => event.type === "furniture" && event.what === "slams",
    )
    expect(slams.length).toBe(BOOKS)
    expect(slams.map(({ x }) => x)).toEqual(
      slams.map(({ x }) => x).toSorted((a, b) => a - b),
    )
  })

  it("hits a foe and a hero that are under it", () => {
    const run = pile("....c")
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    strikeAt(run)
    const x = footOf(pieceOf(run), 1) + 30
    playUntil(run, () => {
      Object.assign(foe, { x: footOf(pieceOf(run), 3), vx: 0 })
      Object.assign(run.hero, { x, y: pieceOf(run).y, vx: 0, vy: 0 })
      return pieceOf(run).state === "lie"
    })
    expect(foe.health).toBeLessThan(health)
    expect(run.hero.health).toBeLessThan(run.stats.health)
  })
})
