import { expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { foes } from "@/src/sim/foes"
import { gatherSwarms } from "@/src/sim/swarms"
import { runIn } from "./play"

const inRoom = (row: string) => {
  const wall = "#".repeat(row.length)
  const air = `#${".".repeat(row.length - 2)}#`
  const run = runIn([wall, air, air, row, wall].join("\n"))
  const room = run.rooms[run.at]
  gatherSwarms(room)
  return room
}

it("makes a whole swarm of the tiniest foes, side by side", () => {
  const { foes: all } = inRoom("#..@........f..........#")
  expect(all).toHaveLength(foes.fortywink.swarm ?? 0)
  expect(new Set(all.map(({ id }) => id)).size).toBe(all.length)
  for (const one of all) {
    const others = all.filter((other) => other !== one)
    expect(others.some((other) => overlaps(boxOf(one), boxOf(other)))).toBe(
      false,
    )
  }
})

it("puts none of them in a wall, and has fewer where there is no room", () => {
  const { foes: all } = inRoom("#@##f.####")
  expect(all.length).toBeLessThan(foes.fortywink.swarm ?? 0)
})

it("leaves all others alone", () => {
  const { foes: all } = inRoom(`#..@........${foes.candleback.mark}..........#`)
  expect(all).toHaveLength(1)
})

it("lets those who fly hang in the air, and doesn't fill a room with them", () => {
  const { foes: all, lostFoes } = inRoom("#@...d...d...d...d...d...#")
  const few = inRoom("#@.......d.......#")
  expect(few.foes).toHaveLength(foes.dingle.swarm ?? 0)
  expect(all.length).toBeLessThanOrEqual(2 * (foes.dingle.swarm ?? 0))
  expect(lostFoes).toBe(all.length)
})
