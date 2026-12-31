import { describe, expect, it } from "vitest"
import { type FindName, findNames, findOf } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { canTurnUp } from "@/src/sim/finds/spellbook"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import {
  isGalloping,
  type WarhorseKnack,
} from "@/src/sim/heroes/knacks/warhorse"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "@/test/sim/play"

const HALL = (floor: string, over = "#..............................#") => `
################################
#..............................#
#..............................#
#..............................#
#..............................#
${over}
${floor}
################################
`
const EMPTY = "#.@............................#"
const RIGHT = { right: true }

const runWith = (
  floor: string,
  finds: readonly FindName[] = [],
  over?: string,
) => {
  const run = runIn(HALL(floor, over), {
    heir: { name: "Wren", hero: "warhorse", quirk: "storyteller" },
    stats: heroes.warhorse.stats,
  })
  for (const foe of run.rooms[run.at].foes) {
    Object.assign(foe, { stunSteps: 10_000, health: 1000 })
  }
  for (const find of finds) giveFind(run, find)
  return run
}
const knackOf = ({ hero }: Run) => hero.knack as WarhorseKnack
const gallops = (run: Run) => isGalloping(knackOf(run))
const foesOf = (run: Run) => run.rooms[run.at].foes
const whatsOf = (events: ReturnType<typeof play>) =>
  events.map((event) => (event.type === "knack" ? event.what : event.type))
const lossOf = (run: Run) =>
  foesOf(run).reduce((sum, { health }) => sum + 1000 - health, 0)

describe("the finds of the war horse", () => {
  const own = findNames.filter((name) => findOf(name).only === "warhorse")

  it("are three, and offered to nobody else", () => {
    expect(own).toHaveLength(3)
    const horse = runWith(EMPTY)
    const other = runIn(HALL(EMPTY))
    for (const name of own) {
      expect(canTurnUp(horse, name)).toBe(true)
      expect(canTurnUp(other, name)).toBe(false)
    }
  })

  it.each(own)("leave a horse that stands still as it is: %s", (find) => {
    const run = runWith(EMPTY, [find])
    const { x, y } = run.hero
    play(run, { jump: true }, 60)
    play(run, {}, 60)
    expect(run.hero).toMatchObject({ x, y, move: "free" })
  })

  it("all together still make a game", () => {
    const run = runWith("#..@.....c....c...c...c........#", own)
    for (let i = 0; i < 1200; i += 1) {
      const isRight = i % 400 < 200
      play(
        run,
        {
          right: isRight,
          left: !isRight,
          jump: i % 70 < 40,
          attack: i % 90 < 3,
          spell: i % 130 < 2,
          dash: i % 170 < 2,
        },
        1,
      )
      expect(Number.isFinite(run.hero.x + run.hero.y)).toBe(true)
    }
    play(run, {}, 120)
    expect(knackOf(run).fork).toHaveLength(0)
    expect(run.stats.speed).toBeCloseTo(heroes.warhorse.stats.speed)
  })
})

describe("a ticket for the carousel", () => {
  const atWall = (finds: readonly FindName[], keys = RIGHT) => {
    const run = runWith("#..............@...............#", finds)
    playUntil(run, gallops, RIGHT)
    const events = playUntil(run, (now) => !gallops(now), RIGHT)
    events.push(...play(run, keys, 60))
    return { run, events }
  }

  it("turns a gallop round at a wall, where it would end", () => {
    expect(gallops(atWall([]).run)).toBe(false)
    const { run, events } = atWall(["carouselTicket"])
    expect(whatsOf(events)).toContain("carousel")
    expect(gallops(run)).toBe(true)
    expect(run.hero.vx).toBeLessThan(0)
  })

  it("goes to and fro for as long as the same key is held", () => {
    const { run } = atWall(["carouselTicket"])
    playUntil(run, ({ hero }) => hero.vx > 0, RIGHT)
    expect(gallops(run) || knackOf(run).phase === "wheel").toBe(true)
    play(run, RIGHT, 30)
    expect(gallops(run)).toBe(true)
  })

  it("obeys at once when the key is let go", () => {
    const { run } = atWall(["carouselTicket"])
    play(run, {}, 1)
    playUntil(run, ({ hero }) => hero.vx === 0)
    expect(gallops(run)).toBe(false)
    play(run, RIGHT, 20)
    expect(run.hero.vx).toBeGreaterThan(0)
  })

  it("keeps the row, so that full tilt lasts", () => {
    const run = runWith("#..............@...............#", ["carouselTicket"])
    playUntil(run, gallops, RIGHT)
    play(run, { ...RIGHT, spell: true }, 2)
    playUntil(run, ({ hero }) => hero.vx < 0, RIGHT)
    play(run, RIGHT, 5)
    expect(knackOf(run).row).toBeGreaterThan(0)
  })
})

