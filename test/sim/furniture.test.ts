import { describe, expect, it } from "vitest"
import { chandelier } from "@/src/sim/furniture/chandelier"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "./play"

const pieceOf = (run: Run) => run.rooms[run.at].pieces[0]
const topOf = (run: Run) => {
  const [ledge] = chandelier.ledges?.(pieceOf(run), run) ?? []
  return ledge.y
}

/** The hero hangs in the air above a chandelier, which is clear of the floor. */
const hall = (more = "................") =>
  runIn(
    `
################
#..............#
#..............#
#..............#
#.....@........#
#..............#
#......1.......#
#..............#
#..............#
#..............#
${more}
################
`,
    { furniture: { 1: "chandelier" } },
  )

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

  it("stays as it was left when the hero comes back", () => {
    const run = hall()
    pieceOf(run).state = "lies"
    play(run, {}, 5)
    expect(pieceOf(run).state).toBe("lies")
  })
})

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
