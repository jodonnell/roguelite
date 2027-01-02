import { describe, expect, it } from "vitest"
import { rooms } from "@/src/sim/rooms"
import { findNames, findOf } from "@/src/sim/finds"
import { stepOffers } from "@/src/sim/finds/offers"
import { hurtFoe } from "@/src/sim/hurt"
import { type Input, UP_HEARS_STEPS } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { atBoss, play, playUntil, pressUp, runIn } from "../play"

/** Lets the page settle, and presses a key once. */
const press = (run: Run, key: keyof Input) => {
  play(run, {}, 40)
  play(run, { [key]: true }, 1)
  play(run, {}, UP_HEARS_STEPS)
}

/** A hero in a treasure room, beside a chest that takes one more blow. */
const atChest = (seed = 1): Run => {
  const run = runIn(
    `
################
#..............#
#..............#
#..............#
#..............#
#......@.$.....#
################
`,
    { seed },
  )
  const at = run.castle.rooms.findIndex(
    ({ template }) => rooms[template].kind === "treasure",
  )
  run.rooms[at] = run.rooms[run.at]
  run.at = at
  run.rooms[at].props[0].hits = 1
  return run
}
const breakChest = (run: Run) => {
  play(run, { attack: true }, 1)
  return playUntil(run, ({ finds }) => finds.bundles.length > 0, {}, 60)
}
const openBundle = (run: Run) => {
  breakChest(run)
  play(run, {}, 60)
  run.hero.x = run.finds.bundles[0].x
  press(run, "up")
  const { offer } = run.finds
  if (!offer) throw new Error("There are no cards")
  return offer
}

describe("the chest of a treasure room", () => {
  it("has a bundle in it, which opens with up", () => {
    const run = atChest()
    const events = breakChest(run)
    expect(events.map(({ type }) => type)).toContain("bundle")
    play(run, {}, 60)
    expect(run.finds.offer).toBeNull()
    run.hero.x = run.finds.bundles[0].x
    press(run, "up")
    expect(run.finds.offer?.cards).toHaveLength(3)
  })

  it("has one in the first of them only", () => {
    const run = atChest()
    breakChest(run)
    const room = run.rooms[run.at]
    playUntil(run, ({ hero, freeze }) => hero.move === "free" && !freeze)
    room.props = [
      { kind: "chest", id: 77, x: run.hero.x + 100, y: run.hero.y, hits: 1 },
    ]
    play(run, { attack: true }, 1)
    playUntil(run, () => room.props.length === 0, {}, 60)
    play(run, {}, 5)
    expect(run.finds.bundles).toHaveLength(1)
  })

  it("has none in the first part once a hall has left one", () => {
    const run = atChest()
    run.finds.hasFirst = true
    play(run, { attack: true }, 1)
    playUntil(run, () => run.rooms[run.at].props.length === 0, {}, 60)
    play(run, {}, 5)
    expect(run.finds.bundles).toEqual([])
  })

  it("has one further in, whatever a hall has left", () => {
    const run = atChest()
    run.part = 1
    run.finds.hasFirst = true
    breakChest(run)
    expect(run.finds.bundles).toHaveLength(1)
  })

  it("isn't opened from afar", () => {
    const run = atChest()
    breakChest(run)
    run.hero.x = run.finds.bundles[0].x - 300
    press(run, "up")
    expect(run.finds.offer).toBeNull()
  })
})