describe("the longest toasting fork", () => {
  const FOES = "#.@.............c.c............#"
  const ridden = (finds: readonly FindName[] = ["toastingFork"]) => {
    const run = runWith(FOES, finds)
    const [first] = foesOf(run)
    playUntil(run, () => first.health < 1000, RIGHT)
    play(run, RIGHT, 12)
    return run
  }

  it("takes along whoever is ridden down", () => {
    const run = ridden()
    const [first] = foesOf(run)
    expect(knackOf(run).fork).toContain(first.id)
    const ahead = first.x - run.hero.x
    expect(ahead).toBeGreaterThan(0)
    play(run, RIGHT, 10)
    expect(first.x - run.hero.x).toBeGreaterThan(0)
    expect(first.x - run.hero.x).toBeLessThan(run.stats.reach)
    expect(gallops(run)).toBe(true)
  })

  it("doesn't let those on it do harm, and burns them", () => {
    const run = ridden()
    for (const foe of foesOf(run)) foe.stunSteps = 0
    const { health } = run.hero
    const before = lossOf(run)
    play(run, RIGHT, 24)
    expect(run.hero.health).toBe(health)
    expect(run.finds.burning.length).toBeGreaterThan(0)
    expect(lossOf(run)).toBeGreaterThan(before)
  })

  it("smashes all of them at a wall, and lets them go", () => {
    const run = ridden()
    playUntil(run, () => knackOf(run).fork.length === 2, RIGHT)
    const healths = foesOf(run).map(({ health }) => health)
    const events = playUntil(run, () => knackOf(run).fork.length === 0, RIGHT)
    expect(whatsOf(events)).toContain("crash")
    foesOf(run).forEach(({ health }, i) => {
      expect(healths[i] - health).toBeGreaterThan(run.stats.damage)
    })
  })

  it("carries them round when it wheels", () => {
    const run = ridden()
    const [first] = foesOf(run)
    play(run, { dash: true }, 1)
    playUntil(run, gallops)
    play(run, { left: true }, 5)
    expect(knackOf(run).fork).toContain(first.id)
    expect(first.x).toBeLessThan(run.hero.x)
  })

  it("flings them off with a blow", () => {
    const run = ridden()
    const [first] = foesOf(run)
    const { health } = first
    play(run, { ...RIGHT, attack: true }, 1)
    playUntil(run, () => knackOf(run).fork.length === 0)
    expect(health - first.health).toBeGreaterThan(run.stats.damage * 3)
    const { x } = first
    play(run, {}, 30)
    expect(first.x).toBeGreaterThan(x + CELL)
  })

  it("lets them down when the horse stops", () => {
    const run = ridden()
    play(run, {}, 60)
    expect(knackOf(run).fork).toHaveLength(0)
    for (const foe of foesOf(run)) expect(foe.isGrounded).toBe(true)
  })

  it("never pushes anybody into a wall", () => {
    const run = ridden()
    for (let i = 0; i < 300; i += 1) {
      play(
        run,
        { right: i % 100 < 60, left: i % 100 >= 60, spell: i % 50 < 2 },
        1,
      )
      for (const { x, width } of foesOf(run)) {
        expect(x - width / 2).toBeGreaterThanOrEqual(CELL)
        expect(x + width / 2).toBeLessThanOrEqual(31 * CELL)
      }
    }
  })
})

describe("the shoe of the weathervane", () => {
  const leap = (finds: readonly FindName[]) => {
    const run = runWith(EMPTY, finds)
    playUntil(run, gallops, RIGHT)
    const { x } = run.hero
    play(run, { ...RIGHT, jump: true }, 2)
    playUntil(run, ({ hero }) => hero.isGrounded, { ...RIGHT, jump: true })
    return run.hero.x - x
  }

  it("carries a leap much farther", () => {
    expect(leap(["weathervaneShoe"])).toBeGreaterThan(1.4 * leap([]))
  })

  it("keeps it level up there, and lets it down with the key", () => {
    const run = runWith(EMPTY, ["weathervaneShoe"])
    playUntil(run, gallops, RIGHT)
    const held = { ...RIGHT, jump: true }
    play(run, held, 2)
    playUntil(run, (now) => knackOf(now).onAir > 0, held)
    const { y } = run.hero
    play(run, held, 15)
    expect(Math.abs(run.hero.y - y)).toBeLessThan(3)
    play(run, RIGHT, 15)
    expect(run.hero.y).toBeGreaterThan(y + CELL)
  })

  it("makes crits of what the lance meets up there", () => {
    const loss = (finds: readonly FindName[]) => {
      const run = runWith(EMPTY, finds, "#..................c...........#")
      const [foe] = foesOf(run)
      // It hangs where the lance comes by.
      const hang = (now: Run) => {
        Object.assign(foe, { y: run.hero.y - 20, vy: 0 })
        return foe.health < 1000 || now.hero.x > foe.x
      }
      playUntil(run, gallops, RIGHT)
      foe.x = run.hero.x + 13 * CELL
      play(run, { ...RIGHT, jump: true }, 2)
      playUntil(run, hang, { ...RIGHT, jump: true })
      return 1000 - foe.health
    }
    expect(loss(["weathervaneShoe"])).toBeGreaterThan(1.5 * loss([]))
  })
})
