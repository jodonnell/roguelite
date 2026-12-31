import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { spillCake } from "@/src/sim/loot"
import { type FindName, findOf } from "@/src/sim/finds"
import { TABLE_COST } from "@/src/sim/finds/tableForOne"
import type { Run } from "@/src/sim/state"
import type { Foe } from "@/src/sim/foes/foe"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

const isReady = ({ freeze, hero }: Run) => freeze === 0 && hero.move === "free"
const fell = (run: Run, foe: Foe) => {
  playUntil(run, isReady)
  foe.safeSteps = 0
  foe.health = 1
  run.hero.x = foe.x - 100
  run.hero.facing = 1
  play(run, { attack: true }, 1)
  playUntil(run, () => !run.rooms[run.at].foes.includes(foe), {}, 60)
}
const countOf = (run: Run, find: FindName) => findOf(find).count?.(run) ?? 0
const cakesIn = (run: Run) =>
  run.rooms[run.at].loot.filter(({ look }) => look === "cake")
describe("applause for a jester", () => {
  it("has the others stop and clap when somebody falls", () => {
    const run = fieldWith(["jestersApplause"])
    const other = putFoe(run, 700, { isStill: false })
    const heavy = putFoe(run, -700, { kind: "moonbob", isStill: false })
    fell(run, putFoe(run, 200))
    expect(other.stunSteps).toBeGreaterThan(0)
    expect(other.mood).toBe("idle")
    expect(heavy.stunSteps).toBe(0)
    playUntil(run, () => other.stunSteps === 0)
  })
})

describe("the pickled bees", () => {
  const breakJar = (run: Run) => {
    run.rooms[run.at].props = [
      { kind: "jar", id: 5, x: run.hero.x + 100, y: run.hero.y, hits: 1 },
    ]
    playUntil(run, isReady)
    play(run, { attack: true }, 1)
    playUntil(run, () => run.rooms[run.at].props.length === 0, {}, 60)
  }

  it("come out of a jar, wait for a foe and sting it once each", () => {
    const run = fieldWith(["pickledBees"])
    breakJar(run)
    play(run, {}, 200)
    const bees = countOf(run, "pickledBees")
    expect(bees).toBeGreaterThan(0)
    const foe = putFoe(run, 300)
    play(run, {}, 300)
    expect(lossOf(foe)).toBeGreaterThan(0)
    expect(countOf(run, "pickledBees")).toBe(0)
    const { health } = foe
    play(run, {}, 300)
    expect(foe.health).toBe(health)
  })

  it("are only so many, however many jars there are", () => {
    const run = fieldWith(["pickledBees"])
    for (let i = 0; i < 10; i += 1) breakJar(run)
    const most = countOf(run, "pickledBees")
    breakJar(run)
    expect(countOf(run, "pickledBees")).toBe(most)
  })
})

describe("the gander's cough", () => {
  const coin = (run: Run, value: number) => {
    run.rooms[run.at].loot.push({
      ...run.hero,
      look: "coin",
      value,
      age: 0,
      isTaken: true,
      over: null,
    })
    play(run, {}, 30)
  }

  it("makes eggs of gold, that a jump leaves behind, and they burst", () => {
    const run = fieldWith(["gandersCough"])
    const foe = putFoe(run, 130)
    coin(run, 5)
    expect(countOf(run, "gandersCough")).toBe(0)
    coin(run, 60)
    const eggs = countOf(run, "gandersCough")
    expect(eggs).toBeGreaterThan(0)
    play(run, { jump: true }, 2)
    expect(countOf(run, "gandersCough")).toBe(eggs - 1)
    expect(lossOf(foe)).toBe(0)
    play(run, {}, 100)
    expect(lossOf(foe)).toBeGreaterThan(0)
  })

  it("keeps them while there is nobody to throw them at", () => {
    const run = fieldWith(["gandersCough"])
    coin(run, 60)
    const eggs = countOf(run, "gandersCough")
    play(run, { jump: true }, 2)
    expect(countOf(run, "gandersCough")).toBe(eggs)
  })
})

describe("a table for one", () => {
  it("serves a cake when a room is won, and wants to be paid", () => {
    const run = fieldWith(["tableForOne"])
    run.gold = 100
    const last = putFoe(run, 500)
    fell(run, putFoe(run, 200))
    const { gold } = run
    expect(cakesIn(run)).toHaveLength(0)
    run.gold = 100
    last.health = 1
    fell(run, last)
    expect(gold).toBe(100)
    expect(cakesIn(run)).toHaveLength(1)
    expect(run.gold).toBe(100 - TABLE_COST)
  })

  it("serves nothing for nothing", () => {
    const run = fieldWith(["tableForOne"])
    fell(run, putFoe(run, 200))
    expect(cakesIn(run)).toHaveLength(0)
  })
})

describe("a bottled sunset", () => {
  it("lets the light of a won room out on all foes of the next", () => {
    const run = fieldWith(["bottledSunset"])
    fell(run, putFoe(run, 200))
    expect(countOf(run, "bottledSunset")).toBe(1)
    const foes = [putFoe(run, -700), putFoe(run, 600)]
    playUntil(run, () => foes.every((foe) => lossOf(foe) > 0))
    expect(countOf(run, "bottledSunset")).toBe(0)
    const { health } = foes[0]
    play(run, {}, 300)
    expect(foes[0].health).toBe(health)
  })
})

describe("the dragon's leftovers", () => {
  it("lets the next few swings breathe fire after a cake", () => {
    const run = fieldWith(["dragonsLeftovers"])
    const foe = putFoe(run, run.stats.reach + 120)
    const swing = () => {
      play(run, { attack: true }, 1)
      play(run, {}, 40)
    }
    run.hero.x += 1
    run.hero.facing = 1
    swing()
    expect(lossOf(foe)).toBe(0)
    spillCake(run, run.hero.x, run.hero.y - 40)
    playUntil(run, () => countOf(run, "dragonsLeftovers") > 0)
    const breaths = countOf(run, "dragonsLeftovers")
    swing()
    expect(lossOf(foe)).toBeGreaterThan(0)
    expect(countOf(run, "dragonsLeftovers")).toBe(breaths - 1)
  })

  it("doesn't burn through a wall", () => {
    const run = fieldWith(["dragonsLeftovers"])
    const foe = putFoe(run, run.stats.reach + 120)
    const column = Math.floor((run.hero.x + run.stats.reach + 40) / CELL)
    for (const cells of run.rooms[run.at].grid) cells[column] = "solid"
    spillCake(run, run.hero.x, run.hero.y - 40)
    playUntil(run, () => countOf(run, "dragonsLeftovers") > 0)
    play(run, { attack: true }, 1)
    play(run, {}, 40)
    expect(lossOf(foe)).toBe(0)
  })
})
