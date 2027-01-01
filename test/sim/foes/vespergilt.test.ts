import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { BAT_SPEED, isBat, isOpen, REACH } from "@/src/sim/foes/vespergilt"
import type { Foe } from "@/src/sim/foes/foe"
import { isOpen as liesOpen } from "@/src/sim/foes/opening"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import { createFoe } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"
import { statsOf } from "../grown"
import { mayBegin } from "@/src/sim/turns"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { play, playUntil, runIn } from "../play"

const WIDE = 64
const line = (what: string) => `#${what.repeat(WIDE - 2)}#`
const HALL = [
  "#".repeat(WIDE),
  ...Array.from({ length: 14 }, () => line(".")),
  `#${".".repeat(20)}@${".".repeat(WIDE - 23)}#`,
  "#".repeat(WIDE),
  "#".repeat(WIDE),
].join("\n")

const meet = (aside: number, hero: HeroName = "bellguard") => {
  const run = runIn(HALL, { stats: heroes[hero].stats })
  run.hunter = null
  const foe = createFoe("vespergilt", 1, run.hero.x + aside, run.hero.y - 60)
  run.rooms[run.at].foes = [foe]
  return { run, foe, hero: run.hero }
}

/** Has it begin this attack, in its own shape, with the hero so far away. */
const at = (attack: string, aside: number) => {
  const now = meet(aside)
  playUntil(now.run, () => now.foe.attack === "stands")
  now.hero.x = now.foe.x - aside
  const others = ["rush", "purse", "drop"].filter((one) => one !== attack)
  playUntil(now.run, () => {
    // What it did last it doesn't do again.
    if (now.foe.attack === "stands") now.foe.solo = others[0]
    if (attack === "drop") now.foe.solo = "rush"
    return now.foe.attack === attack
  })
  return now
}

const harm = (run: Run, keys: (step: number) => Partial<Input>, foe: Foe) => {
  const { health } = run.hero
  for (let i = 0; i < 200 && foe.mood !== "rest"; i += 1) play(run, keys(i), 1)
  return health - run.hero.health
}

describe("the vespergilt as a bat", () => {
  it("harms nobody, and flies slower than the slowest hero runs", () => {
    const slowest = Math.min(
      ...Object.values(heroes).map(({ stats }) => stats.speed),
    )
    expect(Math.max(...BAT_SPEED)).toBeLessThan(slowest * 0.8)
    const { run, foe } = meet(600)
    const { health } = run.hero
    playUntil(run, () => {
      expect(Math.hypot(foe.vx, foe.vy)).toBeLessThan(slowest)
      return !isBat(foe)
    })
    expect(run.hero.health).toBe(health)
  })

  it("only takes its own shape within reach, and warns of that", () => {
    const { run, foe, hero } = meet(900)
    playUntil(run, () => foe.attack === "dons")
    expect(Math.abs(foe.x - hero.x)).toBeLessThanOrEqual(REACH)
    expect(foe.mood).toBe("windup")
  })

  it("loses only half as much by a blow", () => {
    const { run, foe } = meet(900)
    const { health } = foe
    hurtFoe(run, foe, 20, 1)
    const asBat = health - foe.health
    playUntil(run, () => foe.attack === "stands")
    const before = foe.health
    hurtFoe(run, foe, 20, 1)
    expect(before - foe.health).toBeCloseTo(asBat * 2)
  })

  it("loses hardly anything on its way out", () => {
    const { run, foe } = meet(900)
    const lostBy = () => {
      const { health } = foe
      hurtFoe(run, foe, 20, 1)
      return health - foe.health
    }
    const asBat = lostBy()
    foe.hunt = { to: { x: 0, y: 0 }, mayTurn: false, hunger: 1 }
    expect(lostBy()).toBeLessThan(asBat / 2)
  })
})

