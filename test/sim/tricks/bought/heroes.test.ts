import { describe, expect, it } from "vitest"
import type { HeroName } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { hearBought } from "@/src/sim/tricks/bought"
import type { UpgradeName } from "@/src/sim/upgrades"
import { heroOf } from "@/src/sim/upgrades/tree"
import { play } from "@/test/sim/play"
import { doneBy, foesOf, wearing } from "@/test/sim/tricks/wearing"

const HEALTH = 10_000
const FLOOR = "#...@.c...c....#"

/** A run of the hero whose upgrade it is, and what comes of what its knack tells. */
const telling = (
  name: UpgradeName,
  level: number,
  whats: readonly string[],
  floor = FLOOR,
) => {
  const hero = heroOf(name) as HeroName
  const run = wearing(name, { hero, level, floor })
  play(run, {}, 2)
  const foes = [...foesOf(run)]
  for (const foe of foes) {
    foe.health = HEALTH
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  const done: string[] = []
  for (const what of whats) {
    const { x, y } = foes[0] ?? run.hero
    run.events = [{ type: "knack", hero, what, force: 0, x, y: y - 30 }]
    hearBought(run)
    done.push(...doneBy(run.events, name))
  }
  return { run, foes, done }
}
const lost = (foe: { health: number }) => HEALTH - foe.health
const shotsAfter = (name: UpgradeName, level: number, what: string) =>
  telling(name, level, [what]).run.shots.length
const strike = (run: Run, foe = foesOf(run)[0]) =>
  hurtFoe(run, foe, 10, 1, { kind: "swing", isLight: true })

describe("evensong", () => {
  const ringing = (level: number, blows: number) => {
    const { run, foes } = telling("evensong", level, ["tolled 3"], "#..@.cc.#")
    for (let i = 0; i < blows; i += 1) strike(run, foes[0])
    return lost(foes[1])
  }

  it("has the next blows felt by all around", () => {
    expect(ringing(0, 1)).toBe(0)
    expect(ringing(1, 1)).toBeGreaterThan(0)
    expect(ringing(1, 9)).toBeLessThan(ringing(2, 9))
    expect(ringing(2, 9)).toBeLessThan(ringing(3, 9))
  })
})

describe("what flies off by itself", () => {
  it.each([
    ["rudeFlowers", "open"],
    ["nestEgg", "stole"],
    ["looseShoe", "shoe"],
  ] as const)("comes of %s, and more of it later", (name, what) => {
    expect(shotsAfter(name, 0, what)).toBe(0)
    expect(shotsAfter(name, 1, what)).toBeGreaterThan(0)
    expect(shotsAfter(name, 2, what)).toBeGreaterThan(shotsAfter(name, 1, what))
  })

  it("comes of a flower that catches as well, and of a shoe that is lost", () => {
    expect(shotsAfter("rudeFlowers", 1, "catch")).toBe(0)
    expect(shotsAfter("rudeFlowers", 2, "catch")).toBeGreaterThan(0)
    expect(shotsAfter("looseShoe", 2, "noShoe")).toBe(0)
    expect(shotsAfter("looseShoe", 3, "noShoe")).toBeGreaterThan(0)
  })
})

describe("the baker's dozen", () => {
  it("has a floured foe go off when it is struck", () => {
    const bang = (level: number, isDusty = true) => {
      const { run, foes } = telling(
        "bakersDozen",
        level,
        isDusty ? ["boom"] : [],
        "#..@.cc...#",
      )
      strike(run, foes[0])
      play(run, {}, 12)
      return lost(foes[1])
    }
    expect(bang(1, false)).toBe(0)
    expect(bang(1)).toBeGreaterThan(0)
  })
})

describe("the loose stitch", () => {
  it("trips those around an answered foe, and at last hurts them", () => {
    const answer = (level: number) =>
      telling("looseStitch", level, ["riposte"]).foes[1]
    expect(answer(0).dazedSteps).toBe(0)
    expect(answer(1).dazedSteps).toBeGreaterThan(0)
    expect(answer(2).dazedSteps).toBeGreaterThan(answer(1).dazedSteps)
    expect(lost(answer(2))).toBe(0)
    expect(lost(answer(3))).toBeGreaterThan(0)
  })
})

describe("the sixth bee", () => {
  it("is one more bee at each level", () => {
    const bees = (level: number) => {
      const { knack } = telling("sixthBee", level, []).run.hero
      return knack?.of === "beekeeper" ? knack.bees.length : 0
    }
    expect(bees(1)).toBe(bees(0) + 1)
    expect(bees(2)).toBe(bees(0) + 2)
  })
})

describe("mind the honey", () => {
  it("holds those around a foe that came down, and opens them at last", () => {
    const crash = (level: number) => telling("dripDrip", level, ["crash"])
    expect(crash(0).foes[0].heldSteps).toBe(0)
    expect(crash(1).foes[0].heldSteps).toBeGreaterThan(0)
    const hard = (level: number) => {
      const { run, foes } = crash(level)
      strike(run, foes[0])
      return lost(foes[0])
    }
    expect(hard(3)).toBeGreaterThan(hard(2))
  })
})

describe("the welcome mat", () => {
  const trips = (level: number) => {
    const { run } = telling("welcomeMat", level, [], "#.@.....c.c.c..#")
    play(run, { spell: true }, 1)
    play(run, {}, 30)
    const { knack } = run.hero
    if (knack?.of !== "doorward" || !knack.door) throw new Error("no door")
    for (const foe of foesOf(run)) foe.x = knack.door.x
    return doneBy(play(run, {}, 3), "welcomeMat").length
  }

  it("trips the first who come to the door", () => {
    expect([1, 2, 3].map(trips)).toEqual([1, 2, 3])
  })
})

describe("the second knock", () => {
  it("goes off once more after a burst, and at last twice", () => {
    const knock = (level: number) => {
      const { run, foes } = telling("doorKnocker", level, ["burst 2"])
      const events = play(run, {}, 80)
      return { count: doneBy(events, "doorKnocker").length, foe: foes[0] }
    }
    expect(knock(1).count).toBe(1)
    expect(knock(3).count).toBe(2)
    expect(lost(knock(2).foe)).toBeGreaterThan(lost(knock(1).foe))
  })
})

describe("thunder under the hooves", () => {
  it("leaves fire behind a gallop, and none behind a trot", () => {
    const run = wearing("thunderHooves", {
      hero: "warhorse",
      floor: "#.@............#",
    })
    expect(doneBy(play(run, { right: true }, 20), "thunderHooves")).toEqual([])
    const events = play(run, { right: true }, 90)
    expect(doneBy(events, "thunderHooves").length).toBeGreaterThan(1)
  })
})

describe("the second wave", () => {
  it("rolls to both sides", () => {
    const { run } = telling("secondWave", 1, ["surface"])
    expect(run.shots.map(({ vx }) => Math.sign(vx)).toSorted()).toEqual([-1, 1])
  })
})

describe("the barnacles", () => {
  it("snap at whoever is near when the boat takes a hit, and hold on at last", () => {
    const snap = (level: number) =>
      telling("barnacles", level, ["shield"], "#..@.c.#").foes[0]
    expect(lost(snap(0))).toBe(0)
    expect(lost(snap(1))).toBeGreaterThan(0)
    expect(snap(2).heldSteps).toBe(0)
    expect(snap(3).heldSteps).toBeGreaterThan(0)
  })
})
