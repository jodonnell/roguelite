import { describe, expect, it } from "vitest"
import { type FolkName, folk } from "@/src/sim/folk"
import type { Known } from "@/src/sim/folk/folk"
import { createMemory } from "@/src/sim/folk/memory"
import { handDown } from "@/src/sim/folk/tales"
import type { Run } from "@/src/sim/state"
import { comeInto, newRun, play } from "../play"
import { listen, press } from "./meet"

const names = Object.keys(folk) as FolkName[]
const allTold = (suppers = 0, missing = 0): Known =>
  Object.fromEntries(
    names.map((name, i) => {
      const chapter = folk[name].tale.length - (i < missing ? 1 : 0)
      const last = "Quill"
      return [
        name,
        { ...createMemory(), met: 9, chapter, suppers, last, away: 3 },
      ]
    }),
  )
const seeds = Array.from({ length: 40 }, (_, seed) => seed)
const isSupper = ({ folk: { guests } }: Run) => guests.length === names.length

const atTable = () => {
  const run = seeds
    .map((seed) => newRun({ seed, known: allTold() }))
    .find(isSupper)
  if (!run) throw new Error("Nobody has cooked")
  comeInto(run, run.castle.rooms.length - 1)
  play(run, {}, 2)
  return run
}
const sitBy = (run: Run, i: number) => {
  const { x, y } = run.folk.guests[i]
  Object.assign(run.hero, { x, y, wasX: x, wasY: y, isGrounded: true })
}

describe("the supper", () => {
  it("is there as soon as all tales are over, and not before", () => {
    const parties = seeds.map((seed) => newRun({ seed, known: allTold() }))
    expect(parties.filter(isSupper).length).toBeGreaterThan(seeds.length * 0.9)
    const early = seeds.map((seed) => newRun({ seed, known: allTold(0, 1) }))
    expect(early.some(isSupper)).toBe(false)
  })

  it("is held again now and then", () => {
    const again = seeds.map((seed) => newRun({ seed, known: allTold(1) }))
    const count = again.filter(isSupper).length
    expect(count).toBeGreaterThan(0)
    expect(count).toBeLessThan(seeds.length / 2)
  })

  it("has a chair for everybody", () => {
    const { guests } = atTable().folk
    expect(new Set(guests.map(({ name }) => name)).size).toBe(names.length)
    expect(new Set(guests.map(({ x }) => x)).size).toBe(names.length)
  })

  it("has a word from each, which nobody has said before", () => {
    const run = atTable()
    names.forEach((_, i) => {
      sitBy(run, i)
      const { said, offers } = listen(run)
      expect(said[0]).toBe(folk[run.folk.guests[i].name].supper)
      expect(offers).toEqual([])
      expect(run.folk.talk).toBeNull()
      expect(listen(run).said[0]).not.toBe(said[0])
    })
  })

  it("ends with a toast, that helps, once all were listened to", () => {
    const run = atTable()
    names.forEach((_, i) => {
      expect(run.hero.moths).toBe(run.stats.moths + run.folk.wards)
      sitBy(run, i)
      const { wards } = run.folk
      const { said } = listen(run)
      const isLast = i === names.length - 1
      expect(run.folk.wards > wards).toBe(isLast)
      expect(said.length > 1).toBe(isLast)
    })
    press(run, "up")
  })

  it("is remembered", () => {
    const run = atTable()
    listen(run)
    sitBy(run, 0)
    listen(run)
    run.ending = "won"
    expect(handDown(run)[run.folk.guests[0].name]?.suppers).toBe(1)
  })
})
