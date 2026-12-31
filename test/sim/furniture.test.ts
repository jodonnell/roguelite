import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { ledgeOf, pieceOf, roomWith } from "./furniture/roomWith"
import { play, playUntil } from "./play"

const topOf = (run: Run) => ledgeOf(run).y
/** The hero hangs in the air above a chandelier, which is clear of the floor. */
const hall = () => roomWith("chandelier", { 4: "@.....", 6: ".1...." })

describe("furniture", () => {
  it("holds a hero that comes down on it, as a platform does", () => {
    const run = hall()
    run.hero.isGrounded = false
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(run.hero.y).toBeCloseTo(topOf(run), 3)
    const events = play(run, { jump: true }, 2)
    expect(events.map(({ type }) => type)).toContain("jump")
  })

  it("lets a hero through from below, and down if it wants", () => {
    const run = hall()
    run.hero.isGrounded = false
    playUntil(run, ({ hero }) => hero.isGrounded)
    play(run, { down: true }, 1)
    play(run, { down: true, jump: true }, 20)
    expect(run.hero.y).toBeGreaterThan(topOf(run))
    playUntil(run, ({ hero }) => hero.isGrounded)
    run.hero.x = pieceOf(run).x
    const top = topOf(run)
    playUntil(run, ({ hero }) => hero.y < top + 50, { jump: true }, 60)
  })

  it("takes whoever stands on it along", () => {
    const run = hall()
    run.hero.isGrounded = false
    playUntil(run, ({ hero }) => hero.isGrounded)
    const from = run.hero.x - pieceOf(run).x
    const places = new Set<number>()
    for (let i = 0; i < 200; i += 1) {
      play(run, {}, 1)
      expect(run.hero.y).toBeCloseTo(topOf(run), 3)
      expect(run.hero.x - pieceOf(run).x).toBeCloseTo(from, 3)
      places.add(Math.round(run.hero.x))
    }
    expect(places.size).toBeGreaterThan(5)
  })

  it("is one piece where its marks touch, in the middle of them", () => {
    const run = roomWith("drawer", { 4: "11...1" })
    const { pieces } = run.rooms[run.at]
    expect(pieces).toHaveLength(2)
    const [wide, single] = pieces
    expect(wide.x % CELL).toBe(0)
    expect(single.x % CELL).toBe(CELL / 2)
  })

  it("stays as it was left when the hero comes back", () => {
    const run = hall()
    pieceOf(run).state = "lies"
    play(run, {}, 5)
    expect(pieceOf(run).state).toBe("lies")
  })
})
