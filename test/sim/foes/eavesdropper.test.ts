import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { SHUTS_EARS_AT } from "@/src/sim/foes/eavesdropper"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const gossipOf = (run: Run) => {
  const gossip = run.rooms[run.at].foes.find(
    ({ kind }) => kind === "eavesdropper",
  )
  if (!gossip) throw new Error("Nobody listens here")
  return gossip
}
const hootOf = ({ shots }: Run) => shots.find(({ look }) => look === "hoot")

const ROOM = `
####################
#..................#
#..................#
#.........${foes.eavesdropper.mark}........#
#..................#
#..................#
#..................#
#..................#
#.....@............#
####################
`
const FLOOR = 9 * CELL

const shouting = () => {
  const run = runIn(ROOM)
  playUntil(run, () => hootOf(run) !== undefined)
  return run
}

describe("the eavesdropper", () => {
  it("lets itself down its rope until a blow can reach it", () => {
    const run = runIn(ROOM)
    const { x } = gossipOf(run)
    playUntil(run, () => gossipOf(run).mood === "windup")
    const { hero } = run
    expect(gossipOf(run).x).toBe(x)
    expect(gossipOf(run).y).toBeGreaterThan(hero.y - hero.height - CELL)
    expect(gossipOf(run).y).toBeLessThan(hero.y)
  })

  it("comes down for a hero that is far below", () => {
    const rows = ROOM.trim().split("\n")
    const more = Array.from({ length: 8 }, () => rows[1])
    const run = runIn(
      [...rows.slice(0, 5), ...more, ...rows.slice(5)].join("\n"),
    )
    playUntil(run, () => gossipOf(run).mood === "windup")
    expect(gossipOf(run).y).toBeGreaterThan(run.hero.y - run.hero.height - CELL)
  })

  it("swings back before it shouts, and ahead with it", () => {
    const run = runIn(ROOM)
    const { homeX } = gossipOf(run)
    playUntil(run, () => gossipOf(run).moodSteps === SHUTS_EARS_AT)
    const { facing, x } = gossipOf(run)
    expect((x - homeX) * facing).toBeLessThan(0)
    playUntil(run, () => gossipOf(run).mood === "rest", {}, 90)
    expect((gossipOf(run).x - homeX) * facing).toBeGreaterThan(0)
  })

  it("shouts to where the hero was as it shut its ears", () => {
    const run = runIn(ROOM)
    const { hero } = run
    playUntil(run, () => gossipOf(run).moodSteps === SHUTS_EARS_AT)
    const { x, y } = hero
    const wasLeft = x < gossipOf(run).x
    hero.x = wasLeft ? 17 * CELL : 3 * CELL
    playUntil(run, () => hootOf(run) !== undefined, {}, 30)
    const hoot = hootOf(run)
    expect(hoot && hoot.vx < 0).toBe(wasLeft)
    playUntil(run, ({ shots }) => shots.every(({ isEcho }) => isEcho), {}, 120)
    expect(Math.abs((hootOf(run)?.x ?? x) - x)).toBeLessThan(4 * CELL)
    expect(hero.y).toBe(y)
    expect(hero.health).toBe(run.stats.health)
  })

  it("hurts nobody with its body, only with its shout", () => {
    const run = runIn(ROOM)
    playUntil(run, () => hootOf(run) !== undefined)
    run.shots = []
    const { x, y } = gossipOf(run)
    Object.assign(run.hero, { x, y })
    play(run, {}, 1)
    expect(gossipOf(run).mood).toBe("strike")
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("shouts at the hero, and nothing comes back if that hits", () => {
    const run = shouting()
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 90)
    play(run, {}, 2)
    expect(hootOf(run)).toBeUndefined()
    expect(gossipOf(run).attack).not.toBe("startled")
  })

  it("is startled by its own echo when it has missed, and falls down", () => {
    const run = shouting()
    run.hero.x = 17 * CELL
    run.hero.y = 3 * CELL
    run.hero.safeSteps = 1e6
    playUntil(run, () => hootOf(run)?.isEcho === true, {}, 120)
    playUntil(run, () => gossipOf(run).attack === "startled", {}, 200)
    expect(hootOf(run)).toBeUndefined()
    play(run, {}, 60)
    expect(gossipOf(run).y).toBeCloseTo(FLOOR)
    const { health } = gossipOf(run)
    hurtFoe(run, gossipOf(run), 1, 1)
    expect(health - gossipOf(run).health).toBeGreaterThan(1)
    // It climbs up again once it has got over that, past whoever stands there.
    Object.assign(run.hero, { x: gossipOf(run).x, y: FLOOR, safeSteps: 0 })
    playUntil(run, () => gossipOf(run).mood === "windup")
    expect(gossipOf(run).y).toBeLessThan(FLOOR - CELL)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("is hurt and falls down if its shout is hit back at it", () => {
    const run = shouting()
    const { health } = gossipOf(run)
    const isClose = () => {
      const hoot = hootOf(run)
      return (
        !!hoot && Math.hypot(hoot.x - run.hero.x, hoot.y - run.hero.y) < 170
      )
    }
    playUntil(run, isClose, {}, 90)
    run.hero.facing = gossipOf(run).x < run.hero.x ? -1 : 1
    const isBack = () => !hootOf(run) || hootOf(run)?.isEcho === true
    playUntil(run, isBack, { attack: true }, 20)
    playUntil(run, () => gossipOf(run).attack === "startled", {}, 120)
    expect(gossipOf(run).health).toBeLessThan(health)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("hurts whoever is in the way of the echo, foes too", () => {
    const run = shouting()
    run.hero.safeSteps = 1e6
    playUntil(run, () => hootOf(run)?.isEcho === true, {}, 120)
    const hoot = hootOf(run)
    if (!hoot) throw new Error("No echo")
    const between = (hoot.x + gossipOf(run).x) / 2
    const beetle = createFoe("candleback", 7, between, FLOOR)
    beetle.stunSteps = 1000
    run.rooms[run.at].foes.push(beetle)
    playUntil(run, () => beetle.health < foes.candleback.health, {}, 60)
    playUntil(run, () => gossipOf(run).attack === "startled", {}, 200)
  })

  it("lets no echo fly on for nobody", () => {
    const run = shouting()
    run.hero.safeSteps = 1e6
    hurtFoe(run, gossipOf(run), 1000, 1)
    playUntil(run, () => hootOf(run) === undefined, {}, 300)
  })
})
