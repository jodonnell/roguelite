import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { crown } from "@/src/sim/champions/crown"
import type { FoeName } from "@/src/sim/foes"
import { swarm } from "@/src/sim/swarms"
import { kindOf } from "@/src/sim/stepFoes"
import { runIn } from "./play"

const ROOM = `
####################
#..................#
#..................#
#..................#
#.@.......l.....a..#
####################
`
const swarmed = (picture = ROOM) => {
  const run = runIn(picture)
  const room = run.rooms[run.at]
  return { room }
}
const count = (foes: readonly { kind: FoeName }[], name: FoeName) =>
  foes.filter(({ kind }) => kind === name).length

describe("a swarm", () => {
  it("is as many as its kind says, on one floor and beside each other", () => {
    const { room } = swarmed()
    swarm(room)
    expect(count(room.foes, "leaflet")).toBe(kindOf("leaflet").swarm)
    expect(count(room.foes, "lumbago")).toBe(1)
    expect(room.lostFoes).toBe(room.foes.length)
    const heap = room.foes.filter(({ kind }) => kind === "leaflet")
    expect(new Set(heap.map(({ id }) => id)).size).toBe(heap.length)
    for (const one of heap) {
      expect(one.y).toBe(heap[0].y)
      for (const other of heap)
        if (other !== one)
          expect(overlaps(boxOf(one), boxOf(other))).toBe(false)
    }
  })

  it("is the only one of its kind on a screen", () => {
    const { room } = swarmed(ROOM.replace("@...", "@.l."))
    expect(count(room.foes, "leaflet")).toBe(2)
    swarm(room)
    expect(count(room.foes, "leaflet")).toBe(kindOf("leaflet").swarm)
  })

  it("doesn't gather around one with a crown", () => {
    const { room } = swarmed()
    for (const foe of room.foes) if (foe.kind === "leaflet") crown(foe)
    swarm(room)
    expect(count(room.foes, "leaflet")).toBe(1)
  })
})
