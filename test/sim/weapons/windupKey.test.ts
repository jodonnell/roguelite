import { describe, expect, it } from "vitest"
import { craftIn } from "@/src/sim/craft"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { MOST_TURNS } from "@/src/sim/weapons/ways/windupKey"
import { play, playUntil } from "@/test/sim/play"
import { apart, HALL, lostBy, wield } from "./wield"

const keyOf = (run: Run) => craftIn(run.hero, "windupKey")
const foesOf = (run: Run) => run.rooms[run.at].foes
const isFree = ({ hero }: Run) => hero.move === "free"
const whats = (events: ReturnType<typeof play>) =>
  events.flatMap((event) => (event.type === "craft" ? [event.what] : []))

/** Strikes the first foe so often, and leaves it close before the hero. */
const wind = (run: Run, times: number) => {
  for (let i = 0; i < times; i += 1) {
    apart(run, 50)
    run.hero.facing = 1
    play(run, { attack: true }, 1)
    playUntil(run, isFree)
  }
  return apart(run, 50)
}
const dash = (run: Run, steps = 1) => [
  ...play(run, { right: true, dash: true }, 1),
  ...play(run, { right: true }, steps),
]
const isOver = (run: Run) =>
  keyOf(run).whirs.length + keyOf(run).wound.length === 0
/** Another one, so far ahead of the first. */
const putBehind = (run: Run, away: number) => {
  const [first] = foesOf(run)
  const other = createFoe(first.kind, 77, first.x + away, first.y)
  Object.assign(other, { health: 10_000, mood: "rest", moodSteps: -10_000 })
  foesOf(run).push(other)
  return other
}

describe("the wind-up key", () => {
  it("winds up whom it hits, a turn with each hit, and no further than it goes", () => {
    const run = wield("windupKey", HALL)
    wind(run, 1)
    expect(keyOf(run).wound).toMatchObject([{ turns: 1 }])
    wind(run, 1)
    expect(keyOf(run).wound).toMatchObject([{ turns: 2 }])
    wind(run, MOST_TURNS)
    expect(keyOf(run).wound).toMatchObject([{ turns: MOST_TURNS }])
  })

  it("sends off whoever is dashed through, the way of the dash", () => {
    const run = wield("windupKey", HALL)
    const foe = wind(run, 2)
    const { x } = foe
    dash(run)
    playUntil(run, isOver)
    expect(foe.x - x).toBeGreaterThan(3 * CELL)
  })

  it("sends it that way too if a blow has just thrown the hero back", () => {
    const run = wield("windupKey", HALL, { hero: "magpie" })
    const foe = wind(run, 2)
    const { x } = foe
    run.hero.vx = -6
    dash(run)
    playUntil(run, isOver)
    expect(foe.x).toBeGreaterThan(x)
  })

  it("has it hit whom it meets, as well as itself", () => {
    const run = wield("windupKey", HALL)
    const foe = wind(run, 2)
    const other = putBehind(run, 4 * CELL)
    const before = foe.health
    dash(run)
    playUntil(run, isOver)
    expect(other.health).toBeLessThan(10_000)
    expect(foe.health).toBeLessThan(before)
  })

  it("does more the further it was wound", () => {
    const lostAfter = (turns: number) => {
      const run = wield("windupKey", HALL)
      wind(run, turns)
      const before = lostBy(run)
      dash(run)
      playUntil(run, isOver)
      return lostBy(run) - before
    }
    expect(lostAfter(4)).toBeGreaterThan(1.5 * lostAfter(1))
  })

  it("does nothing to one that was not wound", () => {
    const run = wield("windupKey", HALL)
    apart(run, 50)
    expect(whats(dash(run, 20))).toEqual([])
  })

  it("keeps the hero from the touch of whom it lets go", () => {
    const run = wield("windupKey", HALL)
    wind(run, 1)
    run.hero.safeSteps = 0
    const { health } = run.hero
    dash(run)
    playUntil(run, isOver)
    expect(run.hero.health).toBe(health)
  })

  it("goes off inside whoever is too heavy to go anywhere", () => {
    const run = wield("windupKey", HALL)
    const old = foesOf(run)[0]
    const heavy = createFoe("tollcrab", 5, old.x, old.y)
    foesOf(run).splice(0, 1, heavy)
    Object.assign(heavy, { mood: "rest", moodSteps: -10_000 })
    wind(run, 3)
    const { x, health } = heavy
    const events = dash(run, 8)
    expect(whats(events)).toContain("bonk")
    expect(heavy.health).toBeLessThan(health)
    expect(Math.abs(heavy.x - x)).toBeLessThan(CELL)
  })

  it("stops at a wall", () => {
    const run = wield("windupKey", HALL)
    const foe = wind(run, MOST_TURNS)
    const wide = run.rooms[run.at].grid[0].length * CELL
    run.hero.x += wide - 3 * CELL - foe.x
    foe.x = wide - 3 * CELL
    expect(whats(dash(run, 30))).toContain("bonk")
    expect(foe.x).toBeLessThan(wide - CELL)
  })

  it("is let go by the dash of every hero", () => {
    for (const hero of Object.keys(heroes) as HeroName[]) {
      const run = wield("windupKey", HALL, { hero })
      const foe = apart(run, 40)
      keyOf(run).wound = [{ foe: foe.id, turns: 2, since: 0 }]
      expect(whats(dash(run, 30)), hero).toContain("lets")
    }
  })
})
