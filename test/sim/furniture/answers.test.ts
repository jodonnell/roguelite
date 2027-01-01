import { describe, expect, it } from "vitest"
import { ANSWERS_AFTER } from "@/src/sim/furniture/answers"
import { CELL } from "@/src/sim/grid"
import { strikeFurniture } from "@/src/sim/stepFurniture"
import type { RoomTemplate } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

/* What hangs in a room Below Stairs is no mere ornament: each has its own answer. */

const roomOf = (furniture: RoomTemplate["furniture"], rows: string[]) => {
  const run = runIn(
    [
      "#".repeat(50),
      ...rows.map((row) => `#${row.padEnd(48, ".")}#`),
      "#".repeat(50),
    ].join("\n"),
    { furniture },
  )
  run.hero.safeSteps = 1e5
  return run
}
const EMPTY = ["", "", "", "", "", "", ""]
const piecesOf = (run: Run, kind: string) =>
  run.rooms[run.at].pieces.filter((piece) => piece.kind === kind)
const foesOf = (run: Run) => run.rooms[run.at].foes
const ring = (run: Run, { x, y }: { x: number; y: number }) =>
  strikeFurniture(
    run,
    { left: x - 10, right: x + 10, top: y - CELL / 2, bottom: y },
    [],
  )
const cakesIn = (run: Run) =>
  run.rooms[run.at].loot.filter(({ look }) => look === "cake")

describe("the bell on the desk of a toad", () => {
  const FAR = "@..c"
  const office = () =>
    roomOf({ 1: "toad", 2: "deskBell" }, [
      ...EMPTY,
      "......2",
      "",
      "",
      "",
      FAR.padEnd(36, ".") + "1",
    ])

  it("has him serve whoever waits, however far off", () => {
    const run = office()
    const [foe] = foesOf(run)
    foe.health = 500
    ring(run, piecesOf(run, "deskBell")[0])
    playUntil(run, () => foe.health < 500)
  })

  it("is heard by him once in a while, and not at every blow", () => {
    const run = office()
    const [foe] = foesOf(run)
    foe.health = 5000
    const [bell] = piecesOf(run, "deskBell")
    ring(run, bell)
    playUntil(run, () => foe.health < 5000)
    const { health } = foe
    playUntil(run, () => piecesOf(run, "toad")[0].state === "")
    ring(run, bell)
    play(run, {}, 100)
    expect(foe.health).toBe(health)
    play(run, {}, ANSWERS_AFTER)
    ring(run, bell)
    playUntil(run, () => foe.health < health)
  })

  it("leaves him asleep if nobody waits", () => {
    const run = office()
    run.rooms[run.at].foes = []
    ring(run, piecesOf(run, "deskBell")[0])
    play(run, {}, 5)
    expect(piecesOf(run, "toad")[0].state).toBe("")
  })
})

describe("a ham", () => {
  it("comes off its nail at the third blow, and is eaten once", () => {
    const run = roomOf({ 1: "ham" }, [...EMPTY, "....1", "", "@"])
    const [ham] = piecesOf(run, "ham")
    for (const cakes of [0, 0, 1, 1]) {
      ring(run, ham)
      expect(cakesIn(run)).toHaveLength(cakes)
    }
  })
})

describe("wedding bells", () => {
  it("set off the fireworks from afar, and bring a slice of cake once", () => {
    const run = roomOf({ 1: "fuse", 2: "weddingBells" }, [
      ...EMPTY,
      "......2",
      "",
      "@...1",
    ])
    const [[bells], [fuse]] = [
      piecesOf(run, "weddingBells"),
      piecesOf(run, "fuse"),
    ]
    ring(run, bells)
    expect(fuse.state).not.toBe("")
    expect(cakesIn(run)).toHaveLength(1)
    playUntil(run, () => fuse.state === "", {}, 2000)
    ring(run, bells)
    expect(fuse.state).not.toBe("")
    expect(cakesIn(run).length).toBeLessThan(2)
  })
})

describe("a pocket watch", () => {
  it("stops all in sight for a moment, and not again at once", () => {
    const run = roomOf({ 1: "pocketWatch" }, [...EMPTY, "....1", "", "@....c"])
    const [[watch], [foe]] = [piecesOf(run, "pocketWatch"), foesOf(run)]
    ring(run, watch)
    expect(foe.heldSteps).toBeGreaterThan(0)
    const { x } = foe
    play(run, {}, 30)
    expect(foe.x).toBe(x)
    playUntil(run, () => foe.heldSteps === 0)
    ring(run, watch)
    expect(foe.heldSteps).toBe(0)
  })
})

describe("three pans in a row", () => {
  const kitchen = () =>
    roomOf({ 1: "cauldron", 2: "pan" }, [
      ...EMPTY,
      ".2...2...2",
      "",
      "",
      "",
      "@".padEnd(20, ".") + "1",
    ])

  it("call to dinner if all are struck quickly: the soup comes by itself", () => {
    const run = kitchen()
    const [pot] = piecesOf(run, "cauldron")
    const pans = piecesOf(run, "pan")
    for (const pan of pans.slice(0, 2)) {
      ring(run, pan)
      play(run, {}, 20)
    }
    expect(pot.state).toBe("")
    ring(run, pans[2])
    expect(pot.state).not.toBe("")
  })

  it("call nobody if one takes too long", () => {
    const run = kitchen()
    for (const pan of piecesOf(run, "pan")) {
      ring(run, pan)
      play(run, {}, 200)
    }
    expect(piecesOf(run, "cauldron")[0].state).toBe("")
  })
})
