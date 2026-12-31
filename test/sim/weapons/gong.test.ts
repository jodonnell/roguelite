import { describe, expect, it } from "vitest"
import { craftIn } from "@/src/sim/craft"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { LOUDEST } from "@/src/sim/weapons/ways/gong"
import { play, playUntil } from "@/test/sim/play"
import { apart, EMPTY, HALL, lostBy, wield } from "./wield"

const gongOf = (run: Run) => craftIn(run.hero, "gong")
const isFree = ({ hero }: Run) => hero.move === "free"
const whats = (events: ReturnType<typeof play>) =>
  events.flatMap((event) => (event.type === "craft" ? [event.what] : []))

/** Somebody hits the hero from this side, and it isn't safe from that. */
const beHit = (run: Run, side: 1 | -1 = 1) => {
  run.hero.safeSteps = 0
  const { health } = run.hero
  hurtHero(run, 10, run.hero.x + side * 40)
  return health - run.hero.health
}
/** Strikes once, with the gong as angry as this, and tells what the foe has lost. */
const strikeWith = (hum: number) => {
  const run = wield("gong", HALL)
  apart(run, 50)
  gongOf(run).hum = hum
  play(run, { attack: true }, 1)
  playUntil(run, isFree)
  return { run, lost: lostBy(run) }
}

describe("the offended gong", () => {
  it("takes a hit for whoever strikes just then, and is offended", () => {
    const run = wield("gong", EMPTY)
    play(run, { attack: true }, 2)
    expect(beHit(run)).toBe(0)
    expect(run.hero.move).toBe("swing")
    expect(gongOf(run).hum).toBe(1)
  })

  it("takes none from behind, and none while it isn't swung", () => {
    const run = wield("gong", EMPTY)
    expect(beHit(run)).toBeGreaterThan(0)
    playUntil(run, isFree)
    play(run, { attack: true }, 2)
    expect(beHit(run, -1)).toBeGreaterThan(0)
  })

  it("takes none once the blow is over, so mashing doesn't do", () => {
    const run = wield("gong", EMPTY)
    const { windup, active } = run.stats
    play(run, { attack: true }, 1)
    play(run, {}, windup + active + 1)
    expect(run.hero.move).toBe("swing")
    expect(beHit(run)).toBeGreaterThan(0)
  })

  it("minds it as well when the hero is hurt", () => {
    const run = wield("gong", EMPTY)
    beHit(run)
    expect(gongOf(run).hum).toBe(1)
  })

  it("gets no angrier than it can", () => {
    const run = wield("gong", EMPTY)
    for (let i = 0; i < LOUDEST + 2; i += 1) {
      play(run, { attack: true }, 2)
      beHit(run)
      playUntil(run, isFree)
    }
    expect(gongOf(run).hum).toBe(LOUDEST)
  })

  it("throws back whoever ran into it", () => {
    const run = wield("gong", HALL)
    const foe = apart(run, 200)
    play(run, { attack: true }, 2)
    run.hero.safeSteps = 0
    hurtHero(run, 10, foe.x, { foe })
    expect(foe.stunSteps).toBeGreaterThan(0)
    expect(foe.vx).toBeGreaterThan(0)
  })

  it("hits the harder the more it took, and is calm after that", () => {
    const [calm, cross, furious] = [0, 1, LOUDEST].map(strikeWith)
    expect(cross.lost).toBeGreaterThan(1.3 * calm.lost)
    expect(furious.lost).toBeGreaterThan(1.3 * cross.lost)
    expect(gongOf(furious.run).hum).toBe(0)
  })

  it("is heard by all who stand around, but only if it is offended", () => {
    const lostByOther = (hum: number) => {
      const run = wield("gong", HALL)
      const first = apart(run, 50)
      const behind = createFoe(first.kind, 77, run.hero.x - 90, first.y)
      Object.assign(behind, { health: 900, mood: "rest", moodSteps: -10_000 })
      run.rooms[run.at].foes.push(behind)
      gongOf(run).hum = hum
      play(run, { attack: true }, 1)
      playUntil(run, isFree)
      return 900 - behind.health
    }
    expect(lostByOther(0)).toBe(0)
    expect(lostByOther(LOUDEST)).toBeGreaterThan(0)
  })

  it("keeps what it took until it hits somebody", () => {
    const run = wield("gong", EMPTY)
    gongOf(run).hum = 2
    play(run, { attack: true }, 1)
    playUntil(run, isFree)
    expect(gongOf(run).hum).toBe(2)
  })

  it("is offended by a shot that it is swung at", () => {
    const run = wield("gong", EMPTY)
    const { x, y } = run.hero
    const { reach, windup } = run.stats
    const vx = -6
    // It is there as soon as the gong is.
    const from = x + reach - vx * (windup + 1)
    const flies = { vx, vy: 0, gravity: 0, size: 24, damage: 5 }
    launch(run, { look: "ball", x: from, y: y - 40, ...flies })
    const events = play(run, { attack: true }, 1)
    events.push(...play(run, {}, 20))
    expect(whats(events)).toContain("rings")
    expect(run.shots).toEqual([])
  })

  it("takes a hit in the hands of every hero", () => {
    for (const hero of Object.keys(heroes) as HeroName[]) {
      const run = wield("gong", HALL, { hero })
      apart(run, 60)
      const events = play(run, { attack: true }, 2)
      const lost = beHit(run, run.hero.facing)
      events.push(...play(run, {}, 1))
      expect([hero, lost]).toEqual([hero, 0])
    }
  })
})
