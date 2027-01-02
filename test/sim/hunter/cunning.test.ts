import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { isOpen, vespergilt } from "@/src/sim/foes/vespergilt"
import { CELL } from "@/src/sim/grid"
import { NO_HOARD } from "@/src/sim/hunter/hoard"
import type { Input } from "@/src/sim/input"
import type { ShotLook } from "@/src/sim/shots"
import { hurtFoe } from "@/src/sim/hurt"
import { sendHeirloomBack } from "@/src/sim/hunter/coins"
import { createFoe } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { play, playUntil, runIn } from "../play"

const WIDE = 64
const line = (what: string) => `#${what.repeat(WIDE - 2)}#`
const HALL = [
  "#".repeat(WIDE),
  ...Array.from({ length: 14 }, () => line(".")),
  `#${".".repeat(30)}@${".".repeat(WIDE - 33)}#`,
  "#".repeat(WIDE),
  "#".repeat(WIDE),
].join("\n")

const WREN = { hero: "bellguard", name: "Wren", gold: 500 } as const

/** It has learned so much, and stands so far away in its own shape. */
const facing = (cunning: number, aside = 260, kept = [WREN]) => {
  const run = runIn(HALL)
  const { hero } = run
  const foe = createFoe("vespergilt", 9999, hero.x + aside, hero.y - 60)
  const hoard = { ...NO_HOARD, gold: 1000, kept, cunning }
  run.rooms[run.at].foes = [foe]
  run.hoard = hoard
  Object.assign(foe, { hoard })
  // Only what it does is asked here, not where it goes.
  run.hunter = null
  playUntil(run, () => foe.attack === "stands")
  foe.x = hero.x + aside
  return { run, foe, hero }
}

/** Has it begin this, whatever it would have done. */
const begins = (attack: string, cunning: number, aside = 260) => {
  const now = facing(cunning, aside)
  const { foe } = now
  Object.assign(foe, { attack, solo: attack, mood: "windup", moodSteps: 0 })
  return now
}

const shotsOf = ({ shots }: Run, look: ShotLook) =>
  shots.filter((shot) => shot.look === look)

const lostBy = (
  run: Run,
  keys: (step: number) => Partial<Input>,
  steps: number,
) => {
  const { health } = run.hero
  for (let i = 0; i < steps; i += 1) play(run, keys(i), 1)
  return health - run.hero.health
}

describe("what the hunter learns from heirs", () => {
  it("does nothing new before that", () => {
    const { run, foe, hero } = facing(0)
    const seen = new Set<string>()
    for (let i = 0; i < 40 * STEPS_PER_SECOND; i += 1) {
      hero.safeSteps = 1e9
      foe.health = vespergilt.health
      play(run, {}, 1)
      seen.add(foe.attack)
      expect(run.shots).toEqual([])
    }
    expect([...seen].toSorted()).toEqual(["drop", "purse", "rush", "stands"])
  })
})

