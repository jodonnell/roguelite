import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { swingPhase } from "@/src/sim/hero"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { bellguard } from "@/src/sim/heroes/bellguard"
import { type PropName, PROPS } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "./play"

const foesOf = (run: Run) => run.rooms[run.at].foes
const phase = ({ hero, stats }: Run) => swingPhase(hero, stats)
const isFree = ({ hero }: Run) => hero.move === "free"

/** A foe that does nothing, one cell away from the hero. */
const facing = (
  picture = "#......@cc.....#",
  stats = {},
  hero: HeroName = "bellguard",
) => {
  const run = runIn(
    `
################
#..............#
#..............#
#..............#
#..............#
${picture}
################
`,
    { stats, heir: { name: "Wren", hero, quirk: "storyteller" } },
  )
  run.hero.safeSteps = 10_000
  // They keep still, so that only the sword moves them.
  for (const foe of foesOf(run)) {
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  return run
}
const hitsOf = (events: ReturnType<typeof play>) =>
  events.filter(({ type }) => type === "foeHit")

const swing = (run: Run) => {
  const events = play(run, { attack: true }, 1)
  return [...events, ...playUntil(run, isFree)]
}

describe("a swing", () => {
  it("winds up before it hits, and hits what is before the hero", () => {
    const run = facing("#......@c......#")
    play(run, { attack: true }, 1)
    expect(phase(run)).toBe("windup")
    const [foe] = foesOf(run)
    const { health } = foe
    playUntil(run, () => phase(run) !== "windup")
    expect(phase(run)).toBe("active")
    playUntil(run, isFree)
    expect(foe.health).toBe(health - bellguard.stats.damage)
  })

  it("tells what kind of blow it was", () => {
    const [hit] = hitsOf(swing(facing()))
    expect(hit).toMatchObject({ by: "swing" })
  })

  it("misses what is behind the hero", () => {
    const run = facing("#......c.@.....#")
    expect(hitsOf(swing(run))).toEqual([])
  })

  describe.each(Object.keys(heroes) as HeroName[])("of the %s", (hero) => {
    const { stats } = heroes[hero]
    it.each(["jar", "chest"] as PropName[])(
      "hits a %s that the hero stands in, also at its very edge",
      (kind) => {
        for (const side of [1, -1]) {
          const run = facing("#......@.......#", stats, hero)
          const { left, right } = boxOf(run.hero)
          const touching = (right - left + PROPS[kind].width) / 2 - 1
          const x = run.hero.x + side * touching
          const prop = { kind, id: 999, x, y: run.hero.y, hits: 99 }
          run.rooms[run.at].props = [prop]
          swing(run)
          expect(prop.hits).toBeLessThan(99)
        }
      },
    )
  })

  it("hits each foe once, however many there are", () => {
    const run = facing()
    foesOf(run)[1].x = foesOf(run)[0].x
    expect(hitsOf(swing(run))).toHaveLength(2)
  })

  it("throws a foe back and breaks off what it was doing", () => {
    const run = facing("#......@c......#")
    const [foe] = foesOf(run)
    foe.mood = "windup"
    foe.moodSteps = -10_000
    const { x } = foe
    swing(run)
    expect(foe.x).toBeGreaterThan(x)
    expect(foe.mood).toBe("idle")
  })

  it("stops everything for an instant when it hits", () => {
    const run = facing()
    play(run, { attack: true }, 1)
    playUntil(run, ({ freeze }) => freeze > 0)
    const [foe] = foesOf(run)
    const { x } = foe
    play(run, {}, 1)
    expect(foe.x).toBe(x)
  })

  it("fells a foe that has no health left", () => {
    const run = facing("#......@c......#", { damage: 10_000 })
    const events = swing(run)
    expect(events.map(({ type }) => type)).toContain("foeFell")
    expect(foesOf(run)).toEqual([])
  })

  it("can be done in the air", () => {
    const run = facing("#......@c......#")
    play(run, { jump: true }, 2)
    playUntil(run, ({ hero }) => hero.vy > 0)
    expect(run.hero.isGrounded).toBe(false)
    expect(hitsOf(swing(run))).toHaveLength(1)
  })

  it("follows on another if the key was pressed during it", () => {
    const run = facing("#......@.......#")
    play(run, { attack: true }, 1)
    playUntil(run, () => phase(run) === "recovery")
    play(run, { attack: true }, 1)
    const first = run.hero.swings
    playUntil(run, ({ hero }) => hero.swings > first, {}, 30)
    expect(phase(run)).toBe("windup")
  })

  it("can be broken off by a dash", () => {
    const run = facing("#......@.......#", { dashes: 1 })
    play(run, { attack: true }, 2)
    play(run, { dash: true }, 1)
    expect(run.hero.move).toBe("dash")
  })
})
