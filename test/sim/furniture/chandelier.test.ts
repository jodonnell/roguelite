import { describe, expect, it } from "vitest"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith } from "./roomWith"

const topOf = (run: Run) => ledgeOf(run).y
/** The hero hangs in the air above a chandelier, which is clear of the floor. */
const hall = (more?: string) =>
  roomWith("chandelier", { 4: "@.....", 6: ".1....", 10: more ?? "" })

describe("a chandelier", () => {
  /** Has the hero stand on it, and cut the rope before it. */
  const cut = (run: Run) => {
    run.hero.isGrounded = false
    playUntil(run, ({ hero }) => hero.isGrounded)
    playUntil(run, () => pieceOf(run).state !== "", { attack: true })
  }

  it("creaks when it is cut, and falls only then", () => {
    const run = hall()
    cut(run)
    expect(pieceOf(run).state).toBe("creaks")
    const { y } = pieceOf(run)
    play(run, {}, 10)
    expect(pieceOf(run).y).toBeCloseTo(y, -1)
    const events = playUntil(run, () => pieceOf(run).state === "lies")
    expect(events).toContainEqual(
      expect.objectContaining({ type: "furniture", what: "crash" }),
    )
    expect(pieceOf(run).y).toBeGreaterThan(y)
  })

  it("takes the hero down on it unhurt, and is still there to stand on", () => {
    const run = hall()
    cut(run)
    playUntil(run, () => pieceOf(run).state === "lies")
    play(run, {}, 5)
    expect(run.hero.health).toBe(run.stats.health)
    expect(run.hero.y).toBeCloseTo(topOf(run), 3)
  })

  it("comes down on a foe, but not on one that has gone", () => {
    const run = hall("#......b.......#")
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    cut(run)
    foe.stunSteps = 0
    playUntil(run, () => {
      const [still] = run.rooms[run.at].foes
      if (still) Object.assign(still, { x: pieceOf(run).x, vx: 0 })
      return pieceOf(run).state === "lies"
    })
    const [left] = run.rooms[run.at].foes
    expect(left?.health ?? 0).toBeLessThan(health)
  })

  it("hurts a hero that stays under it", () => {
    const run = hall()
    pieceOf(run).state = "creaks"
    Object.assign(run.hero, { x: pieceOf(run).x, y: 10 * 60, isGrounded: true })
    playUntil(run, () => pieceOf(run).state === "lies")
    expect(run.hero.health).toBeLessThan(run.stats.health)
  })
})
