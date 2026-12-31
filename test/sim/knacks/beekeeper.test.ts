import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import type { Bee, BeekeeperKnack } from "@/src/sim/heroes/knacks/bees/bee"
import { CELL } from "@/src/sim/grid"
import type { Input } from "@/src/sim/input"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import type { Stats } from "@/src/sim/stats"
import { upgrades } from "@/src/sim/upgrades"
import { play, playUntil, runIn } from "../play"

const BEES = 3
const foesOf = (run: Run) => run.rooms[run.at].foes
const isFree = ({ hero }: Run) => hero.move === "free"
const beesOf = (run: Run) => (run.hero.knack as BeekeeperKnack).bees
const isOut = ({ task }: Bee) => task !== "home"
const outOf = (run: Run) => beesOf(run).filter(isOut)

/** Foes that only stand there, and a hero with bees. */
const facing = (floor = "#..@.c...........#", stats: Partial<Stats> = {}) => {
  const run = runIn(
    `
##################
#................#
#................#
#................#
#................#
${floor}
##################
`,
    {
      heir: { name: "Wren", hero: "beekeeper", quirk: "storyteller" },
      stats: { bees: BEES, beeDamage: 1, damage: 1, ...stats },
    },
  )
  run.hero.safeSteps = 10_000
  for (const foe of foesOf(run)) {
    foe.health = 1000
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  return run
}
const swing = (run: Run) => [
  ...play(run, { attack: true }, 1),
  ...playUntil(run, isFree),
]
/** What happened. What the bees did goes by its own name. */
const typesOf = (events: ReturnType<typeof play>) =>
  events.map((event) => (event.type === "knack" ? event.what : event.type))
/** Has a bee on the first foe. */
const withBeeOn = (run: Run) => {
  swing(run)
  playUntil(run, () => beesOf(run).some(({ task }) => task === "sting"))
  return foesOf(run)[0]
}

describe("bees", () => {
  it("fly around their keeper", () => {
    const run = facing("#..@.............#")
    play(run, { right: true }, 60)
    expect(beesOf(run)).toHaveLength(BEES)
    for (const bee of beesOf(run)) {
      const away = Math.hypot(bee.x - run.hero.x, bee.y - run.hero.y)
      expect(away).toBeLessThan(3 * run.hero.height)
    }
  })

  it("leave one by one for what a blow has landed on", () => {
    const run = facing()
    expect(outOf(run)).toHaveLength(0)
    swing(run)
    expect(outOf(run)).toHaveLength(1)
    expect(outOf(run)[0].foe).toBe(foesOf(run)[0].id)
  })

  it("stay with their keeper when a blow does nothing", () => {
    const run = facing("#..@.g...........#")
    foesOf(run)[0].mood = "idle"
    const { health } = foesOf(run)[0]
    swing(run)
    expect(foesOf(run)[0].health).toBe(health)
    expect(outOf(run)).toHaveLength(0)
  })

  it("sting by themselves, without a stop, and then go home", () => {
    const run = facing()
    const foe = withBeeOn(run)
    foe.stunSteps = 0
    const { health } = foe
    const events = playUntil(run, () => outOf(run).length === 0)
    expect(foe.health).toBeLessThan(health)
    expect(foe.stunSteps).toBe(0)
    expect(typesOf(events)).toContain("sting")
    expect(typesOf(events)).not.toContain("foeHit")
  })

  it("go on to the next foe when theirs has fallen", () => {
    const run = facing("#..@.cc..........#")
    const [first, second] = foesOf(run)
    second.x += 60
    swing(run)
    first.health = 1
    playUntil(run, () => !foesOf(run).includes(first))
    playUntil(run, () => beesOf(run).some(({ foe }) => foe === second.id))
    const { health } = second
    playUntil(run, () => second.health < health)
  })

  it("fell a foe, which counts as any other", () => {
    const run = facing()
    const foe = withBeeOn(run)
    foe.health = 1
    const events = playUntil(run, () => foesOf(run).length === 0)
    expect(typesOf(events)).toContain("foeFell")
    expect(run.rooms[run.at].fallen).toHaveLength(1)
  })

  /** The foe is up in the air, over its keeper. */
  const lifted = (run: Run) => {
    const foe = withBeeOn(run)
    const events = play(run, { spell: true }, 40)
    expect(typesOf(events)).toContain("lift")
    return foe
  }

  describe("that lift a foe", () => {
    it("carry it over their keeper for as long as the key is held", () => {
      const run = facing()
      const foe = lifted(run)
      expect(foe.y).toBeLessThan(run.hero.y - run.hero.height / 2)
      expect(foe.isGrounded).toBe(false)
      const { x } = foe
      play(run, { spell: true, right: true }, 25)
      expect(foe.x).toBeGreaterThan(x + 80)
    })

    it("hold it higher or lower, as the arrows say", () => {
      const heightWith = (keys: Partial<Input>) => {
        const run = facing("#..@.b...........#")
        const foe = lifted(run)
        play(run, { spell: true, ...keys }, 25)
        return run.hero.y - foe.y
      }
      expect(heightWith({ up: true })).toBeGreaterThan(heightWith({}) + 20)
      expect(heightWith({ down: true })).toBeLessThan(heightWith({}) - 20)
    })

    it("keep it from doing anything, also to who runs into it", () => {
      const run = facing()
      const foe = lifted(run)
      run.hero.safeSteps = 0
      const { health } = run.hero
      run.hero.x = foe.x
      run.hero.y = foe.y
      play(run, { spell: true }, 3)
      expect(run.hero.health).toBe(health)
      expect(foe.mood).toBe("rest")
    })

    it("fling it when the key is let go, and it hits whoever is there", () => {
      const run = facing("#...@.c...c......#")
      const [, other] = foesOf(run)
      const foe = lifted(run)
      foesOf(run).push(foesOf(run).shift()!)
      other.x = run.hero.x + 5 * CELL
      const before = [foe.health, other.health]
      const events = play(run, { right: true }, 40)
      expect(typesOf(events)).toContain("fling")
      expect(typesOf(events)).toContain("crash")
      expect(foe.health).toBeLessThan(before[0])
      expect(other.health).toBeLessThan(before[1])
    })

    it("hit those who stand next to where it comes down", () => {
      const run = facing("#...@.c...c......#")
      const [, other] = foesOf(run)
      const foe = lifted(run)
      other.x = run.hero.x + 10 * CELL
      play(run, {}, 1)
      playUntil(run, () => foe.y > run.hero.y - foe.height / 2)
      other.x = foe.x + foe.width + 40
      const { health } = other
      play(run, {}, 10)
      expect(other.health).toBeLessThan(health)
    })

    it("fling it after a tap as well", () => {
      const run = facing()
      const foe = withBeeOn(run)
      const { health } = foe
      const events = [
        ...play(run, { spell: true }, 1),
        ...playUntil(run, ({ events: now }) => typesOf(now).includes("crash")),
      ]
      expect(typesOf(events)).toContain("fling")
      expect(foe.health).toBeLessThan(health)
    })

    it("fling it harder the more of them there are", () => {
      const lossWith = (bees: number) => {
        const run = facing(undefined, { bees })
        const foe = lifted(run)
        const { health } = foe
        play(run, {}, 40)
        return health - foe.health
      }
      expect(lossWith(5)).toBeGreaterThan(lossWith(1))
    })

    it("grow tired, and drop it", () => {
      const run = facing()
      const foe = lifted(run)
      playUntil(run, () => foe.isGrounded, { spell: true }, 300)
      expect(outOf(run).length).toBe(0)
    })

    it("have it stop what flies at their keeper", () => {
      const run = facing()
      const foe = lifted(run)
      play(run, { spell: true, down: true }, 25)
      const { health } = foe
      const at = { x: foe.x, y: foe.y - 10, vx: -1, vy: 0 }
      launch(run, { look: "blot", size: 40, damage: 9, gravity: 0, ...at })
      play(run, { spell: true, down: true }, 3)
      expect(run.shots).toHaveLength(0)
      expect(foe.health).toBeLessThan(health)
    })

    it("let go of it when their keeper is hurt", () => {
      const run = facing()
      const foe = lifted(run)
      run.hero.safeSteps = 0
      hurtHero(run, 1, run.hero.x + 1)
      playUntil(run, () => foe.isGrounded, { spell: true }, 60)
    })

    it("get it past its own shield", () => {
      const run = facing("#..@.g...........#")
      const [foe] = foesOf(run)
      const { health } = foe
      foe.stunSteps = 0
      withBeeOn(run)
      foe.mood = "idle"
      const stung = foe.health
      play(run, { spell: true }, 40)
      play(run, {}, 40)
      expect(stung).toBeLessThanOrEqual(health)
      expect(stung - foe.health).toBeGreaterThan(5)
    })
  })

  describe("that carry their keeper", () => {
    it("do so when no foe is stung", () => {
      const run = facing("#..@.............#")
      const { y } = run.hero
      const events = play(run, { spell: true, up: true }, 20)
      expect(typesOf(events)).toContain("carry")
      expect(run.hero.move).toBe("knack")
      expect(run.hero.y).toBeLessThan(y - 60)
    })

    it("do so when what they sting is too heavy, and go on stinging it", () => {
      const run = facing("#..@.X...........#")
      const boss = foesOf(run)[0]
      play(run, {}, 1)
      Object.assign(beesOf(run)[0], { task: "sting", foe: boss.id, stings: 9 })
      const events = play(run, { spell: true, up: true }, 20)
      expect(typesOf(events)).toContain("carry")
      expect(outOf(run).some(({ foe }) => foe === boss.id)).toBe(true)
    })

    it("go where the arrows say", () => {
      const run = facing("#......@.........#")
      const { x } = run.hero
      play(run, { spell: true, up: true, left: true }, 20)
      expect(run.hero.x).toBeLessThan(x - 60)
    })

    it("let go of her with the key, and don't lift her again in the air", () => {
      const run = facing("#..@.............#")
      play(run, { spell: true, up: true }, 25)
      play(run, {}, 1)
      expect(run.hero.move).toBe("free")
      play(run, {}, 5)
      expect(run.hero.isGrounded).toBe(false)
      const events = play(run, { spell: true }, 3)
      expect(typesOf(events)).not.toContain("carry")
    })

    it("lift her again after a blow that landed", () => {
      const run = facing("#..@.............#")
      play(run, { spell: true, up: true }, 12)
      play(run, {}, 11)
      const { x, y, facing: way } = run.hero
      const foe = createFoe("moonbob", 77, x + way * 90, y - 30)
      foe.health = 1000
      foesOf(run).push(foe)
      play(run, { attack: true }, 12)
      foesOf(run).pop()
      playUntil(run, () => outOf(run).length === 0 && isFree(run), {}, 60)
      run.hero.y = y
      run.hero.isGrounded = false
      expect(typesOf(play(run, { spell: true }, 3))).toContain("carry")
    })

    it("grow tired, and drop her", () => {
      const run = facing("#..@.............#")
      playUntil(run, ({ hero }) => hero.move === "knack", { spell: true }, 5)
      playUntil(run, isFree, { spell: true }, 200)
    })

    it("let her strike out of it", () => {
      const run = facing("#..@.............#")
      play(run, { spell: true, up: true }, 14)
      play(run, { spell: true, attack: true }, 2)
      expect(run.hero.move).toBe("swing")
    })

    it("put out what flies at her", () => {
      const run = facing("#..@.............#")
      play(run, { spell: true }, 14)
      const { x, y, height } = run.hero
      const at = { x, y: y - height, vx: 0, vy: 0 }
      launch(run, { look: "blot", size: 60, damage: 9, gravity: 0, ...at })
      play(run, { spell: true }, 6)
      expect(run.shots).toHaveLength(0)
    })
  })

  it("come home when none are there to carry anybody", () => {
    const run = facing("#..@.X...........#", { bees: 1 })
    const boss = foesOf(run)[0]
    play(run, {}, 1)
    Object.assign(beesOf(run)[0], { task: "sting", foe: boss.id, stings: 9 })
    expect(typesOf(play(run, { spell: true }, 1))).toContain("whistle")
    expect(outOf(run)).toHaveLength(0)
  })

  it("are scattered when their keeper is hurt", () => {
    const run = facing()
    withBeeOn(run)
    run.hero.safeSteps = 0
    hurtHero(run, 1, run.hero.x + 1)
    playUntil(run, ({ freeze }) => freeze === 0)
    play(run, {}, 1)
    expect(outOf(run)).toHaveLength(0)
  })

  it("come along into the next room", () => {
    const run = facing()
    withBeeOn(run)
    enterRoom(run, run.castle.boss, 0)
    expect(outOf(run)).toHaveLength(0)
    for (const bee of beesOf(run)) {
      expect(Math.abs(bee.x - run.hero.x)).toBeLessThan(run.hero.height)
      expect(bee.wasX).toBe(bee.x)
    }
  })

  it("leave a foe behind that they carry, when their keeper goes", () => {
    const run = facing()
    lifted(run)
    enterRoom(run, run.castle.boss, 0)
    play(run, { spell: true }, 3)
    expect(outOf(run)).toHaveLength(0)
    expect(foesOf(run).every(({ stunSteps }) => stunSteps === 0)).toBe(true)
  })

  it("sting harder with a whetstone", () => {
    const { stats } = facing()
    const { beeDamage } = stats
    upgrades.whetstone.change(stats, 1)
    expect(stats.beeDamage).toBeGreaterThan(beeDamage)
  })
})
