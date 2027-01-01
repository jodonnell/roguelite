import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { planOf } from "@/src/sim/rooms/plans"
import { strikeFurniture } from "@/src/sim/stepFurniture"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"
import { doorsFrom } from "@/src/sim/waysOn"
import { newRun, play, playUntil, runIn } from "../play"

const HALL = `
####################
#..................#
#..................#
#..................#
#..............1...#
#@..........-----..#
#..................#
#..................#
#...2..............#
####################
`
const hall = () => {
  const run = runIn(HALL, { furniture: { 1: "boot", 2: "bootMat" } })
  const [boot, mat] = run.rooms[run.at].pieces
  return { run, boot, mat }
}

/** Kicks it from this side, as a blow does. */
const kick = (run: Run, { x, y }: Piece, way: 1 | -1) => {
  run.hero.facing = way
  run.hero.x = x - way * CELL
  const box = { left: x - 10, right: x + 10, top: y - 20, bottom: y }
  strikeFurniture(run, box, [])
}
const isStill = ({ vx, vy }: Piece) => vx === 0 && vy === 0

const bringHome = ({ run, boot, mat }: ReturnType<typeof hall>) => {
  for (let i = 0; i < 30 && boot.state === ""; i += 1) {
    kick(run, boot, mat.x < boot.x ? -1 : 1)
    play(run, {}, 1)
    playUntil(run, () => boot.state !== "" || isStill(boot))
  }
}

describe("a boot that lies about", () => {
  it("stays where it is until somebody kicks it", () => {
    const { run, boot } = hall()
    const { x, y } = boot
    play(run, {}, 60)
    expect([boot.x, boot.y]).toEqual([x, y])
  })

  it("flies away from whoever kicks it, and comes to lie on something", () => {
    const { run, boot } = hall()
    const { x, y } = boot
    kick(run, boot, -1)
    play(run, {}, 1)
    playUntil(run, () => isStill(boot))
    expect(boot.x).toBeLessThan(x)
    expect(boot.y).toBeGreaterThanOrEqual(y)
    expect(boot.y % CELL).toBe(0)
  })

  it("comes back from a wall, and never lies in a corner", () => {
    const { run, boot } = hall()
    for (let i = 0; i < 12; i += 1) {
      kick(run, boot, 1)
      play(run, {}, 1)
      playUntil(run, () => isStill(boot))
      expect(boot.x).toBeLessThan(18.5 * CELL)
    }
  })

  it("stops beside the other one on its mat", () => {
    const all = hall()
    bringHome(all)
    expect(all.boot.state).not.toBe("")
    expect(Math.abs(all.boot.x - all.mat.x)).toBeLessThan(CELL)
    expect(all.boot.y).toBe(all.mat.y)
  })

  it("pays once, and then both walk off and wait", () => {
    const { run, boot, mat } = hall()
    const { loot } = run.rooms[run.at]
    bringHome({ run, boot, mat })
    playUntil(run, () => boot.state === "walks")
    expect(loot.length).toBeGreaterThan(0)
    expect(mat.state).toBe("bare")
    playUntil(run, () => boot.state === "waits")
    const { x } = boot
    kick(run, boot, 1)
    play(run, {}, 60)
    expect(boot.x).toBe(x)
  })
})

describe("the boots of the Landing", () => {
  it.each([1, 2, 3, 4, 5, 6])(
    "walk to the door that leads on to the lord, in castle %i",
    (seed) => {
      const run = newRun({ seed, part: 1, gone: 9 })
      const { pieces } = run.rooms[run.at]
      const [boot] = pieces.filter(({ kind }) => kind === "boot")
      const [mat] = pieces.filter(({ kind }) => kind === "bootMat")
      Object.assign(boot, { x: mat.x + CELL, y: mat.y, vx: -9 })
      playUntil(run, () => boot.state === "waits", {}, 900)
      const { template, exits } = run.castle.rooms[run.at]
      const side = boot.x < 16 * CELL ? "left" : "right"
      const { doors } = planOf(template)
      const far = doorsFrom(run.castle, run.castle.boss)
      const farBy = (of: string) =>
        exits.flatMap(({ door, to }) =>
          doors[door].side === of ? [far.get(to) ?? Infinity] : [],
        )
      const other = side === "left" ? "right" : "left"
      expect(farBy(side)).toHaveLength(1)
      expect(farBy(side)[0]).toBeLessThanOrEqual(farBy(other)[0] ?? Infinity)
    },
  )
})
