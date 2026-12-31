import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import {
  type DoorwardKnack,
  MOST_TURNS,
} from "@/src/sim/heroes/knacks/doorward"
import { statsOf } from "@/src/sim/heirs"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { upgrades } from "@/src/sim/upgrades"
import { play, playUntil, runIn } from "../play"

const doorOf = (run: Run) => (run.hero.knack as DoorwardKnack).door
const foesOf = (run: Run) => run.rooms[run.at].foes
const isFree = ({ hero }: Run) => hero.move === "free"

/** Foes that only stand there, and a hero with a door to set down. */
const facing = (floor = "#..@.c...........#") => {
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
      stats: { doorDamage: 10 },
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
const whatOf = (events: Events) =>
  events.flatMap((event) => (event.type === "knack" ? [event.what] : []))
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
    expect(doorOf(run)).toBe(null)
    press(run)
    play(run, { right: true }, 30)
    expect(doorOf(run)).toMatchObject({ x, y })
    expect(run.hero.x).toBeGreaterThan(x)
  })

  it("hangs in the air if it is set down there", () => {
    const run = facing("#......@.........#")
    play(run, { jump: true }, 15)
    play(run, { jump: true, spell: true }, 1)
    const door = doorOf(run)
    expect(door?.y).toBeLessThan(run.hero.y + run.hero.height)
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(doorOf(run)).toEqual(door)
    expect(doorOf(run)?.y).toBeLessThan(run.hero.y)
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
      expect(whatOf(events)).toContain("burst 0")
      expect(run.hero).toMatchObject({ x, wasX: x })
      expect(run.hero.y).toBeLessThanOrEqual(y)
      expect(doorOf(run)).toBe(null)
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
        expect(doorOf(run)?.turns).toBe(hits)
        foe.x = run.hero.x + 100
        const { health } = foe
        press(run)
        play(run, {}, 5)
        return health - foe.health
      }
      expect(burst(3)).toBeGreaterThan(burst(1))
      expect(burst(1)).toBeGreaterThan(burst(0))
    })

    it("through any ward, but only when it is wound up all the way", () => {
      const burstAt = (turns: number) => {
        const run = facing()
        const [foe] = foesOf(run)
        press(run)
        doorOf(run)!.turns = turns
        foe.x = run.hero.x + 100
        foe.isWarded = true
        press(run)
        return foe.health
      }
      expect(burstAt(MOST_TURNS - 1)).toBe(1000)
      expect(burstAt(MOST_TURNS)).toBeLessThan(1000)
    })

    it("but not while a blow throws him about", () => {
      const run = facing("#......@.........#")
      press(run)
      run.hero.safeSteps = 0
      hurtHero(run, 1, 0)
      playUntil(run, ({ freeze }) => freeze === 0)
      play(run, { spell: true }, 1)
      expect(doorOf(run)).not.toBe(null)
    })
  })

  it("stops what is thrown at it, but not what is on his side", () => {
    const run = facing("#......@.........#")
    press(run)
    const { x, y } = run.hero
    play(run, { left: true }, 20)
    const throwIt = (isFriendly: boolean) => {
      const at = { x: x + 200, y: y - 60, vx: -10, vy: 0 }
      const shot = { look: "blot", size: 20, damage: 9, gravity: 0 } as const
      launch(run, { ...shot, ...at, isFriendly })
      return play(run, {}, 25)
    }
    expect(whatOf(throwIt(false))).toContain("knock")
    expect(run.shots).toHaveLength(0)
    expect(whatOf(throwIt(true))).not.toContain("knock")
  })

  it("tells of each turn, and when it is wound up all the way", () => {
    const run = facing()
    press(run)
    const heard: string[] = []
    for (let i = 0; i < MOST_TURNS + 1; i += 1) {
      foesOf(run)[0].x = run.hero.x + 100
      heard.push(...whatOf(swing(run)))
    }
    expect(heard).toEqual([1, 2, 3, 4, 5].map((turn) => `turn ${turn}`))
  })

  it("springs back to no turns when its bearer is hurt", () => {
    const run = facing()
    press(run)
    swing(run)
    expect(doorOf(run)?.turns).toBe(1)
    run.hero.safeSteps = 0
    hurtHero(run, 1, 0)
    playUntil(run, ({ freeze }) => freeze === 0)
    play(run, {}, 1)
    expect(doorOf(run)?.turns).toBe(0)
  })

  it("comes along into the next room", () => {
    const run = facing()
    const { damage } = run.stats
    press(run)
    enterRoom(run, run.castle.boss, "left")
    expect(doorOf(run)).toBe(null)
    expect(run.stats.damage).toBe(damage)
  })

  describe("with a weapon that was found", () => {
    const heir = {
      name: "Wren",
      hero: "doorward",
      quirk: "storyteller",
    } as const
    const own = statsOf(heir, {})
    const found = statsOf(heir, {}, "clapper")
    /** Takes up a clapper that stands where he is. */
    const take = (run: Run) => {
      const { x, y } = run.hero
      run.rooms[run.at].stands = [{ weapon: "clapper", x, y }]
      play(run, { up: true }, 1)
      play(run, {}, 1)
      expect(run.weapon).toBe("clapper")
    }
    const start = () => {
      const run = facing("#......@.........#")
      Object.assign(run.stats, own)
      return run
    }

    it("leaves that as it is, and only makes him quicker", () => {
      const run = start()
      take(run)
      press(run)
      expect(run.stats).toEqual({ ...found, speed: run.stats.speed })
      expect(run.stats.speed).toBeGreaterThan(found.speed)
      press(run)
      expect(run.stats).toEqual(found)
    })

    it("minds which one he has, if he takes it while the door is away", () => {
      const run = start()
      press(run)
      take(run)
      expect(run.stats.damage).toBe(found.damage)
      expect(run.stats.speed).toBeGreaterThan(found.speed)
      press(run)
      expect(run.stats).toEqual(found)
    })

    it("is wound up once by all that comes at once", () => {
      const run = facing("#..@.cc..........#")
      press(run)
      const [first, second] = foesOf(run)
      second.x = first.x
      swing(run)
      expect(doorOf(run)?.turns).toBe(1)
    })
  })

  it("slams harder with a whetstone", () => {
    const { stats } = facing()
    const { doorDamage } = stats
    upgrades.whetstone.change(stats, 1)
    expect(stats.doorDamage).toBeGreaterThan(doorDamage)
  })
})
