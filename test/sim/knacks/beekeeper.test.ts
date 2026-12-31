import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import type { Bee, BeekeeperKnack } from "@/src/sim/heroes/knacks/beekeeper"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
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

  describe("that are called", () => {
    const call = (run: Run) => {
      const events = play(run, { spell: true }, 1)
      return [...events, ...playUntil(run, () => outOf(run).length === 0)]
    }

    it("hit the one they were on, all in one blow, and come home", () => {
      const run = facing()
      const [foe] = foesOf(run)
      for (let i = 0; i < BEES; i += 1) {
        foe.x = run.hero.x + 120
        swing(run)
      }
      playUntil(run, () => outOf(run).every(({ task }) => task === "sting"))
      const count = outOf(run).length
      expect(count).toBeGreaterThan(1)
      const { health } = foe
      const hits = call(run).filter(({ type }) => type === "foeHit")
      expect(hits).toHaveLength(1)
      expect(health - foe.health).toBeGreaterThan(count)
    })

    it("hit whatever stands on their way", () => {
      const run = facing("#...@.c..........#")
      const [far] = foesOf(run)
      withBeeOn(run)
      // It is between the bee and its keeper now.
      const near = { ...far, id: 99, health: 1000 }
      far.x += 300
      foesOf(run).push(near)
      playUntil(run, () => beesOf(run).some(({ x }) => x > near.x + 200))
      const { health } = near
      call(run)
      expect(near.health).toBeLessThan(health)
    })

    it("put out what flies at their keeper, if they come through it", () => {
      const run = facing()
      withBeeOn(run)
      foesOf(run)[0].x += 300
      playUntil(run, () => beesOf(run).some(({ x }) => x > run.hero.x + 300))
      const { x, y } = run.hero
      const at = { x: x + 180, y: y - 50, vx: 0, vy: 0 }
      launch(run, { look: "blot", size: 40, damage: 9, gravity: 0, ...at })
      call(run)
      expect(run.shots).toHaveLength(0)
    })

    it("have nothing to hit while they are home", () => {
      const run = facing()
      const { health } = foesOf(run)[0]
      expect(typesOf(play(run, { spell: true }, 1))).not.toContain("whistle")
      play(run, {}, 60)
      expect(foesOf(run)[0].health).toBe(health)
    })

    it("can be called in the middle of a swing", () => {
      const run = facing()
      withBeeOn(run)
      play(run, { attack: true }, 1)
      expect(run.hero.move).toBe("swing")
      expect(typesOf(play(run, { spell: true }, 1))).toContain("whistle")
    })

    it("can be sent out again before they are quite home", () => {
      const run = facing(undefined, { bees: 1 })
      withBeeOn(run)
      play(run, { spell: true }, 1)
      playUntil(run, () => outOf(run).length === 0)
      foesOf(run)[0].x = run.hero.x + 120
      swing(run)
      expect(outOf(run)).toHaveLength(1)
    })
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
    enterRoom(run, run.castle.boss, "left")
    expect(outOf(run)).toHaveLength(0)
    for (const bee of beesOf(run)) {
      expect(Math.abs(bee.x - run.hero.x)).toBeLessThan(run.hero.height)
      expect(bee.wasX).toBe(bee.x)
    }
  })

  it("sting harder with a whetstone", () => {
    const { stats } = facing()
    const { beeDamage } = stats
    upgrades.whetstone.change(stats, 1)
    expect(stats.beeDamage).toBeGreaterThan(beeDamage)
  })
})