describe("the vespergilt itself", () => {
  it("rises from a rush over a slope, and not with its feet in it", () => {
    const { run, foe } = meet(600)
    const { grid } = run.rooms[run.at]
    const row = grid.length - 3
    const column = 50
    grid[row][column] = "up"
    for (let i = column + 1; i < WIDE; i += 1) grid[row][i] = "solid"
    const ground = (row + 0.5) * CELL
    Object.assign(foe, { x: (column + 0.5) * CELL, y: ground - 10 })
    Object.assign(foe, { width: 140, height: 96, attack: "rush" })
    Object.assign(foe, { mood: "rest", moodSteps: 1 })
    play(run, {}, 2)
    expect(foe.height).toBeGreaterThan(96)
    expect(isStoneAt(grid, foe.x, foe.y - 1)).toBe(false)
  })

  it("rushes right through whoever stays, and one can jump over it", () => {
    const stays = at("rush", 300)
    expect(harm(stays.run, () => ({}), stays.foe)).toBeGreaterThan(0)
    const jumps = at("rush", 300)
    let since = -1
    const keys = () => {
      if (jumps.foe.mood === "strike") since += 1
      return { jump: jumps.foe.moodSteps > 38 || since >= 0 }
    }
    expect(harm(jumps.run, keys, jumps.foe)).toBe(0)
  })

  it("shuts its purse on whoever stays, and one can walk out of it", () => {
    const stays = at("purse", 120)
    expect(harm(stays.run, () => ({}), stays.foe)).toBeGreaterThan(0)
    const walks = at("purse", 120)
    expect(harm(walks.run, () => ({ left: true }), walks.foe)).toBe(0)
  })

  it("draws the hero nearer while its purse is open", () => {
    const { run, foe, hero } = at("purse", 200)
    playUntil(run, () => isOpen(foe))
    const far = Math.abs(foe.x - hero.x)
    play(run, {}, 20)
    expect(Math.abs(foe.x - hero.x)).toBeLessThan(far - 20)
  })

  it("is stung by a blow into the open lining, and shuts it", () => {
    const { run, foe } = at("purse", 120)
    playUntil(run, () => isOpen(foe))
    hurtFoe(run, foe, 5, 1, { kind: "swing" })
    expect(foe.mood).toBe("rest")
    expect(foe.attack).toBe("stung")
  })

  it("comes down from above on whoever stays, but not on who goes on", () => {
    const stays = at("drop", 250)
    expect(harm(stays.run, () => ({}), stays.foe)).toBeGreaterThan(0)
    const goes = at("drop", 250)
    expect(harm(goes.run, () => ({ left: true }), goes.foe)).toBe(0)
  })

  it.each([
    ["in the open", 0],
    ["with a wall behind", 1],
  ])("stands before a hero who stays, not in it, %s", (_, byWall) => {
    const { run, foe, hero } = meet(300)
    if (byWall) hero.x = CELL + hero.width / 2
    foe.x = hero.x + 300
    let stood = 0
    playUntil(run, () => {
      const isStanding = foe.attack === "stands" && foe.moodSteps > 8
      if (!isStanding) return stood > 2
      if (foe.moodSteps === 9) stood += 1
      const away = Math.abs(foe.x - hero.x)
      expect(away).toBeGreaterThan((foe.width + hero.width) / 2)
      return false
    })
  })

  /** How often it strikes before it stands and looks again, with the hero so far away. */
  const goesOn = (change: (foe: Foe, run: Run) => void) => {
    const { run, foe } = meet(260)
    run.hero.safeSteps = 1e9
    playUntil(run, () => foe.attack === "stands")
    change(foe, run)
    let strikes = 0
    playUntil(run, () => foe.mood === "windup")
    playUntil(run, () => {
      if (foe.mood === "strike" && foe.moodSteps === 0) strikes += 1
      return foe.attack === "stands"
    })
    return strikes
  }
  const smells = (hunger: number) => (foe: Foe) => {
    foe.hunt = { to: null, mayTurn: true, hunger }
  }

  it("strikes more than once in a go, and more often for more gold", () => {
    const poor = goesOn(smells(0.3))
    expect(poor).toBeGreaterThan(1)
    expect(goesOn(smells(0.8))).toBeGreaterThan(poor)
  })

  it("strikes more often in a go once it is badly hurt", () => {
    const hurt = goesOn((foe) => {
      smells(0.3)(foe)
      foe.health *= 0.4
    })
    expect(hurt).toBeGreaterThan(goesOn(smells(0.3)))
  })

  it("ends its go if the hero has run off by then", () => {
    const { run, foe, hero } = meet(260)
    hero.safeSteps = 1e9
    smells(0.8)(foe)
    playUntil(run, () => foe.mood === "strike")
    hero.x = foe.x + 520
    playUntil(run, () => foe.mood === "rest")
    playUntil(run, () => {
      hero.x = foe.x + 450
      expect(foe.mood).toBe("rest")
      return foe.moodSteps > STEPS_PER_SECOND / 2
    })
  })

  it("warns of each strike of a go", () => {
    const { run, foe } = meet(260)
    run.hero.safeSteps = 1e9
    let warned = 0
    let strikes = 0
    let before = foe.mood
    playUntil(
      run,
      () => {
        if (foe.mood === "strike" && before !== "strike") {
          expect(warned).toBeGreaterThan(STEPS_PER_SECOND / 2)
          strikes += 1
        }
        warned = foe.mood === "windup" ? warned + 1 : 0
        before = foe.mood
        return strikes > 12
      },
      {},
      6000,
    )
  })

  it("wraps its cloak around itself in a go, but not as it breathes", () => {
    const lostBy = (attack: string, mood: Foe["mood"]) => {
      const { run, foe } = at(attack, attack === "purse" ? 120 : 300)
      playUntil(
        run,
        () => foe.mood === mood && (mood === "rest" || foe.moodSteps > 12),
      )
      const { health } = foe
      hurtFoe(run, foe, 20, 1)
      return health - foe.health
    }
    expect(lostBy("rush", "windup")).toBeLessThan(lostBy("rush", "rest"))
    expect(lostBy("purse", "windup")).toBeCloseTo(lostBy("rush", "rest"))
  })

  it("lies open as it breathes, and not as it gathers itself to go on", () => {
    const { run, foe, hero } = meet(260)
    hero.safeSteps = 1e9
    playUntil(run, () => foe.mood === "strike")
    expect(liesOpen(foe, run)).toBe(false)
    playUntil(run, () => liesOpen(foe, run))
    const { attack } = foe
    playUntil(run, () => !liesOpen(foe, run))
    expect([attack, "stands"]).toContain(foe.attack)
  })

  it("breathes after a go, but less if somebody stays right beside it", () => {
    const breathes = (aside: number) => {
      const { run, foe, hero } = meet(260)
      hero.safeSteps = 1e9
      let longest = 0
      playUntil(run, () => foe.attack === "stands")
      playUntil(run, () => foe.mood === "strike")
      playUntil(run, () => {
        if (foe.mood === "rest") {
          hero.x = foe.x + aside
          longest = Math.max(longest, foe.moodSteps)
        }
        return foe.attack === "stands"
      })
      return longest
    }
    const beside = breathes(130)
    // There is time for a blow or two.
    expect(beside).toBeGreaterThan(STEPS_PER_SECOND / 2)
    expect(breathes(340)).toBeGreaterThan(beside * 1.4)
  })

  it("leaves most young heirs on their feet after three hits, but not after many more", () => {
    const hitsOn = (hero: HeroName) => {
      const { run } = meet(300, hero)
      const heir = { name: "Wren", hero, quirk: "storyteller" as const }
      run.stats = statsOf(heir, {})
      run.hero.health = run.stats.health
      const events = playUntil(run, ({ ending }) => !!ending, {}, 6000)
      return events.filter(({ type }) => type === "heroHurt").length
    }
    const hits = (Object.keys(heroes) as HeroName[])
      .map(hitsOn)
      .toSorted((a, b) => a - b)
    const middle = hits[Math.floor(hits.length / 2)]
    expect(hits[0]).toBeGreaterThan(2)
    expect(middle).toBeGreaterThan(3)
    expect(middle).toBeLessThan(8)
  })

  it("is a bat again once the hero is out of its reach", () => {
    const { run, foe, hero } = meet(200)
    playUntil(run, () => foe.attack === "stands")
    hero.x = foe.x + 20 * CELL
    playUntil(run, () => isBat(foe))
    expect(foe.attack).toBe("")
  })

  it("has all others hold their breath, and rushes through them", () => {
    const { run, foe, hero } = at("rush", 400)
    const other = createFoe("puddlewick", 2, hero.x + 150, hero.y)
    run.rooms[run.at].foes.push(other)
    run.hunter = { foe, room: run.at, isBeaten: false } as Run["hunter"]
    expect(mayBegin(other, run)).toBe(false)
    run.hunter = null
    const { health } = other
    playUntil(run, () => foe.mood === "rest")
    expect(other.health).toBeLessThan(health)
  })

  it.each(Object.keys(heroes) as HeroName[])(
    "is left behind by the %s, by running alone",
    (name) => {
      const { run, foe, hero } = meet(250, name)
      hero.x = WIDE * CELL * 0.35
      foe.x = hero.x - 250
      const { health } = hero
      playUntil(run, () => hero.x > (WIDE - 4) * CELL, { right: true }, 900)
      expect(hero.health).toBe(health)
      expect(hero.x - foe.x).toBeGreaterThan(REACH)
    },
  )

  it("is as large as it is hit", () => {
    const { run, foe } = meet(300)
    playUntil(run, () => foe.attack === "stands")
    const { top, bottom } = boxOf(foe)
    expect(bottom - top).toBeGreaterThan(run.hero.height)
  })
})
