import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { isWon } from "@/src/sim/room"
import { enterRoom } from "@/src/sim/doors"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { RIBBON } from "@/src/sim/wild/ribbon"
import { createWild } from "@/src/sim/wild/wild"
import { play, playUntil, runIn } from "../play"

const HALL = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#............@.c.............#
##############################
`
const inHall = () => {
  const run = runIn(HALL)
  run.wild = createWild("ribbon")
  return run
}
const foesIn = (run: Run) => run.rooms[run.at].foes
const fellAll = (run: Run) => {
  for (const foe of foesIn(run)) hurtFoe(run, foe, 999, 1, { kind: "swing" })
}
const putFoe = (run: Run, away: number, health = 999) => {
  const { x, y } = run.hero
  const foe = createFoe("sloshpot", 900 + away, x + away * CELL, y)
  Object.assign(foe, { health, heldSteps: 9999 })
  foesIn(run).push(foe)
  return foe
}
/** The one that was in the hall is on the ribbon, and nothing hurts the hero. */
const tied = () => {
  const run = inHall()
  run.hero.safeSteps = 1e9
  fellAll(run)
  play(run, {}, 60)
  playUntil(run, () => !!run.wild?.tied, { up: true }, 5)
  play(run, {}, 1)
  return run
}

describe("the ribbon", () => {
  it("has the last foe of a room kneel, and the room is won", () => {
    const run = inHall()
    const [foe] = foesIn(run)
    fellAll(run)
    expect(run.wild?.kneeling).toBe(foe)
    expect(foesIn(run)).toContain(foe)
    expect(isWon(run.rooms[run.at])).toBe(true)
  })

  it("lets only the last one kneel", () => {
    const run = inHall()
    putFoe(run, 5)
    hurtFoe(run, foesIn(run)[0], 999, 1)
    expect(run.wild?.kneeling).toBeNull()
    expect(foesIn(run)).toHaveLength(1)
  })

  it("fells the one that kneels with one more blow", () => {
    const run = inHall()
    fellAll(run)
    play(run, {}, 60)
    fellAll(run)
    expect(foesIn(run)).toHaveLength(0)
    expect(run.events.some(({ type }) => type === "foeFell")).toBe(true)
  })

  it("spares the one that kneels from all that the hero doesn't mean", () => {
    const run = inHall()
    fellAll(run)
    play(run, {}, 60)
    hurtFoe(run, foesIn(run)[0], 999, 1, { kind: "find" })
    expect(foesIn(run)).toHaveLength(1)
  })

  it("takes it along into the next room, which it doesn't hold", () => {
    const run = tied()
    const [exit] = run.castle.rooms[run.at].exits
    enterRoom(run, exit.to, exit.by)
    play(run, {}, 2)
    expect(foesIn(run)).toContain(run.wild?.tied)
    const room = run.rooms[run.at]
    room.foes = room.foes.filter(({ isTied }) => isTied)
    room.siege = null
    expect(isWon(room)).toBe(true)
  })

  it("has its blow hurt the others", () => {
    const run = tied()
    const other = putFoe(run, 3)
    playUntil(run, () => other.health < 999, {}, 1500)
    expect(run.wild?.known).toContain("lure")
  })

  it("flies after the hero who dashes, into whoever is there", () => {
    const run = tied()
    const other = putFoe(run, 6)
    play(run, { right: true, dash: true }, 2)
    playUntil(run, () => other.health < 999, {}, 30)
    expect(run.wild?.known).toContain("dash")
  })

  it("flies, and isn't hurt, if the hero strikes it", () => {
    const run = tied()
    putFoe(run, -9)
    const foe = run.wild?.tied
    if (!foe) throw new Error("Nobody is on the ribbon")
    const { health } = foe
    hurtFoe(run, foe, 999, 1, { kind: "swing" })
    expect(foe.health).toBe(health)
    const from = foe.x
    play(run, {}, 10)
    expect(foe.x).toBeGreaterThan(from + CELL)
  })

  it("never stays behind for long", () => {
    const run = tied()
    const foe = run.wild?.tied
    if (!foe) throw new Error("Nobody is on the ribbon")
    run.hero.x = 3 * CELL
    Object.assign(foe, { x: 27 * CELL, wasX: 27 * CELL })
    play(run, {}, 120)
    expect(Math.abs(foe.x - run.hero.x)).toBeLessThan(RIBBON * 1.3)
  })
})
