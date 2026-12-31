import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { upgrades } from "@/src/sim/upgrades"
import { play, playUntil, runIn } from "./play"

const foesOf = (run: Run) => run.rooms[run.at].foes
const isFree = ({ hero }: Run) => hero.move === "free"

/** Foes that only stand there, and a hero with a door to set down. */
const facing = (floor = "#..@.c...........#", doorDamage = 10) => {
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
      heir: { name: "Wren", hero: "doorward", quirk: "storyteller" },
      stats: { doorDamage },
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
type Events = ReturnType<typeof play>
const typesOf = (events: Events) => events.map(({ type }) => type)
const press = (run: Run) => {
  playUntil(run, ({ hero, freeze }) => hero.spellRest === 0 && freeze === 0)
  return play(run, { spell: true }, 1)
}
const swing = (run: Run) => [
  ...play(run, { attack: true }, 1),
  ...playUntil(run, isFree),
]

describe("a door that is carried along", () => {
  it("is set down where its bearer is, and stays there", () => {
    const run = facing("#......@.........#")
    const { x, y } = run.hero
    expect(run.door).toBe(null)
    press(run)
    play(run, { right: true }, 30)
    expect(run.door).toMatchObject({ x, y })
    expect(run.hero.x).toBeGreaterThan(x)
  })

  it("hangs in the air if it is set down there", () => {
    const run = facing("#......@.........#")
    play(run, { jump: true }, 15)
    play(run, { jump: true, spell: true }, 1)
    const { door } = run
    expect(door?.y).toBeLessThan(run.hero.y + run.hero.height)
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(run.door).toEqual(door)
    expect(run.door?.y).toBeLessThan(run.hero.y)
  })

  it("is nothing that others have", () => {
    const run = facing(undefined, 0)
    press(run)
    expect(run.door).toBe(null)
  })

  it("leaves a key to fight with: quicker, and not as hard", () => {
    const run = facing()
    const { damage, windup, recovery, speed } = run.stats
    press(run)
    expect(run.stats.damage).toBeLessThan(damage)
    expect(run.stats.windup + run.stats.recovery).toBeLessThan(
      windup + recovery,
    )
    expect(run.stats.speed).toBeGreaterThan(speed)
    press(run)
    expect(run.stats).toMatchObject({ damage, windup, recovery, speed })
  })

  describe("lets its bearer out again", () => {
    it("wherever it stands, and is in his hands then", () => {
      const run = facing("#..@.............#")
      const { x, y } = run.hero
      press(run)
      play(run, { right: true }, 60)
      const events = press(run)
      expect(typesOf(events)).toContain("doorBurst")
      expect(run.hero).toMatchObject({ x, wasX: x })
      expect(run.hero.y).toBeLessThanOrEqual(y)
      expect(run.door).toBe(null)
    })

    it("and throws back what is near it, to both sides", () => {
      const run = facing("#......c.@.c.....#")
      const [left, right] = foesOf(run)
      const before = [left.x, right.x]
      press(run)
      press(run)
      play(run, {}, 30)
      expect(left.x).toBeLessThan(before[0])
      expect(right.x).toBeGreaterThan(before[1])
      expect(left.health).toBeLessThan(1000)
      expect(right.health).toBeLessThan(1000)
    })

    it("harder and wider for each time that the key has hit", () => {
      const burst = (hits: number) => {
        const run = facing()
        const [foe] = foesOf(run)
        press(run)
        for (let i = 0; i < hits; i += 1) {
          foe.x = run.hero.x + 100
          swing(run)
        }
        expect(run.door?.turns).toBe(hits)
        foe.x = run.hero.x + 100
        const { health } = foe
        press(run)
        play(run, {}, 5)
        return health - foe.health
      }
      expect(burst(3)).toBeGreaterThan(burst(1))
      expect(burst(1)).toBeGreaterThan(burst(0))
    })

    it("but not while a blow throws him about", () => {
      const run = facing("#......@.........#")
      press(run)
      run.hero.safeSteps = 0
      hurtHero(run, 1, 0)
      playUntil(run, ({ freeze }) => freeze === 0)
      play(run, { spell: true }, 1)
      expect(run.door).not.toBe(null)
    })
  })

  it("springs back to no turns when its bearer is hurt", () => {
    const run = facing()
    press(run)
    swing(run)
    expect(run.door?.turns).toBe(1)
    run.hero.safeSteps = 0
    hurtHero(run, 1, 0)
    playUntil(run, ({ freeze }) => freeze === 0)
    play(run, {}, 1)
    expect(run.door?.turns).toBe(0)
  })

  it("comes along into the next room", () => {
    const run = facing()
    const { damage } = run.stats
    press(run)
    enterRoom(run, run.castle.boss, "left")
    expect(run.door).toBe(null)
    expect(run.stats.damage).toBe(damage)
  })

  it("slams harder with a whetstone", () => {
    const { stats } = facing()
    const { doorDamage } = stats
    upgrades.whetstone.change(stats, 1)
    expect(stats.doorDamage).toBeGreaterThan(doorDamage)
  })
})
