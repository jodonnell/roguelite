import { describe, expect, it } from "vitest"
import type { BeekeeperKnack } from "@/src/sim/heroes/knacks/bees/bee"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { apart, HALL, lostBy, wield } from "./wield"

const beesOf = (run: Run) => (run.hero.knack as BeekeeperKnack).bees
const areHome = (run: Run) => beesOf(run).every(({ task }) => task === "home")

const facing = (gap = 200) => {
  const run = wield("tuningFork", HALL)
  apart(run, gap)
  play(run, {}, 1)
  return run
}
const said = (events: ReturnType<typeof play>, what: string) =>
  events.filter((event) => event.type === "craft" && event.what === what)

describe("the tuning fork", () => {
  it("sends all of the bees at once, and has them home soon", () => {
    const run = facing()
    play(run, { attack: true }, 1)
    expect(beesOf(run).every(({ task }) => task === "out")).toBe(true)
    playUntil(run, areHome)
    expect(lostBy(run)).toBeGreaterThan(0)
    const lost = lostBy(run)
    play(run, {}, 90)
    expect(lostBy(run)).toBe(lost)
  })

  it("has them strike together", () => {
    const run = facing()
    const hits: number[] = []
    play(run, { attack: true }, 1)
    while (!areHome(run)) {
      if (play(run, {}, 1).some(({ type }) => type === "foeHit")) {
        hits.push(run.step)
      }
    }
    expect(Math.max(...hits) - Math.min(...hits)).toBeLessThan(12)
  })

  it("is of no use until they are back, and then hums", () => {
    const run = facing()
    const events = play(run, { attack: true }, 1)
    const { length } = said(events, "hums")
    expect(length).toBe(0)
    events.push(...playUntil(run, areHome), ...play(run, {}, 30))
    expect(said(events, "chord")).toHaveLength(1)
    expect(said(events, "hums")).toHaveLength(1)
  })

  it("strikes harder where there is honey", () => {
    const lostAt = (gap: number) => {
      const run = facing(gap)
      play(run, { attack: true }, 1)
      playUntil(run, areHome)
      return lostBy(run)
    }
    expect(lostAt(40)).toBeGreaterThan(1.5 * lostAt(260))
  })

  it("has them carry off whom they have struck", () => {
    const run = facing()
    play(run, { attack: true }, 1)
    playUntil(run, () => beesOf(run).some(({ task }) => task === "sting"))
    play(run, { spell: true }, 12)
    expect((run.hero.knack as BeekeeperKnack).lift?.foe).toBe(
      run.rooms[run.at].foes[0].id,
    )
  })
})
