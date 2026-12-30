import { describe, expect, it } from "vitest"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const potOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => potOf(run).mood

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#..............s...#
#............#######
#..@...............#
####################
`

describe("the sloshpot", () => {
  it("winds up, then throws a blot that reaches the hero", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    expect(run.shots).toEqual([])
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, ({ shots }) => shots.length > 0, {}, 10)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 120)
    expect(run.shots).toEqual([])
  })

  it("throws where the hero was, and the blot bursts on the floor", () => {
    const run = runIn(ROOM)
    playUntil(run, ({ shots }) => shots.length > 0)
    const events = playUntil(run, ({ shots }) => shots.length === 0, {
      right: true,
    })
    expect(run.hero.health).toBe(run.stats.health)
    expect(events.map(({ type }) => type)).toContain("burst")
  })

  it("has its blot burst by a swing", () => {
    const run = runIn(ROOM)
    playUntil(run, ({ shots }) => shots.length > 0)
    run.rooms[run.at].foes = []
    const near = ({ hero, shots }: Run) =>
      shots.some(({ x }) => x - hero.x < run.stats.reach + 20)
    playUntil(run, near)
    play(run, { right: true, attack: true }, 1)
    playUntil(run, ({ shots }) => shots.length === 0, {}, 20)
    expect(run.hero.health).toBe(run.stats.health)
  })
})
