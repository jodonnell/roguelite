import { describe, expect, it } from "vitest"
import { crown } from "@/src/sim/champions/crown"
import { giveFind } from "@/src/sim/finds/bag"
import type { FoeName } from "@/src/sim/foes"
import { BAR } from "@/src/sim/furniture/mouseTrap"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { pieceOf, roomWith, strikeAt } from "./furniture/roomWith"
import { play, playUntil, runIn } from "./play"

const HALL = `
################
#..............#
#..............#
#..............#
#..............#
#.....@........#
################
`

const hasFallen = ({ ending }: Run) => ending === "fallen"

/** A hero that the next blow fells, with a foe of this kind so far from it. */
const against = (kind: FoeName, away: number, isChampion = false) => {
  const run = runIn(HALL, { stats: { goldDropped: 0 } })
  const { hero, rooms, at } = run
  const foe = createFoe(kind, 900, hero.x + away, hero.y)
  rooms[at].foes = [isChampion ? crown(foe) : foe]
  hero.health = 1
  return run
}

describe("a run that is lost knows what felled the hero", () => {
  it("is nothing while the hero stands", () => {
    const run = against("candleback", 0)
    expect(run.felledBy).toBe(null)
    playUntil(run, hasFallen)
    expect(run.felledBy).not.toBe(null)
  })

  it("is a foe that touched it", () => {
    for (const isChampion of [false, true]) {
      const run = against("candleback", 0, isChampion)
      playUntil(run, hasFallen)
      const by = { type: "foe", kind: "candleback", isChampion }
      expect(run.felledBy).toEqual(by)
    }
  })

  it("is whoever threw what hit it", () => {
    const run = against("sloshpot", 400)
    // The thrower stays where it is, and is gone when its blot comes down.
    playUntil(run, ({ shots }) => shots.length > 0)
    run.rooms[run.at].foes = []
    const [shot] = run.shots
    Object.assign(shot, { x: run.hero.x, y: run.hero.y, vx: 0, vy: 0 })
    playUntil(run, hasFallen)
    const by = { type: "foe", kind: "sloshpot", isChampion: false }
    expect(run.felledBy).toEqual(by)
  })

  it("is whoever spat the wax that burns on the floor", () => {
    const run = against("puddlewick", 300, true)
    run.hero.safeSteps = Infinity
    const lies = ({ look }: Run["shots"][number]) => look === "puddle"
    playUntil(run, ({ shots }) => shots.some(lies))
    run.rooms[run.at].foes = []
    run.shots = run.shots.filter(lies)
    run.hero.x = run.shots[0].x
    run.hero.safeSteps = 0
    playUntil(run, hasFallen)
    const by = { type: "foe", kind: "puddlewick", isChampion: true }
    expect(run.felledBy).toEqual(by)
  })

  it("is the spikes", () => {
    const run = runIn(HALL.replace("@..", "@^^"))
    run.hero.health = 1
    playUntil(run, hasFallen, { right: true })
    expect(run.felledBy).toEqual({ type: "spikes" })
  })

  it("is what stood in the room", () => {
    const run = roomWith("mouseTrap", { 16: "1" }, 18)
    const { x, y } = pieceOf(run)
    run.hero.health = 1
    strikeAt(run)
    playUntil(run, () => {
      Object.assign(run.hero, { x: x + BAR / 2, y, vx: 0 })
      return hasFallen(run)
    })
    expect(run.felledBy).toEqual({ type: "piece", kind: "mouseTrap" })
  })

  it("is only what felled it for good", () => {
    const run = against("candleback", 0)
    giveFind(run, "spareTomorrow")
    play(run, {}, 60)
    expect(run.ending).toBe(null)
    run.rooms[run.at].foes = [createFoe("biter", 901, run.hero.x, run.hero.y)]
    run.hero.health = 1
    run.hero.safeSteps = 0
    playUntil(run, hasFallen)
    expect(run.felledBy).toMatchObject({ kind: "biter" })
  })
})
