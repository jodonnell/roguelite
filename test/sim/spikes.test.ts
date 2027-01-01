import { describe, expect, it } from "vitest"
import { CELL, hasSpikes } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { type Loot, scatterGold, stepLoot } from "@/src/sim/loot"
import { createRoom } from "@/src/sim/room"
import { rooms } from "@/src/sim/rooms"
import { readPicture, type RoomTemplate } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { newRun, play, playUntil, runIn } from "./play"

const roomOf = (run: Run) => run.rooms[run.at]
const hall = (foes: string) =>
  runIn(`
################
#..............#
#..............#
#..............#
#@....${foes}......#
###^^^^#########
################
`)
const fellOne = (run: Run) => {
  const [foe] = roomOf(run).foes
  Object.assign(foe, { mood: "rest", isWarded: false, safeSteps: 0 })
  hurtFoe(run, foe, 1000, 1)
}
/** Puts the hero right into the spikes, where all it needs is luck. */
const standInSpikes = (run: Run) =>
  Object.assign(run.hero, { x: 4.5 * CELL, y: 6 * CELL, safeSteps: 0 })
const count = (run: Run) =>
  roomOf(run)
    .grid.flat()
    .filter((cell) => cell === "spikes").length

describe("the spikes of a room", () => {
  it("hurt for as long as a foe is left", () => {
    const run = hall("c..c")
    fellOne(run)
    play(run, {}, 30)
    expect(count(run)).toBe(4)
    standInSpikes(run)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
  })

  it("fold away when the last one has fallen, and never hurt again", () => {
    const run = hall("c..c")
    // For a first ringer, no Candleback that falls spills its candle.
    run.gone = 0
    fellOne(run)
    playUntil(run, () => run.freeze === 0)
    fellOne(run)
    const events = playUntil(run, () => count(run) === 0, {}, 60)
    expect(events.filter(({ type }) => type === "spikesFold")).toHaveLength(1)
    standInSpikes(run)
    play(run, {}, 120)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("stay where nobody guards them, as they are the guard", () => {
    const run = hall("....")
    play(run, {}, 60)
    expect(count(run)).toBe(4)
  })
})

describe("loot that falls among spikes", () => {
  const spiky = Object.entries(rooms).flatMap(([name, template]) => {
    const plan = readPicture(template as RoomTemplate)
    const beds = plan.grid.flatMap((cells, row) =>
      cells.flatMap((cell, column) =>
        cell === "spikes" ? [{ column, row }] : [],
      ),
    )
    return beds.length > 0 ? [{ name, plan, beds }] : []
  })

  it.each(spiky)("hops out of them, in $name", ({ plan, beds }) => {
    const run = newRun()
    run.rooms[run.at] = createRoom(plan, plan.doors, 0)
    const room = roomOf(run)
    // Nobody is near enough to pick it up.
    Object.assign(run.hero, { x: -9000, y: -9000 })
    for (const { column, row } of beds) {
      scatterGold(run, 5, (column + 0.5) * CELL, (row + 1) * CELL)
    }
    const isAmongThem = ({ x, y }: Loot) =>
      hasSpikes(room.grid, x - 1, x + 1, y - 1)
    const loot = [...room.loot]
    for (let i = 0; i < 400; i += 1) stepLoot(run)
    expect(room.loot).toEqual(loot)
    expect(loot.filter(isAmongThem)).toEqual([])
  })
})