describe("the rush that comes back", () => {
  /** It has rushed by, and skids. */
  const skids = (cunning = 1) => {
    const now = begins("rush", cunning, 300)
    const { run, foe, hero } = now
    hero.safeSteps = 1e9
    playUntil(run, () => foe.mood === "strike")
    playUntil(run, () => foe.mood !== "strike")
    return now
  }

  it("isn't there before it has felled anybody", () => {
    expect(skids(0).foe.mood).toBe("rest")
  })

  it("goes back to where the hero is, and is seen before", () => {
    const { run, foe, hero } = skids()
    expect(foe.attack).toBe("turns")
    expect(foe.mood).toBe("windup")
    const side = Math.sign(hero.x - foe.x)
    let warned = 0
    playUntil(run, () => {
      warned += 1
      return foe.mood === "strike"
    })
    expect(warned).toBeGreaterThan(STEPS_PER_SECOND / 2)
    expect(Math.sign(foe.vx)).toBe(side)
    playUntil(run, () => foe.mood === "rest")
  })

  it("hits who stays, and can be jumped too", () => {
    const harm = (keys: (foe: Foe) => Partial<Input>) => {
      const { run, foe, hero } = skids()
      hero.safeSteps = 0
      const { health } = hero
      while (foe.mood !== "rest") play(run, keys(foe), 1)
      return health - hero.health
    }
    expect(harm(() => ({}))).toBeGreaterThan(0)
    expect(
      harm(({ mood, moodSteps }) => ({
        jump: mood === "strike" || moodSteps > 24,
      })),
    ).toBe(0)
  })

  it("is over if it is struck as it skids, but not by what is thrown", () => {
    const { run, foe } = skids()
    hurtFoe(run, foe, 5, 1, { kind: "shot" })
    expect(foe.attack).toBe("turns")
    hurtFoe(run, foe, 5, 1, { kind: "swing" })
    expect(foe.mood).toBe("rest")
  })

  it("doesn't come after who has run off", () => {
    const { run, foe, hero } = begins("rush", 1, 300)
    hero.safeSteps = 1e9
    playUntil(run, () => foe.mood === "strike")
    playUntil(run, () => {
      hero.x = foe.x - 480
      return foe.mood !== "strike"
    })
    expect(foe.mood).toBe("rest")
  })
})

describe("the purse that is a trap", () => {
  /** By then a quick player has seen its hands. */
  const SEEN = 18
  it("is there only once it has learned that", () => {
    const has = (cunning: number) => {
      const { run, foe, hero } = facing(cunning, 130, [])
      let baited = false
      for (let i = 0; i < 40 * STEPS_PER_SECOND; i += 1) {
        hero.safeSteps = 1e9
        foe.health = vespergilt.health
        play(run, {}, 1)
        baited ||= foe.attack === "baits"
      }
      return baited
    }
    expect(has(2)).toBe(false)
    expect(has(3)).toBe(true)
  })

  it("bites who strikes too early, and loses hardly anything by that", () => {
    const { run, foe, hero } = begins("baits", 3, 120)
    play(run, {}, SEEN)
    const { health } = foe
    hurtFoe(run, foe, 20, 1, { kind: "swing" })
    expect(health - foe.health).toBeLessThan(20 / 4)
    expect(foe.attack).toBe("bites")
    expect(foe.mood).toBe("windup")
    const before = hero.health
    playUntil(run, () => foe.mood === "rest")
    expect(hero.health).toBeLessThan(before)
  })

  it("leaves time to get away from the bite", () => {
    const { run, foe, hero } = begins("baits", 3, 120)
    play(run, {}, SEEN)
    hurtFoe(run, foe, 20, 1, { kind: "swing" })
    const { health } = hero
    playUntil(run, () => foe.mood === "rest", { left: true })
    expect(hero.health).toBe(health)
  })

  it("opens in the end, and can be stung then", () => {
    const { run, foe } = begins("baits", 3, 120)
    playUntil(run, () => isOpen(foe))
    hurtFoe(run, foe, 5, 1, { kind: "swing" })
    expect(foe.attack).toBe("stung")
  })

  it("isn't set off by what flies or stays about by itself", () => {
    const { run, foe } = begins("baits", 3, 120)
    play(run, {}, SEEN)
    for (const kind of ["shot", "knack", "find"] as const)
      hurtFoe(run, foe, 5, 1, { kind })
    expect(foe.attack).toBe("baits")
  })

  it("forgives a blow that was on its way before anybody could see it", () => {
    const { run, foe } = begins("baits", 3, 120)
    play(run, {}, SEEN / 2)
    hurtFoe(run, foe, 5, 1, { kind: "swing" })
    expect(foe.attack).toBe("baits")
  })
})

