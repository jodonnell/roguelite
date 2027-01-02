import { standIn } from "@/test/sim/standIn"
import { describe, expect, it } from "vitest"
import { hurtFoe } from "@/src/sim/hurt"
import { foes, type FoeName } from "@/src/sim/foes"
import { trinketOf } from "@/src/sim/trinkets"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import {
  calm,
  collarOf,
  foeOf,
  foesOf,
  give,
  knackOf,
  magpieIn,
  pressKnack,
} from "./magpie"
import { isFree } from "../look"
import { shieldTheButtress } from "@/test/sim/standIn"

shieldTheButtress()

const NEAR = "#...@.c...........#"

const steal = (run: Run) => {
  const events = pressKnack(run)
  events.push(...playUntil(run, (now) => isFree(now) && now.freeze === 0))
  return events
}

describe("the magpie's theft", () => {
  it.each(Object.keys(foes) as FoeName[])(
    "takes something from a %s",
    (name) => {
      const run = magpieIn(`#...@..${foes[name].mark}..........#`)
      calm(foeOf(run))
      steal(run)
      expect(collarOf(run)).toEqual([trinketOf(name)])
    },
  )

  it("goes through the foe, and out behind it unhurt", () => {
    const run = magpieIn(NEAR)
    const foe = foeOf(run)
    const { health } = run.hero
    steal(run)
    expect(run.hero.x).toBeGreaterThan(foe.x)
    expect(run.hero.facing).toBe(-1)
    expect(run.hero.health).toBe(health)
  })

  it("takes the foe's attack, even in the middle of the wind-up", () => {
    const run = magpieIn(NEAR)
    const foe = foeOf(run)
    foe.mood = "windup"
    steal(run)
    run.hero.safeSteps = 10_000
    const from = run.step
    playUntil(run, () => foe.mood === "windup")
    expect(run.step - from).toBeGreaterThan(200)
  })

  it.each(Object.keys(foes) as FoeName[])(
    "leaves a %s baffled, so that one can stay next to it",
    (name) => {
      const run = magpieIn(`#...@..${foes[name].mark}..........#`)
      const foe = foeOf(run)
      calm(foe)
      steal(run)
      const { health } = run.hero
      // It is itself again after that, only without its trick.
      run.hero.safeSteps = 0
      play(run, {}, 25)
      run.hero.x = foe.x
      play(run, {}, 5)
      expect(run.hero.health).toBe(health)
      const lost = foe.health
      hurtFoe(run, foe, 1, 1, { kind: "swing" })
      expect(foe.health).toBeLessThan(lost)
      // A blow may have been the last for the smallest.
      playUntil(run, () => foe.stunSteps === 0 || foe.health <= 0)
    },
  )

  it("can't rob the same foe again at once, but later", () => {
    const run = magpieIn(NEAR)
    calm(foeOf(run))
    steal(run)
    knackOf(run).collar = []
    steal(run)
    expect(collarOf(run)).toEqual([])
    run.hero.safeSteps = 10_000
    playUntil(run, () => !(foeOf(run).id in knackOf(run).robbed))
    Object.assign(run.hero, { x: foeOf(run).x - 150, facing: 1 })
    steal(run)
    expect(collarOf(run)).toHaveLength(1)
  })

  it("takes the brass from a buttress, which then has no guard", () => {
    const run = magpieIn("#...@..g..........#")
    const foe = foeOf(run)
    foe.mood = "idle"
    foe.facing = -1
    const { health } = foe
    hurtFoe(run, foe, 1, 1, { kind: "swing" })
    expect(foe.health).toBe(health)
    playUntil(run, () => run.freeze === 0)
    steal(run)
    const way = foe.facing < 0 ? 1 : -1
    foe.stunSteps = 0
    hurtFoe(run, foe, 1, way, { kind: "swing" })
    expect(foe.health).toBeLessThan(health)
  })

  it("gets back the gold that was taken from it", () => {
    const run = magpieIn("#...@..v..........#")
    const foe = foeOf(run)
    foe.purse = 40
    steal(run)
    expect(foe.purse).toBe(0)
    const lying = run.rooms[run.at].loot.map(({ value }) => value)
    expect(run.gold + lying.reduce((sum, value) => sum + value, 0)).toBe(40)
  })

  it("lets the boss alone sooner than others", () => {
    const stepsWithout = (mark: string) => {
      const run = magpieIn(`#...@...${mark}.........#`)
      const foe = foeOf(run)
      calm(foe)
      steal(run)
      return knackOf(run).robbed[foe.id].steps
    }
    expect(stepsWithout("X")).toBeLessThan(stepsWithout("c") / 2)
  })

  it("throws what it has before it robs anybody else", () => {
    const run = magpieIn(NEAR)
    calm(foeOf(run))
    give(run, "stamp")
    pressKnack(run)
    expect(run.hero.move).toBe("free")
    expect(collarOf(run)).toEqual([])
    playUntil(run, () => knackOf(run).thrown.length === 0)
    playUntil(run, () => run.freeze === 0)
    steal(run)
    expect(collarOf(run)).toEqual([trinketOf("candleback")])
  })

  it("waits for the end of a dash", () => {
    const run = magpieIn("#...@.c..........c#")
    for (const foe of foesOf(run)) calm(foe)
    play(run, { dash: true }, 1)
    play(run, { spell: true }, 2)
    expect(run.hero.move).toBe("dash")
  })

  it("grabs at the air when there is nothing, which takes a moment", () => {
    const run = magpieIn("#...@.........c...#")
    calm(foeOf(run))
    pressKnack(run)
    expect(isFree(run)).toBe(false)
    playUntil(run, isFree, {}, 40)
    expect(collarOf(run)).toEqual([])
  })

  it("doesn't reach through walls", () => {
    const run = magpieIn("#...@.#c..........#")
    calm(standIn(foeOf(run)))
    steal(run)
    expect(collarOf(run)).toEqual([])
  })

  it("darts down at a foe under it, and gets its jumps back", () => {
    const run = magpieIn("#....@............#")
    run.stats.airJumps = 1
    const other = magpieIn("#....c............#")
    foesOf(run).push(foeOf(other))
    calm(foeOf(run))
    const { hero } = run
    hero.y -= 200
    hero.isGrounded = false
    hero.airJumps = 0
    pressKnack(run, { down: true })
    playUntil(run, () => collarOf(run).length > 0, {}, 60)
    playUntil(run, () => run.freeze === 0)
    expect(hero.airJumps).toBe(1)
    play(run, {}, 3)
    expect(hero.health).toBe(run.stats.health)
  })
})
