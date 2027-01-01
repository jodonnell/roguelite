import { describe, expect, it } from "vitest"
import type { Bee, BeekeeperKnack } from "@/src/sim/heroes/knacks/bees/bee"
import { DIZZY_STEPS, HEARS } from "@/src/sim/heroes/knacks/bees/bee"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtHero } from "@/src/sim/hurt"
import type { Harm } from "@/src/sim/heroes/knacks/knack"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { upgrades } from "@/src/sim/upgrades"
import { play, playUntil, runIn } from "../play"

/* What honey is good for: without it her bees hardly count, and with it they answer. */

const { reach } = heroes.beekeeper.stats
const NEAR = reach - 10
const FAR = (reach + HEARS) / 2

/** A foe that only stands there, so far from a keeper whom nothing hurts. */
const facing = (away: number, stats: Partial<Stats> = {}) => {
  const run = runIn(
    `
####################
#..................#
#..................#
#..................#
#..................#
#..@.c.............#
####################
`,
    {
      heir: { name: "Wren", hero: "beekeeper", quirk: "storyteller" },
      stats: { ...heroes.beekeeper.stats, ...stats },
    },
  )
  run.hero.safeSteps = 10_000
  const [foe] = run.rooms[run.at].foes
  Object.assign(foe, { health: 1000, mood: "rest", moodSteps: -10_000 })
  foe.x = run.hero.x + away
  play(run, {}, 1)
  return { run, foe }
}
const knackOf = ({ hero }: Run) => hero.knack as BeekeeperKnack
const count = (run: Run, task: Bee["task"]) =>
  knackOf(run).bees.filter((bee) => bee.task === task).length
const point = (run: Run) => play(run, { attack: true }, 1)
const whatOf = (events: Run["events"]) =>
  events.map((event) => (event.type === "knack" ? event.what : event.type))

const hit = (run: Run, by?: Foe) => {
  run.hero.safeSteps = 0
  hurtHero(run, 9, run.hero.x + 1, by && { foe: by })
  run.freeze = 0
}

describe("a bee that comes down on a foe", () => {
  it("doesn't stop it, if there is no honey on it", () => {
    const { run, foe } = facing(FAR)
    point(run)
    const events = playUntil(run, () => count(run, "down") === 1)
    expect(foe.health).toBeLessThan(1000)
    expect(foe.stunSteps).toBe(0)
    expect(whatOf(events)).not.toContain("foeHit")
  })

  it("stops it where there is honey, but not once others are on it", () => {
    const { run, foe } = facing(NEAR)
    point(run)
    playUntil(run, () => count(run, "sting") === 1)
    expect(foe.stunSteps).toBeGreaterThan(0)
    playUntil(run, () => knackOf(run).rest === 0)
    foe.stunSteps = 0
    point(run)
    playUntil(run, () => count(run, "sting") === 2)
    expect(foe.stunSteps).toBe(0)
  })
})

describe("a bee on its foe", () => {
  /** Whether it comes back for that its keeper is suddenly far away. */
  const isBack = (hasHoney: boolean) => {
    const { run, foe } = facing(NEAR)
    point(run)
    playUntil(run, () => count(run, "sting") === 1)
    if (!hasHoney) knackOf(run).honey = {}
    foe.x = run.hero.x + HEARS + 2 * CELL
    knackOf(run).bees[0].x = foe.x
    return whatOf(play(run, {}, 20)).includes("lost")
  }

  it("holds on where there is honey, however far off its keeper is", () => {
    expect(isBack(true)).toBe(false)
    expect(isBack(false)).toBe(true)
  })
})

describe("the bees that guard her", () => {
  const honeyed = (away = NEAR) => {
    const { run, foe } = facing(away)
    knackOf(run).honey[foe.id] = run.step + 100
    return { run, foe }
  }

  it("go for whoever struck at her, if there is honey on it", () => {
    const { run, foe } = honeyed()
    const { health } = run.hero
    hit(run, foe)
    expect(run.hero.health).toBe(health)
    expect(whatOf(run.events)).toContain("roused")
    playUntil(run, () => foe.health < 1000)
    expect(foe.stunSteps).toBeGreaterThan(0)
    // That was all that they had, and they lie at its feet.
    playUntil(run, () => count(run, "down") === 3)
    expect(1000 - foe.health).toBeGreaterThan(3 * run.stats.beeDamage)
  })

  it("lick it clean by that, so that she has to go there again", () => {
    const { run, foe } = honeyed()
    hit(run, foe)
    expect(knackOf(run).honey[foe.id] ?? 0).toBeLessThanOrEqual(run.step)
  })

  it("lie dizzy after that, and can't be picked up at once", () => {
    const { run, foe } = honeyed()
    hit(run, foe)
    playUntil(run, () => count(run, "down") === 3)
    const isPicked = () =>
      whatOf(
        playUntil(run, () => {
          const down = knackOf(run).bees.find(({ task }) => task === "down")
          run.hero.x = down?.x ?? run.hero.x
          return count(run, "down") < 3
        }),
      ).includes("picked")
    const from = run.step
    expect(isPicked()).toBe(true)
    expect(run.step - from).toBeGreaterThan(DIZZY_STEPS)
  })

  it("send home whoever was at it already, before it is swatted", () => {
    const { run, foe } = honeyed()
    point(run)
    playUntil(run, () => count(run, "sting") === 1)
    hit(run, foe)
    expect(count(run, "home")).toBe(2)
  })

  it("go for a lord with honey on him, whatever of his hall has struck her", () => {
    const goFor = (by: Harm["by"]) => {
      const { run, foe } = honeyed()
      foe.kind = "tollcrab"
      run.hero.safeSteps = 0
      hurtHero(run, 9, run.hero.x + 1, by)
      return whatOf(run.events).includes("roused")
    }
    expect(goFor({ piece: "greatScales" })).toBe(true)
    expect(goFor("other")).toBe(true)
    // That is nobody's doing but hers.
    expect(goFor({ quirk: "birthday" })).toBe(false)
  })

  it("only fall down for her if there is none on it", () => {
    const { run, foe } = facing(NEAR)
    hit(run, foe)
    expect(count(run, "down")).toBe(3)
    play(run, {}, 40)
    expect(foe.health).toBe(1000)
  })

  it("find it from far away as well", () => {
    const { run, foe } = honeyed(HEARS + 2 * CELL)
    hit(run, foe)
    playUntil(run, () => foe.health < 1000)
  })
})

describe("her dipper", () => {
  it("dabs honey on who hangs over her, if she points up", () => {
    const over = (up: boolean) => {
      const { run, foe } = facing(0)
      foe.y = run.hero.y - run.hero.height - reach / 2
      play(run, { attack: true, up }, 1)
      return (knackOf(run).honey[foe.id] ?? 0) > run.step
    }
    expect(over(true)).toBe(true)
    expect(over(false)).toBe(false)
  })

  it("gets as high as the swings of all others do", () => {
    const { run, foe } = facing(NEAR)
    const { height } = run.hero
    foe.y = run.hero.y - height - run.stats.over * 0.8
    play(run, { attack: true }, 1)
    expect(knackOf(run).honey[foe.id] ?? 0).toBeGreaterThan(run.step)
  })

  it("is ready sooner with nimble wrists", () => {
    const sentBy = (level: number) => {
      const stats = { ...heroes.beekeeper.stats }
      upgrades.nimbleWrists.change?.(stats, level)
      const { run } = facing(NEAR, stats)
      play(run, { attack: true }, 30)
      return 5 - count(run, "home")
    }
    expect(sentBy(3)).toBeGreaterThan(sentBy(0))
  })
})