describe("the coins that roll from where it lands", () => {
  const lands = () => {
    const now = begins("drop", 2, 200)
    now.hero.safeSteps = 1e9
    playUntil(now.run, () => now.foe.mood === "rest")
    // Whoever has got out of its way stands beside it.
    now.hero.x = now.foe.x - 4 * CELL
    now.hero.safeSteps = 0
    return now
  }

  it("go both ways along the floor, after they were seen", () => {
    const { run, foe } = lands()
    const coins = shotsOf(run, "crown")
    expect(coins).toHaveLength(2)
    expect(coins.map(({ vx }) => Math.sign(vx)).toSorted()).toEqual([-1, 1])
    expect(coins.every(({ waits }) => (waits ?? 0) > 8)).toBe(true)
    expect(foe.mood).toBe("rest")
  })

  it("hit who stays, and can be jumped or struck", () => {
    const steps = STEPS_PER_SECOND
    const still = (foe: Foe) => Object.assign(foe, { dazedSteps: 1e6 })
    const stays = lands()
    still(stays.foe)
    expect(lostBy(stays.run, () => ({}), steps)).toBeGreaterThan(0)
    const jumps = lands()
    still(jumps.foe)
    const isNear = () =>
      shotsOf(jumps.run, "crown").some(
        ({ x, vx }) => vx < 0 && x - jumps.hero.x < 1.8 * CELL,
      )
    expect(lostBy(jumps.run, () => ({ jump: isNear() }), steps)).toBe(0)
    const strikes = lands()
    still(strikes.foe)
    strikes.hero.facing = 1
    const swing = (i: number) => ({ attack: i % 4 < 2 })
    expect(lostBy(strikes.run, swing, steps)).toBe(0)
  })
})

describe("the things of heirs that it throws", () => {
  const throws = (cunning = 4) => {
    const now = begins("throw", cunning, 380)
    playUntil(now.run, () => shotsOf(now.run, "heirloom").length > 0)
    return now
  }

  it("are of the last that it felled, and come back to it", () => {
    const { run, foe, hero } = throws()
    hero.safeSteps = 1e9
    foe.dazedSteps = 1e6
    const [hat] = shotsOf(run, "heirloom")
    expect(hat.of).toBe("bellguard")
    let farthest = 0
    playUntil(run, () => {
      hero.safeSteps = 1e9
      farthest = Math.max(farthest, Math.abs(hat.x - foe.x))
      return shotsOf(run, "heirloom").length === 0
    })
    expect(farthest).toBeGreaterThan(Math.abs(hero.x - foe.x))
    expect(Math.abs(hat.x - foe.x)).toBeLessThan(2 * CELL)
  })

  it("hit who stays, and can be jumped, there and back", () => {
    const flies = ({ run }: ReturnType<typeof throws>) =>
      shotsOf(run, "heirloom").length > 0
    const stays = throws()
    expect(lostBy(stays.run, () => ({}), 90)).toBeGreaterThan(0)
    const jumps = throws()
    for (const { foe } of [stays, jumps]) foe.dazedSteps = 1e6
    const { health } = jumps.hero
    for (let i = 0; i < 200 && flies(jumps); i += 1) {
      const isNear = shotsOf(jumps.run, "heirloom").some(
        ({ x, vx }) =>
          Math.sign(jumps.hero.x - x) === Math.sign(vx) &&
          Math.abs(x - jumps.hero.x) < 2.6 * CELL,
      )
      play(jumps.run, { jump: isNear || jumps.hero.vy < 0 }, 1)
    }
    expect(jumps.hero.health).toBe(health)
  })

  it("can be struck back at it, which stuns it", () => {
    const { run, foe, hero } = throws()
    hero.facing = 1
    const { health } = foe
    const isNear = () =>
      shotsOf(run, "heirloom").some(
        (shot) => Math.abs(shot.x - hero.x) < 2 * CELL,
      )
    playUntil(run, isNear)
    const events = playUntil(run, () => foe.attack === "stung", {
      attack: true,
    })
    expect(events.some(({ type }) => type === "sentBack")).toBe(true)
    expect(foe.health).toBeLessThan(health)
    expect(shotsOf(run, "heirloom")).toEqual([])
  })

  it("are two, one after the other, once it has felled more", () => {
    const { run, hero } = throws(5)
    let most = 0
    play(run, {}, 90, () => {
      hero.safeSteps = 1e9
      most = Math.max(most, shotsOf(run, "heirloom").length)
      return false
    })
    expect(most).toBe(2)
  })

  it("are still out as it does the next thing", () => {
    const { run, foe, hero } = throws()
    hero.safeSteps = 1e9
    playUntil(run, () => foe.attack !== "throw")
    expect(foe.mood).toBe("windup")
    expect(shotsOf(run, "heirloom")).toHaveLength(1)
    // So it doesn't wear what it has thrown.
    expect(foe.out).toBe(1)
    playUntil(run, () => shotsOf(run, "heirloom").length === 0)
    play(run, {}, 1)
    expect(foe.out).toBe(0)
  })

  it("have it drop that too, if they are struck back", () => {
    const { run, foe, hero } = throws()
    hero.safeSteps = 1e9
    playUntil(run, () => foe.attack !== "throw")
    const [hat] = shotsOf(run, "heirloom")
    sendHeirloomBack(run, hat)
    playUntil(run, () => shotsOf(run, "heirloom").length === 0)
    expect(foe.attack).toBe("stung")
  })

  it("aren't there if it has none", () => {
    const { run, foe, hero } = facing(4, 300, [])
    for (let i = 0; i < 30 * STEPS_PER_SECOND; i += 1) {
      hero.safeSteps = 1e9
      foe.health = vespergilt.health
      play(run, {}, 1)
      expect(foe.attack).not.toBe("throw")
    }
  })
})

