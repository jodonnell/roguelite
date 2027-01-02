import { describe, expect, it } from "vitest"
import type { Bee, BeekeeperKnack } from "@/src/sim/heroes/knacks/bees/bee"
import { HEARS, HONEY_STEPS } from "@/src/sim/heroes/knacks/bees/bee"
import { SETTLE_STEPS } from "@/src/sim/heroes/knacks/bees/guard"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtHero } from "@/src/sim/hurt"
import type { Harm } from "@/src/sim/heroes/knacks/knack"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { upgrades } from "@/src/sim/upgrades"
import { play, playUntil, runIn } from "../play"
import { standIn } from "@/test/sim/standIn"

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
  standIn(foe).x = run.hero.x + away
  // Her bees come out of the hive, and settle.
  play(run, {}, SETTLE_STEPS + 1)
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

describe("a dab of her dipper", () => {
  it("lands at once, and stops whoever had no honey on yet", () => {
    const { run, foe } = facing(NEAR)
    const events = point(run)
    expect(whatOf(events)).toContain("foeHit")
    expect(foe.health).toBeLessThan(1000)
    expect(foe.stunSteps).toBeGreaterThan(0)
  })

  it("doesn't stop it again while there is honey on", () => {
    const { run, foe } = facing(NEAR)
    point(run)
    playUntil(run, () => knackOf(run).rest === 0)
    const { health } = foe
    foe.stunSteps = 0
    point(run)
    expect(foe.health).toBeLessThan(health)
    expect(foe.stunSteps).toBe(0)
  })

  it("hits once in a stroke, and sends one bee", () => {
    const { run } = facing(NEAR)
    const events = point(run)
    events.push(...playUntil(run, () => knackOf(run).rest === 0))
    expect(whatOf(events).filter((what) => what === "foeHit")).toHaveLength(1)
    expect(count(run, "home")).toBe(run.stats.bees - 1)
  })

  it("sends one too if somebody runs into it a little later", () => {
    const { run, foe } = facing(FAR)
    point(run)
    expect(count(run, "home")).toBe(run.stats.bees)
    standIn(foe).x = run.hero.x + NEAR
    play(run, {}, 2)
    expect(count(run, "home")).toBe(run.stats.bees - 1)
  })
})

describe("a plunge of hers", () => {
  it("strikes no less than a dab, and has honey and a bee in it", () => {
    const dabbed = facing(NEAR)
    point(dabbed.run)
    const byDab = 1000 - dabbed.foe.health
    const { run, foe } = facing(0)
    foe.health = 1000
    Object.assign(run.hero, {
      y: foe.y - foe.height - 2 * CELL,
      isGrounded: false,
    })
    play(run, { down: true, attack: true }, 1)
    playUntil(run, () => foe.health < 1000, { down: true })
    const { health } = foe
    play(run, {}, 1)
    expect(1000 - health).toBeGreaterThanOrEqual(byDab)
    expect(knackOf(run).honey[foe.id] ?? 0).toBeGreaterThan(run.step)
    expect(count(run, "home")).toBe(run.stats.bees - 1)
  })
})

describe("a bee on its foe", () => {
  const stinging = () => {
    const { run, foe } = facing(NEAR)
    point(run)
    playUntil(run, () => count(run, "sting") === 1)
    return { run, foe }
  }

  it("comes home from too far off its keeper, honey or not", () => {
    const { run, foe } = stinging()
    foe.x = run.hero.x + HEARS + 2 * CELL
    knackOf(run).bees[0].x = foe.x
    expect(whatOf(play(run, {}, 20))).toContain("lost")
  })

  it("comes home as soon as there is no honey left", () => {
    const { run } = stinging()
    knackOf(run).honey = {}
    play(run, {}, 2)
    expect(count(run, "home")).toBe(run.stats.bees)
  })

  it("stays for as long as she dabs on more", () => {
    const { run, foe } = stinging()
    for (let steps = 0; steps < 2 * HONEY_STEPS; steps += 50) {
      // It would walk off.
      foe.x = run.hero.x + NEAR
      point(run)
      play(run, {}, 50)
      expect(knackOf(run).bees[0].task).toBe("sting")
    }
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

  it("tumble on past whoever it was, so she has to get by it to fetch them", () => {
    const { run, foe } = honeyed()
    hit(run, foe)
    playUntil(run, () => count(run, "down") === 3)
    play(run, {}, 40)
    const way = Math.sign(foe.x - run.hero.x)
    const down = knackOf(run).bees.filter(({ task }) => task === "down")
    expect(down).toHaveLength(3)
    for (const { x } of down) expect((x - foe.x) * way).toBeGreaterThan(0)
  })

  it("send home whoever was at it already", () => {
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

  it("dabs it on who is under her, if she points down as they carry her", () => {
    const under = (down: boolean) => {
      const { run, foe } = facing(0)
      play(run, { dash: true, up: true }, 12)
      foe.y = run.hero.y + reach / 2 + foe.height
      play(run, { dash: true, attack: true, down }, 1)
      return (knackOf(run).honey[foe.id] ?? 0) > run.step
    }
    expect(under(true)).toBe(true)
    expect(under(false)).toBe(false)
  })

  it("goes on the way it began, whatever is held meanwhile", () => {
    const { run, foe } = facing(0)
    play(run, { attack: true, up: true }, 1)
    foe.y = run.hero.y - run.hero.height - reach / 2
    play(run, { right: true }, 1)
    expect(knackOf(run).honey[foe.id] ?? 0).toBeGreaterThan(run.step)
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
