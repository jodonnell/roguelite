import { describe, expect, it } from "vitest"
import { giftOf, giveGift } from "@/src/sim/happenings/gifts/give"
import type { GiftName } from "@/src/sim/happenings/gifts"
import { handOnLore } from "@/src/sim/happenings/lore"
import { createFoe } from "@/src/sim/stepFoes"
import type { GameEvent } from "@/src/sim/events"
import { play } from "../play"
import {
  actorOf,
  cameOf,
  hall,
  hasGift,
  strikeAt,
  untilOver,
  walkTo,
  witness,
} from "./stage"

/** Lets pots fall for a while on somebody who can take it. */
const potsOn = (gift: GiftName) => {
  const run = hall({ stats: { health: 5000 } })
  const { hero, rooms, at } = run
  hero.health = 5000
  giveGift(run, gift)
  const foe = createFoe("candleback", 1, hero.x + 500, hero.y)
  foe.health = 100_000
  // It stands there and does nothing.
  const events: GameEvent[] = []
  for (let i = 0; i < 3000; i += 1) {
    foe.dazedSteps = 9
    if (i === 0) rooms[at].foes = [foe]
    events.push(...play(run, {}, 1))
  }
  return { run, foe, events }
}

describe("seven years of bad luck", () => {
  it("comes along with whoever stands by it", () => {
    const { run, scene } = witness("goodHome")
    walkTo(run, actorOf(scene, "sevenYears").x)
    untilOver(run)
    expect(hasGift(run, "years")).toBe(true)
    expect(handOnLore(run).homes).toBe(1)
  })

  it("stays behind if it is hit", () => {
    const { run, scene } = witness("goodHome")
    strikeAt(run, actorOf(scene, "sevenYears").x)
    untilOver(run)
    expect(cameOf(run, "goodHome")).toBe("struck")
    expect(handOnLore(run).homes).toBe(0)
  })

  it("is only luck after three homes", () => {
    const { run, scene } = witness("goodHome", { lore: { homes: 3 } })
    walkTo(run, actorOf(scene, "sevenYears").x)
    untilOver(run)
    expect(hasGift(run, "luck")).toBe(true)
  })

  it("has pots fall on foes, and now and then on the hero", () => {
    const { run, foe } = potsOn("years")
    expect(foe.health).toBeLessThan(100_000)
    expect(run.hero.health).toBeLessThan(run.stats.health)
  })

  it("has them fall on nobody but foes once it is luck", () => {
    const { run, foe } = potsOn("luck")
    expect(foe.health).toBeLessThan(100_000)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("shows and tells of each pot well before it falls", () => {
    const { events } = potsOn("years")
    const pots = events.flatMap((event) =>
      event.type === "gift" && ["windup", "breaks"].includes(event.what)
        ? [event.what]
        : [],
    )
    expect(pots.length).toBeGreaterThan(3)
    pots.forEach((what, i) => {
      expect(what).toBe(i % 2 === 0 ? "windup" : "breaks")
    })
  })

  it("misses a hero that steps aside", () => {
    const run = hall({ seed: 2 })
    giveGift(run, "years")
    const { hero } = run
    const gift = giftOf(run, "years")
    if (!gift) throw new Error("No bad luck")
    const above = { x: hero.x, y: hero.y - 400 }
    Object.assign(gift, { ...above, wasX: above.x, wasY: above.y })
    Object.assign(gift.counts, { at: run.at, pot: 1, speed: 0 })
    const { health } = hero
    play(run, { right: true }, 60)
    play(run, {}, 60)
    expect(gift.counts.pot).toBe(0)
    expect(hero.health).toBe(health)
  })
})