describe("the rain of the family's own gold", () => {
  const rains = () => {
    const now = begins("rain", 6, 200)
    playUntil(now.run, () => shotsOf(now.run, "florin").length > 0)
    return now
  }

  it("is seen over the hero before it falls, and hits who stays", () => {
    const { run, hero } = rains()
    const coins = shotsOf(run, "florin")
    expect(coins.length).toBeGreaterThan(3)
    for (const { waits, y } of coins) {
      expect(waits ?? 0).toBeGreaterThan(STEPS_PER_SECOND / 3)
      expect(y).toBeLessThan(hero.y - 2 * hero.height)
    }
    expect(lostBy(run, () => ({}), 100)).toBeGreaterThan(0)
  })

  it("has gaps to stand in", () => {
    const { run, foe, hero } = rains()
    const { health } = hero
    for (let i = 0; i < 400 && foe.attack === "rain"; i += 1) {
      const all = shotsOf(run, "florin")
      // Those that wait the shortest are down first.
      const now = all.filter(({ y }) => y < hero.y - hero.height)
      const near = now.find(({ x }) => Math.abs(x - hero.x) < 52)
      const goes = near ? { [near.x > hero.x ? "left" : "right"]: true } : {}
      play(run, goes, 1)
    }
    expect(hero.health).toBe(health)
  })

  it("ends with the hunter itself, when the last coins are down", () => {
    const { run, foe, hero } = rains()
    hero.safeSteps = 1e9
    playUntil(run, () => foe.attack !== "rain" || foe.mood === "rest")
    expect(foe.attack).toBe("drop")
    expect(foe.mood).toBe("windup")
    playUntil(run, () => foe.mood === "strike")
    playUntil(run, () => foe.mood === "rest")
    expect(shotsOf(run, "florin")).toEqual([])
  })

  it("is paid out of its hoard, and can be gathered", () => {
    const { run } = rains()
    const { gold } = run.hoard
    run.hero.safeSteps = 1e9
    play(run, {}, 90)
    const lying = run.rooms[run.at].loot.reduce(
      (all, { value }) => all + value,
      0,
    )
    expect(run.gold + lying).toBeGreaterThan(0)
    expect(run.hoard.gold + run.gold + lying).toBe(gold)
  })
})
