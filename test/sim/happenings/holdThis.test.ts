import { describe, expect, it } from "vitest"
import type { Lore } from "@/src/sim/happenings/happening"
import { giftOf, giveGift, stepGifts } from "@/src/sim/happenings/gifts/give"
import { hurtHero } from "@/src/sim/hurt"
import { atBoss, newRun, play } from "../play"
import {
  actorOf,
  cameOf,
  hasGift,
  strikeAt,
  untilOver,
  untilPart,
  walkTo,
  witness,
} from "./stage"

const cameSo = (what: string): Partial<Lore> => ({
  came: { holdThis: { what, who: "Wren" } },
})

describe("the parcel of a hatstand", () => {
  it("is held by whoever stands over it", () => {
    const { run, scene } = witness("holdThis")
    untilPart(run, "waits")
    walkTo(run, actorOf(scene, "parcel").x)
    untilOver(run)
    expect(hasGift(run, "parcel")).toBe(true)
  })

  it("opens at a blow, and warms a little", () => {
    const { run, scene } = witness("holdThis")
    run.hero.health = 20
    untilPart(run, "waits")
    strikeAt(run, actorOf(scene, "parcel").x)
    untilOver(run)
    expect(cameOf(run, "holdThis")).toBe("opened")
    expect(run.hero.health).toBeGreaterThan(20)
    expect(hasGift(run, "parcel")).toBe(false)
  })

  it("has a lock when somebody has opened the last one", () => {
    const { run, scene } = witness("holdThis", { lore: cameSo("opened") })
    untilPart(run, "waits")
    strikeAt(run, actorOf(scene, "parcel").x)
    untilOver(run)
    expect(cameOf(run, "holdThis")).not.toBe("opened")
  })

  it("is a better one for a family that has held one", () => {
    const holdsWith = (lore: Partial<Lore>) => {
      const { run, scene } = witness("holdThis", { lore })
      untilPart(run, "waits")
      walkTo(run, actorOf(scene, "parcel").x)
      untilOver(run)
      return giftOf(run, "parcel")?.counts.holds ?? 0
    }
    expect(holdsWith(cameSo("held"))).toBeGreaterThan(holdsWith({}))
  })

  it("opens at the lord's when the hero has little health left", () => {
    const run = atBoss("bellChamber")
    giveGift(run, "parcel")
    play(run, {}, 5)
    expect(hasGift(run, "parcel")).toBe(true)
    run.hero.health = 10
    play(run, {}, 2)
    expect(run.hero.health).toBeGreaterThan(10)
    expect(hasGift(run, "parcel")).toBe(false)
  })

  it("holds less each time that the hero is hit", () => {
    const run = newRun()
    giveGift(run, "parcel")
    const holds = giftOf(run, "parcel")?.counts.holds
    run.rooms[run.at].foes = []
    hurtHero(run, 5, 0)
    stepGifts(run)
    expect(giftOf(run, "parcel")?.counts.holds).toBeLessThan(holds ?? 0)
  })
})
