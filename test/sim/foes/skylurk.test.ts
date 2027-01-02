import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { beamOf, SNAPS_AT, TELLS_AT } from "@/src/sim/foes/skylurk"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { scatterGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { boxesOf, createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const { mark } = foes.skylurk
const ROOM = `
##############################
#............................#
#............................#
#.......${mark}....................#
#............................#
#............................#
#............................#
#............................#
#............................#
#.......@....................#
##############################
`
const FLOOR = 10 * CELL

const lurkIn = (run: Run) => {
  const lurk = run.rooms[run.at].foes.find(({ kind }) => kind === "skylurk")
  if (!lurk) throw new Error("No skylurk here")
  return lurk
}
const mood = (run: Run) => lurkIn(run).mood

/** Its shutters are open, and its light has got hold of what is under it. */
const open = (picture = ROOM) => {
  const run = runIn(picture)
  playUntil(run, () => (beamOf(lurkIn(run))?.lift ?? 0) > 0)
  return run
}

describe("the skylurk", () => {
  it("comes along the ceiling until it is over the hero", () => {
    const run = runIn(ROOM)
    run.hero.x += 6 * CELL
    playUntil(run, () => (beamOf(lurkIn(run))?.open ?? 0) > 0)
    expect(Math.abs(lurkIn(run).x - run.hero.x)).toBeLessThan(CELL)
    expect(lurkIn(run).y).toBeLessThan(run.hero.y - run.hero.height)
  })

  it("lifts who stands in its light off the floor", () => {
    const run = open()
    playUntil(run, ({ hero }) => hero.y < FLOOR - 3 * CELL)
    expect(run.hero.health).toBe(run.stats.health)
    expect(mood(run)).toBe("windup")
  })

  it("squeezes its shutters shut first, and lets no light out until they are open", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    expect(beamOf(lurkIn(run))?.open).toBe(0)
    playUntil(run, () => beamOf(lurkIn(run))?.open === 1, {}, SNAPS_AT)
    expect(run.hero.y).toBe(FLOOR)
  })

  it("shows that it is about to snap always the same long before", () => {
    const run = open()
    playUntil(run, () => lurkIn(run).moodSteps === TELLS_AT)
    playUntil(run, () => mood(run) === "strike", {}, SNAPS_AT - TELLS_AT)
  })

  it("can be hit at its shutters too while they stand open", () => {
    const run = runIn(ROOM)
    const wide = () => {
      const boxes = boxesOf(lurkIn(run))
      const right = Math.max(...boxes.map((box) => box.right))
      return right - Math.min(...boxes.map((box) => box.left))
    }
    const shut = wide()
    playUntil(run, () => (beamOf(lurkIn(run))?.lift ?? 0) > 0)
    expect(wide()).toBeGreaterThan(shut * 1.5)
    playUntil(run, () => mood(run) === "rest")
    expect(wide()).toBe(shut)
  })

  it("snaps at who has let itself be lifted all the way", () => {
    const run = open()
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
    expect(mood(run)).toBe("strike")
  })

  it("lets go of who walks out of its light, and catches nothing", () => {
    const run = open()
    play(run, { right: true }, 60)
    playUntil(run, () => mood(run) === "rest")
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("sags on its cords once it has snapped, so that a jump gets to it", () => {
    const run = open()
    play(run, { right: true }, 60)
    playUntil(run, () => mood(run) === "strike")
    const high = lurkIn(run).y
    run.hero.x = lurkIn(run).x - 2 * CELL
    playUntil(run, () => lurkIn(run).y > high + 1.5 * CELL, {}, 60)
    expect(mood(run)).toBe("rest")
    const { health } = lurkIn(run)
    for (let i = 0; i < 90 && lurkIn(run).health === health; i += 1) {
      const right = run.hero.x < lurkIn(run).x - CELL
      play(run, { jump: i % 45 < 30, right, attack: i % 2 === 0 }, 1)
    }
    expect(lurkIn(run).health).toBeLessThan(health)
  })

  it("lifts nobody who only stands beside its light", () => {
    const run = open()
    run.hero.x = lurkIn(run).x + 3 * CELL
    run.hero.y = FLOOR
    play(run, {}, 5)
    run.hero.vy = 0
    playUntil(run, () => mood(run) === "strike")
    expect(run.hero.y).toBe(FLOOR)
  })

  it("lifts a friend too, who can do nothing then, and bites it", () => {
    const run = open()
    const { x } = lurkIn(run)
    const beetle = createFoe("candleback", 7, x, FLOOR)
    run.rooms[run.at].foes.push(beetle)
    run.hero.x += 6 * CELL
    run.hero.safeSteps = 1000
    playUntil(run, () => beetle.y < FLOOR - 2 * CELL)
    expect(beetle.dazedSteps).toBeGreaterThan(0)
    playUntil(run, () => mood(run) === "rest")
    expect(beetle.health).toBeLessThan(foes.candleback.health)
  })

  it("draws up gold", () => {
    const run = open()
    const { x } = lurkIn(run)
    run.hero.x += 7 * CELL
    scatterGold(run, 1, x, FLOOR - CELL)
    const [coin] = run.rooms[run.at].loot
    coin.vx = 0
    playUntil(run, () => coin.y < FLOOR - 3 * CELL)
  })

  it("is poked in the eye while it is open: it shuts, and has let go", () => {
    const run = open()
    playUntil(run, ({ hero }) => hero.y < FLOOR - 2 * CELL)
    hurtFoe(run, lurkIn(run), 1, 1)
    playUntil(run, () => mood(run) === "rest", {}, 60)
    expect(beamOf(lurkIn(run))).toBeNull()
    playUntil(run, ({ hero }) => hero.isGrounded, {}, 120)
    expect(run.hero.health).toBe(run.stats.health)
    expect(mood(run)).toBe("rest")
  })

  it("isn't kept shut for good by blows", () => {
    const run = open()
    hurtFoe(run, lurkIn(run), 0.01, 1)
    let since = 0
    playUntil(run, () => {
      since += 1
      const isDue = since % 30 === 0 && mood(run) === "rest"
      if (isDue) hurtFoe(run, lurkIn(run), 0.01, 1)
      return lurkIn(run).attack === ""
    })
  })

  it("lets no light through stone", () => {
    const rows = ROOM.trim().split("\n")
    rows[8] = `#${"#".repeat(18)}${rows[8].slice(19)}`
    const run = runIn(rows.join("\n"))
    for (let i = 0; i < 500; i += 1) {
      play(run, {}, 1)
      expect(run.hero.y).toBe(FLOOR)
    }
  })

  it("doesn't come after who is far away", () => {
    const run = runIn(ROOM)
    run.hero.x = 28 * CELL
    for (let i = 0; i < 400; i += 1) {
      play(run, {}, 1)
      expect(mood(run)).toBe("idle")
    }
    expect(Math.abs(lurkIn(run).x - lurkIn(run).homeX)).toBeLessThan(2 * CELL)
  })
})