describe("three cards", () => {
  it("are three finds that the hero doesn't have, others for another seed", () => {
    const offers = [1, 2, 3, 4, 5].map((seed) => {
      const run = atChest(seed)
      run.finds.has = ["lateClock", "pickledBees"]
      return openBundle(run).cards
    })
    for (const cards of offers) {
      expect(new Set(cards).size).toBe(3)
      expect(cards).not.toContain("lateClock")
      expect(cards).not.toContain("pickledBees")
    }
    expect(new Set(offers.map(String)).size).toBeGreaterThan(1)
  })

  it("stop the world while they are looked at", () => {
    const run = atChest()
    openBundle(run)
    const { step } = run
    play(run, { left: true }, 100)
    expect(run.step).toBe(step)
  })

  it("aren't chosen by whoever still hits the chest", () => {
    const run = atChest()
    breakChest(run)
    play(run, {}, 60)
    run.hero.x = run.finds.bundles[0].x
    pressUp(run)
    for (let i = 0; i < 4; i += 1) {
      play(run, { attack: true }, 1)
      play(run, {}, 1)
    }
    expect(run.finds.has).toHaveLength(0)
    expect(run.finds.offer).not.toBeNull()
  })

  it("give the one that is chosen, and the bundle is gone", () => {
    const run = atChest()
    const { cards } = openBundle(run)
    const last = cards.length - 1
    for (let i = 0; i < last; i += 1) press(run, "right")
    press(run, "attack")
    expect(run.finds.has).toEqual([cards[last]])
    expect(run.finds.offer).toBeNull()
    expect(run.finds.bundles).toHaveLength(0)
    const { step } = run
    play(run, {}, 5)
    expect(run.step).toBeGreaterThan(step)
    expect(run.hero.move).toBe("free")
  })

  it("can be left for a cake, which is below them", () => {
    const run = atChest()
    run.hero.health = 1
    const { health } = openBundle(run)
    press(run, "down")
    press(run, "jump")
    const cakes = run.rooms[run.at].loot.filter(({ look }) => look === "cake")
    expect(cakes.map(({ value }) => value)).toEqual([health])
    expect(health).toBeGreaterThan(0)
    expect(run.finds.has).toHaveLength(0)
    expect(run.finds.bundles).toHaveLength(0)
  })

  it("go in three directions, so that there is a choice", () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const run = atChest(seed)
      const themes = openBundle(run).cards.map((name) => findOf(name).theme)
      expect(new Set(themes).size).toBe(3)
    }
  })

  it("have one among them that goes along with what the hero has", () => {
    const places = new Set<number>()
    for (let seed = 1; seed <= 40; seed += 1) {
      const run = atChest(seed)
      run.finds.has = ["pickledBees"]
      const { cards } = openBundle(run)
      const theme = findOf("pickledBees").theme
      const at = cards.findIndex((name) => findOf(name).theme === theme)
      expect(at).toBeGreaterThanOrEqual(0)
      places.add(at)
    }
    expect(places.size).toBe(3)
  })

  it("are still three if only finds are left that are alike", () => {
    const run = atChest()
    const alike = findNames.filter((name) => findOf(name).theme === "fire")
    const others = alike.slice(0, 3)
    run.finds.has = findNames.filter((name) => !others.includes(name))
    expect(openBundle(run).cards.toSorted()).toEqual(others.toSorted())
  })
})

describe("a boss", () => {
  it("leaves no bundle while another one still fights", () => {
    const run = runIn(`
################
#..............#
#..............#
#......@.......#
################
`)
    const { x, y } = run.hero
    const lords = [1, 2].map((id) => createFoe("tollcrab", id, x + id * 90, y))
    run.rooms[run.at].foes = lords
    lords[0].safeSteps = 0
    lords[0].mood = "rest"
    hurtFoe(run, lords[0], lords[0].health, 1)
    expect(run.rooms[run.at].foes).toHaveLength(1)
    stepOffers(run)
    expect(run.finds.bundles).toHaveLength(0)
  })

  it("leaves a bundle too, if the run goes on after it", () => {
    const run = atBoss("bellChamber")
    const [boss] = run.rooms[run.at].foes
    run.hero.x = boss.x
    // It has come down, and has its guard down too.
    boss.safeSteps = 0
    boss.mood = "rest"
    // The only one there is ends the run, and then there is no use for it.
    hurtFoe(run, boss, boss.health, 1)
    play(run, {}, 60)
    expect(run.ending).toBe("won")
    expect(run.finds.bundles).toHaveLength(0)
  })
})
