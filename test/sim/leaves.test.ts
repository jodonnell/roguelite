import { describe, expect, it } from "vitest"
import { OPPOSITE } from "@/src/sim/castle"
import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { statsOf } from "@/src/sim/heirs"
import type { Side } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "./play"

/** The hero stands on a leaf, high enough over the floor to fall. */
const onLeaf = () =>
  runIn(`
##########
#........#
#........#
#...@....#
#..~~~.~.#
#........#
#........#
##########
`)
const LEAF_TOP = 4 * CELL
const FLOOR = 7 * CELL

const cellsOf = (run: Run) => run.rooms[run.at].grid[4].slice(3, 8)
const isOnFloor = ({ hero }: Run) => hero.isGrounded && hero.y === FLOOR
const typesOf = (events: readonly { type: string }[]) =>
  events.map(({ type }) => type)

describe("a leaf", () => {
  it("holds the hero at first, then gives way under it", () => {
    const run = onLeaf()
    const events = play(run, {}, 2)
    expect(run.hero.y).toBe(LEAF_TOP)
    expect(typesOf(events)).toContain("rustle")
    events.push(...playUntil(run, isOnFloor))
    expect(typesOf(events).filter((type) => type === "rustle")).toHaveLength(1)
    expect(typesOf(events)).toContain("tear")
  })

  it("holds for long enough to jump on from it", () => {
    const run = onLeaf()
    // Until it has turned round, and got to the end of the leaf.
    playUntil(run, ({ hero }) => hero.x < 3.5 * CELL, { left: true })
    expect(run.hero.y).toBe(LEAF_TOP)
    play(run, { jump: true }, 5)
    expect(run.hero.y).toBeLessThan(LEAF_TOP)
  })

  it("gives way even if the hero has jumped off", () => {
    const run = onLeaf()
    play(run, {}, 1)
    playUntil(run, () => cellsOf(run)[0] === "empty", { jump: true })
  })

  it("goes as a whole, and leaves the next one where it is", () => {
    const run = onLeaf()
    playUntil(run, isOnFloor)
    expect(cellsOf(run)).toEqual(["empty", "empty", "empty", "empty", "leaf"])
  })

  it("comes back after a while, and holds again", () => {
    const run = onLeaf()
    playUntil(run, isOnFloor)
    playUntil(run, () => cellsOf(run)[0] === "leaf")
    playUntil(run, ({ hero }) => hero.isGrounded && hero.y === LEAF_TOP, {
      jump: true,
    })
  })

  it("waits while a blow holds everything still", () => {
    const run = onLeaf()
    play(run, {}, 1)
    run.freeze = 200
    playUntil(run, ({ freeze }) => freeze === 0)
    expect(cellsOf(run)[0]).toBe("leaf")
    playUntil(run, isOnFloor)
  })

  it("stays gone while the hero is in another room, and comes back after", () => {
    const run = onLeaf()
    const { at } = run
    const [side, next] = Object.entries(run.castle.rooms[at].exits)[0]
    playUntil(run, isOnFloor)
    // No foe is to throw the hero back out of there.
    run.rooms[next].foes = []
    enterRoom(run, next, OPPOSITE[side as Side])
    play(run, {}, 300)
    enterRoom(run, at, side as Side)
    expect(cellsOf(run)[0]).toBe("empty")
    playUntil(run, () => cellsOf(run)[0] === "leaf")
  })

  it("stays as long as nobody stands on it", () => {
    const run = onLeaf()
    run.hero.x = 1.5 * CELL
    playUntil(run, isOnFloor)
    play(run, {}, 600)
    expect(cellsOf(run)).toEqual(["leaf", "leaf", "leaf", "empty", "leaf"])
  })

  it("tears at once under a plunge", () => {
    const run = onLeaf()
    play(run, { jump: true }, 12)
    playUntil(run, ({ hero }) => hero.move === "plunge", {
      down: true,
      attack: true,
    })
    const events = playUntil(run, ({ hero }) => hero.hasSlammed)
    expect(run.hero.y).toBe(LEAF_TOP)
    expect(typesOf(events)).toContain("tear")
  })

  it("tears under what springs up again from it, too", () => {
    const run = onLeaf()
    // The steeple bounces on for as long as the key is held.
    run.stats = statsOf(run.heir, {}, "steeple")
    Object.assign(run.hero, { y: LEAF_TOP - CELL, isGrounded: false })
    const events = playUntil(run, ({ hero }) => hero.hasSlammed, {
      attack: true,
    })
    expect(run.hero.y).toBe(LEAF_TOP)
    expect(typesOf(events)).toContain("tear")
  })
})
