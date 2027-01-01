import { describe, expect, it } from "vitest"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { lordNames, lordOf, lords } from "@/src/sim/lords"
import type { Lord } from "@/src/sim/lords/lord"
import { lordsOf, parts } from "@/src/sim/parts"
import { rooms } from "@/src/sim/rooms"

/** What a new lord has still to say of itself, besides what its type asks for. */
describe("every lord", () => {
  const all = lordNames.map((name): [string, Lord] => [name, lords[name]])

  it("has a file in `lords/`, and no other foe has one", () => {
    const names = Object.keys(foes) as FoeName[]
    const fought = names.filter((name) => (foes[name] as FoeKind).isBoss)
    expect([...lordNames].sort()).toEqual(fought.sort())
  })

  it.each(all)("is fought in its own hall: %s", (name, { hall }) => {
    const { mark } = foes[name as FoeName]
    expect(rooms[hall].picture).toContain(mark)
  })

  it.each(all)("remembers under the name of one of its hall: %s", (_, lord) => {
    expect(lordOf(lord.seat ?? "nobody")?.seat).toBeUndefined()
    if (lord.seat) expect(lordOf(lord.seat)?.hall).toBe(lord.hall)
  })

  it("is gossiped about in each hall at the end of a part", () => {
    const told = all
      .filter(([, { gossip }]) => gossip)
      .map(([, { hall }]) => hall)
    const halls = [...parts.keys()].flatMap(lordsOf)
    expect([...new Set(told)].sort()).toEqual(halls.sort())
  })
})
