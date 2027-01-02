import { expect, it } from "vitest"
import { boxOf, isClear, overlaps } from "@/src/sim/body"
import { foes } from "@/src/sim/foes"
import { addSwarms } from "@/src/sim/swarm"
import { runIn } from "./play"

const roomWith = (floor: string) => {
  const run = runIn(`
####################
#..................#
#..................#
#..................#
#..................#
${floor}
####################
`)
  const room = run.rooms[run.at]
  addSwarms(room)
  return room
}

it("a yolkel never comes alone, and each has a place of its own", () => {
  const room = roomWith("#..@........Y......#")
  expect(room.foes).toHaveLength(foes.yolkel.swarm!)
  expect(room.lostFoes).toBe(room.foes.length)
  expect(new Set(room.foes.map(({ id }) => id)).size).toBe(room.foes.length)
  room.foes.forEach((foe, i) => {
    expect(isClear(foe, room.grid)).toBe(true)
    for (const other of room.foes.slice(i + 1))
      expect(overlaps(boxOf(foe), boxOf(other))).toBe(false)
  })
})

it("others come as they are drawn", () => {
  expect(roomWith("#..@........c......#").foes).toHaveLength(1)
})

it("a swarm is as large as its floor has room for", () => {
  const { foes: here } = roomWith("#..@.....##Y#######")
  expect(here).toHaveLength(1)
})
