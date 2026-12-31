import { describe, expect, it } from "vitest"
import { giftOf, giveGift } from "@/src/sim/happenings/gifts/give"
import { handOnLore } from "@/src/sim/happenings/lore"
import { createFoe } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"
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

const winRoom = (run: Run) => {
  const { hero, rooms, at } = run
  rooms[at].foes = [createFoe("candleback", 1, hero.x + 700, hero.y)]
  play(run, {}, 3)
  rooms[at].foes = []
  play(run, {}, 3)
}

describe("the pig who lends", () => {
  it("gives gold to whoever steps into the heap, and wants more back", () => {
    const { run, scene } = witness("pig")
    walkTo(run, actorOf(scene, "heap").x)
    untilOver(run)
    expect(run.gold).toBeGreaterThan(0)
    expect(giftOf(run, "debt")?.counts.owes).toBeGreaterThan(run.gold)
  })

  it("takes a little for each room that is won, until they are even", () => {
    const run = hall({ gold: 100 })
    giveGift(run, "debt", { owes: 20 })
    winRoom(run)
    expect(run.gold).toBeLessThan(100)
    expect(run.gold).toBeGreaterThan(80)
    winRoom(run)
    expect(run.gold).toBe(80)
    expect(hasGift(run, "debt")).toBe(false)
    winRoom(run)
    expect(run.gold).toBe(80)
  })

  it("never takes what isn't there", () => {
    const run = hall({ gold: 2 })
    giveGift(run, "debt", { owes: 20 })
    winRoom(run)
    expect(run.gold).toBe(0)
    expect(handOnLore(run).debt).toBe(18)
  })

  it("can be broken, but then all others hide their gold", () => {
    const { run, scene } = witness("pig")
    const { goldShare } = run.stats
    strikeAt(run, actorOf(scene, "pig").x)
    untilOver(run)
    expect(cameOf(run, "pig")).toBe("smashed")
    expect(run.stats.goldShare).toBeLessThan(goldShare)
  })
})

describe("what an earlier heir has borrowed", () => {
  const lore = { debt: 30, debtor: "Wren" }

  it("can be paid by standing next to the pig, who thinks well of that", () => {
    const { run, scene } = witness("dueNow", { gold: 100, lore })
    const { goldShare } = run.stats
    walkTo(run, actorOf(scene, "pig").x)
    untilOver(run)
    expect(run.gold).toBe(70)
    expect(run.stats.goldShare).toBeGreaterThan(goldShare)
    expect(handOnLore(run).debt).toBe(0)
  })

  it("is paid bit by bit by whoever hasn't got it", () => {
    const { run, scene } = witness("dueNow", { gold: 10, lore })
    walkTo(run, actorOf(scene, "pig").x)
    untilOver(run)
    expect(run.gold).toBe(10)
    expect(giftOf(run, "debt")?.counts.owes).toBe(30)
    expect(handOnLore(run).debt).toBe(30)
  })

  it("is still there for the next one if nobody cares", () => {
    const { run } = witness("dueNow", { gold: 100, lore })
    untilOver(run)
    expect(run.gold).toBe(100)
    expect(handOnLore(run).debt).toBe(30)
  })

  it("is gone with the pig", () => {
    const { run, scene } = witness("dueNow", { gold: 100, lore })
    strikeAt(run, actorOf(scene, "pig").x)
    untilOver(run)
    expect(handOnLore(run).debt).toBe(0)
    expect(hasGift(run, "wanted")).toBe(true)
  })
})
