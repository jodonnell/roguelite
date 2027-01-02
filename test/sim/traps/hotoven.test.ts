import { overlaps } from "@/src/sim/body"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { litBy, mouthOf } from "@/src/sim/traps/hotoven"
import { middleOf } from "@/src/sim/traps/trap"
import { play, playUntil, runIn } from "../play"
import { comeIn } from "../rooms/getThrough"
import { FLOOR, isHurt, putFoe, putHero, trapIn, until } from "./stage"

/** A kitchen with the oven at its right, and a block of stone and a shelf in it. */
const KITCHEN = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..........................--..#
#..............................#
#..............................#
#.............##...............#
#.............##...............#
#.@...........##...............#
################################
################################
`
const BLOCK = { left: 14 * CELL, right: 16 * CELL }
const kitchen = () => {
  const run = runIn(KITCHEN, {
    traps: [{ kind: "hotoven", column: 4, row: 1, columns: 26, rows: 15 }],
  })
  return { run, trap: trapIn(run) }
}
const inShade = BLOCK.left - CELL * 0.8
const inLight = BLOCK.right + 3 * CELL
const shutIt = (run: Run) => {
  const { x } = mouthOf(trapIn(run))
  putHero(run, x - 2.4 * CELL, 10 * CELL)
  run.hero.isGrounded = true
  run.hero.facing = 1
  play(run, { attack: true }, 3)
  play(run, {}, 30)
}

describe("the oven that is still on", () => {
  it.each(Object.keys(heroes) as HeroName[])(
    "can be shut by the %s, from the last ledge before it",
    (name) => {
      const run = comeIn("ovenDoor", name, 0)
      const { x } = mouthOf(trapIn(run))
      putHero(run, x - 2.8 * CELL, 10 * CELL)
      play(run, {}, 2)
      expect(run.hero.isGrounded).toBe(true)
      run.hero.facing = 1
      play(run, { attack: true }, 3)
      play(run, {}, 40)
      expect(trapIn(run).isSpent).toBe(true)
    },
  )
})

describe("the hot oven", () => {
  it("burns who stands in its light", () => {
    const { run } = kitchen()
    putHero(run, inLight)
    until(run, "strike")
    playUntil(run, isHurt, {}, 10)
  })

  it("does nothing to who stands in the shade of a stone", () => {
    const { run } = kitchen()
    putHero(run, inShade)
    until(run, "strike")
    until(run, "idle")
    expect(isHurt(run)).toBe(false)
  })

  it("does nothing to who stands in the shade of a shelf", () => {
    const { run } = kitchen()
    putHero(run, 26 * CELL)
    until(run, "strike")
    until(run, "idle")
    expect(isHurt(run)).toBe(false)
  })

  it("finds who jumps out of the shade", () => {
    const { run } = kitchen()
    putHero(run, inShade)
    until(run, "strike")
    playUntil(run, isHurt, { jump: true }, 40)
  })

  it("leaves no light behind a stone, and light all over its top", () => {
    const { run } = kitchen()
    putHero(run, inShade)
    until(run, "strike")
    const lit = litBy(trapIn(run))
    const at = (x: number, y: number) =>
      lit.some((box) =>
        overlaps(box, { left: x, right: x + 1, top: y, bottom: y + 1 }),
      )
    expect(at(BLOCK.left - 10, FLOOR * CELL - CELL)).toBe(false)
    expect(at(middleOf(BLOCK), 13 * CELL - 20)).toBe(true)
    expect(at(BLOCK.right + 10, 13 * CELL + 20)).toBe(true)
  })

  it("burns foes in its light, and none in the shade", () => {
    const { run } = kitchen()
    putHero(run, inShade)
    const burnt = putFoe(run, inLight)
    const safe = putFoe(run, inShade - CELL, FLOOR * CELL, "alphabite")
    const [{ health }, { health: whole }] = [burnt, safe]
    until(run, "strike")
    until(run, "rest")
    expect(burnt.health).toBeLessThan(health)
    expect(safe.health).toBe(whole)
  })

  it("stays shut while nobody is in the kitchen", () => {
    const { run, trap } = kitchen()
    putHero(run, trap.box.left - run.hero.width)
    play(run, {}, 600)
    expect(trapIn(run).mood).toBe("idle")
  })

  it("is shut for good by a blow on its door, and pays for that once", () => {
    const { run } = kitchen()
    const { gold } = run
    run.hero.safeSteps = 60
    shutIt(run)
    expect(trapIn(run).isSpent).toBe(true)
    play(run, {}, 900)
    expect(isHurt(run)).toBe(false)
    const { loot } = run.rooms[run.at]
    const lying = loot.reduce((sum, { value }) => sum + value, 0)
    const paid = run.gold - gold + lying
    expect(paid).toBeGreaterThan(0)
    shutIt(run)
    play(run, {}, 60)
    const still = run.rooms[run.at].loot.reduce(
      (sum, one) => sum + one.value,
      0,
    )
    expect(run.gold - gold + still).toBe(paid)
  })

  it("can be shut while it burns, which ends that at once", () => {
    const { run } = kitchen()
    putHero(run, inShade)
    until(run, "strike")
    run.hero.safeSteps = 40
    shutIt(run)
    expect(trapIn(run).mood).not.toBe("strike")
  })
})
