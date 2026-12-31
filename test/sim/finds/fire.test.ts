import { describe, expect, it } from "vitest"
import type { FindName } from "@/src/sim/finds"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { Foe } from "@/src/sim/foes/foe"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

const burns = (run: Run, foe: Foe) =>
  run.finds.burning.some(({ foe: id }) => id === foe.id)
const swing = (run: Run) => {
  playUntil(run, ({ freeze, hero }) => freeze === 0 && hero.move === "free")
  run.hero.facing = 1
  play(run, { attack: true }, 1)
  play(run, {}, 40)
}

describe("the dragon's leftovers", () => {
  it("has every swing breathe fire, farther than the swing itself", () => {
    const run = fieldWith(["dragonsLeftovers"])
    const foe = putFoe(run, run.stats.reach + 120)
    for (let i = 0; i < 3; i += 1) {
      const { health } = foe
      run.finds.burning = []
      swing(run)
      expect(foe.health).toBeLessThan(health)
      expect(burns(run, foe)).toBe(true)
    }
    const plain = fieldWith([])
    const other = putFoe(plain, plain.stats.reach + 120)
    swing(plain)
    expect(lossOf(other)).toBe(0)
  })

  it("doesn't burn through a wall", () => {
    const run = fieldWith(["dragonsLeftovers"])
    const foe = putFoe(run, run.stats.reach + 120)
    const column = Math.floor((run.hero.x + run.stats.reach + 40) / CELL)
    for (const cells of run.rooms[run.at].grid) cells[column] = "solid"
    swing(run)
    expect(lossOf(foe)).toBe(0)
  })
})

describe("a bottled sunset", () => {
  it("sets all foes of a room alight, a moment after one has come in", () => {
    const run = fieldWith(["bottledSunset"])
    run.finds.at = -1
    const foes = [putFoe(run, -700), putFoe(run, 600)]
    play(run, {}, 5)
    expect(run.finds.burning).toHaveLength(0)
    playUntil(run, () => foes.every((foe) => burns(run, foe)))
  })

  it("does it once in a room, and again in the next", () => {
    const run = fieldWith(["bottledSunset"])
    const foe = putFoe(run, 400)
    playUntil(run, () => burns(run, foe))
    playUntil(run, () => run.finds.burning.length === 0, {}, 400)
    play(run, {}, 700)
    expect(run.finds.burning).toHaveLength(0)
    run.finds.at = -1
    playUntil(run, () => burns(run, foe))
  })

  it("also gets those who come a little later", () => {
    const run = fieldWith(["bottledSunset"])
    putFoe(run, 400)
    playUntil(run, () => run.finds.burning.length > 0)
    const late = putFoe(run, -500)
    playUntil(run, () => burns(run, late), {}, 60)
  })
})

describe.each(["cometOnALeash", "quarrelsomeKettle"] as const)("%s", (find) => {
  it("sets alight whom it touches", () => {
    const run = fieldWith([find])
    const foe = putFoe(run, find === "cometOnALeash" ? 130 : -40)
    play(run, { right: true, dash: true }, 1)
    playUntil(run, () => burns(run, foe), {}, 200)
  })
})

describe("the potter's apology", () => {
  const fellBeside = (finds: readonly FindName[], isCopy = false) => {
    const run = fieldWith(finds, { ownAttack: null })
    const beside = putFoe(run, 270)
    putFoe(run, 100, { health: 1 }).isCopy = isCopy
    swing(run)
    play(run, {}, 30)
    return { run, beside }
  }

  it("has whoever falls explode, and set the others alight", () => {
    expect(lossOf(fellBeside([]).beside)).toBe(0)
    const { run, beside } = fellBeside(["pottersApology"])
    expect(lossOf(beside)).toBeGreaterThan(0)
    expect(burns(run, beside)).toBe(true)
  })

  it("goes from one to the next", () => {
    const run = fieldWith(["pottersApology"])
    putFoe(run, 100, { health: 1 })
    for (const away of [230, 360, 490]) putFoe(run, away, { health: 5 })
    swing(run)
    play(run, {}, 200)
    expect(run.rooms[run.at].foes).toHaveLength(0)
  })

  it("does nothing for a copy", () => {
    expect(lossOf(fellBeside(["pottersApology"], true).beside)).toBe(0)
  })
})
