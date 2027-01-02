import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { foes } from "@/src/sim/foes"
import { mettleOf } from "@/src/sim/mettle"
import { hasFoe, LAST_PART, parts } from "@/src/sim/parts"
import { boxOfProp } from "@/src/sim/props"
import { rooms } from "@/src/sim/rooms"
import { planOf } from "@/src/sim/rooms/plans"
import { FIRST_VISIT, inviteOne, visitorsFor } from "@/src/sim/visitor"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { newRun, play } from "./play"

const SEEDS = [1, 2, 3, 4, 5]
const PARTS = [...parts.keys()]
const before = PARTS.slice(0, LAST_PART)

const visitedIn = ({ rooms }: Run) =>
  rooms.flatMap(({ visitor }, i) => (visitor ? [i] : []))
const visit = (part: number, seed: number, more = 0) => {
  const run = newRun({ seed, part, gone: FIRST_VISIT + more })
  const [at] = visitedIn(run)
  return { run, at, room: run.rooms[at] }
}

describe("a visitor from the next part", () => {
  it("is in no castle of the first runs, and nobody comes to the last part", () => {
    for (const seed of SEEDS) {
      expect(visitedIn(newRun({ seed, gone: FIRST_VISIT - 1 }))).toEqual([])
      const last = newRun({ seed, part: LAST_PART, gone: FIRST_VISIT })
      expect(visitedIn(last)).toEqual([])
    }
  })

  it.each(before)(
    "is in each castle after them, alone in a hall: %i",
    (part) => {
      for (const seed of SEEDS) {
        const { run, room, at } = visit(part, seed)
        expect(visitedIn(run)).toHaveLength(1)
        expect(at).not.toBe(run.castle.boss)
        expect(at).not.toBe(run.castle.start)
        const [foe, ...others] = room.foes
        expect(others).toEqual([])
        expect(room.siege?.waves ?? []).toEqual([])
        expect(room.lostFoes).toBe(1)
        expect(hasFoe(part, foe.kind)).toBe(false)
        expect(hasFoe(part + 1, foe.kind)).toBe(true)
      }
    },
  )

  it.each(before)("is another one from run to run, in part %i", (part) => {
    const names = visitorsFor(part)
    expect(names.length).toBeGreaterThan(2)
    const met = names.map((_, more) => visit(part, 3, more).room.foes[0].kind)
    // For one of them there may be no place in a castle, and then the next one comes.
    expect(new Set(met).size).toBeGreaterThanOrEqual(names.length - 1)
  })

  it("has its trunk beside it, on the floor and clear of it", () => {
    for (const part of before) {
      const { room } = visit(part, 2)
      const [foe] = room.foes
      const trunk = room.props.find(({ kind }) => kind === "trunk")
      if (!trunk) throw new Error("It has come without a trunk")
      const { left, right } = boxOfProp(trunk)
      expect(left > foe.x || right < foe.x).toBe(true)
      expect(trunk.y).toBeGreaterThanOrEqual(foe.y)
    }
  })

  it("is as tough as those who live there, and not as at its home", () => {
    const { run, at, room } = visit(0, 1)
    const [{ door }] = run.castle.rooms[at].exits
    const mean = (part: number, key: "health" | "touch") => {
      const all = (parts[part].foes ?? []).filter((name) => {
        const { swarm, helps } = kindOf(name)
        return !swarm && !helps
      })
      return all.reduce((sum, name) => sum + foes[name][key], 0) / all.length
    }
    const locals = (parts[0].foes ?? []).filter((name) => name !== "yolkel")
    const least = (key: "health" | "touch") =>
      locals.reduce((sum, name) => sum + foes[name][key], 0) / locals.length
    enterRoom(run, at, door)
    const { harm, toughness } = mettleOf(run)
    expect(harm * mean(1, "touch")).toBeCloseTo(least("touch"))
    expect(toughness * mean(1, "health")).toBeCloseTo(least("health"))
    // And in the next room all is as ever.
    const { rooms, castle } = run
    const other = rooms.findIndex((one) => one !== room && !one.visitor)
    expect(other).not.toBe(castle.boss)
    enterRoom(run, other, castle.rooms[other].exits[0].door)
    expect(mettleOf(run)).toEqual({ harm: 1, toughness: 1 })
  })

  it("takes the place of a second group only where it has to", () => {
    let [spared, taken] = [0, 0]
    for (let seed = 1; seed <= 30; seed += 1) {
      const run = newRun({ seed, gone: FIRST_VISIT - 1 })
      const plans = run.castle.rooms.map(({ template }) => planOf(template))
      const second = run.rooms.map(({ siege }) => siege?.gates.length === 0)
      const isThere = run.castle.rooms.some(
        ({ template }, i) => rooms[template].kind === "hall" && second[i],
      )
      if (!isThere) continue
      const who = { part: 0, gone: FIRST_VISIT, isNew: () => false }
      inviteOne({ random: seed }, run.castle, run.rooms, plans, who)
      if (second[visitedIn(run)[0]]) taken += 1
      else spared += 1
    }
    expect(spared).toBeGreaterThan(taken * 3)
  })

  it("stays where there is room for it", () => {
    for (const part of before) {
      const { run, at, room } = visit(part, 4)
      enterRoom(run, at, run.castle.rooms[at].exits[0].door)
      run.hero.safeSteps = 1e6
      const [{ x, y }] = room.foes
      play(run, {}, 30)
      expect(room.foes).toHaveLength(1)
      expect(Math.abs(room.foes[0].y - y)).toBeLessThan(200)
      expect(Math.abs(room.foes[0].x - x)).toBeLessThan(600)
    }
  })
})
