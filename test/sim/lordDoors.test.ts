import { describe, expect, it } from "vitest"
import { buildCastle, type Castle } from "@/src/sim/castle"
import { CELL } from "@/src/sim/grid"
import { FIRST_CASTLE } from "@/src/sim/firstCastle"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import { NO_INPUT } from "@/src/sim/input"
import {
  isGoingIn,
  type LordDoor,
  lordDoorIn,
  OPENING_STEPS,
} from "@/src/sim/lordDoors"
import { parts } from "@/src/sim/parts"
import { draw, seedRandom } from "@/src/sim/random"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { readPicture, type RoomTemplate } from "@/src/sim/rooms/template"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { statsOf } from "@/src/sim/heirs"
import { createFoe } from "@/src/sim/stepFoes"
import { isOnThreshold } from "@/src/sim/threshold"
import { once } from "@/test/once"
import { newRun, play, playUntil, struckBy } from "./play"

type Options = NonNullable<Parameters<typeof newRun>[0]>

const doorOf = (run: Run, room = run.at): LordDoor => {
  const door = lordDoorIn(run, room)
  if (!door) throw new Error("There is no great door here")
  return door
}
const wayIn = ({ side }: LordDoor) => (side === "left" ? -1 : 1)

/** The hero stands before the great door, this far from its sill, and is alone there. */
const before = (options: Options = {}, away = 2 * CELL, isLodgers = false) => {
  const run = newRun({ part: 1, ...options })
  const { castle } = run
  const hall = isLodgers ? castle.lodger! : castle.boss
  run.at = castle.rooms[hall].exits[0].to
  const door = doorOf(run)
  run.rooms[run.at].foes = []
  run.rooms[run.at].siege = null
  run.rooms[run.at].isVisited = true
  const sill = door.side === "left" ? door.box.right : door.box.left
  const x = sill - wayIn(door) * away
  Object.assign(run.hero, { x, wasX: x, y: door.box.bottom, vx: 0, vy: 0 })
  run.hero.wasY = run.hero.y
  run.hero.isGrounded = true
  play(run, {}, 5)
  return { run, door, hall }
}
const press = (run: Run) => {
  play(run, { up: true }, 3)
  return play(run, {}, 5)
}
const comesIn = (run: Run, hall: number) =>
  playUntil(run, () => run.at === hall, {}, 300)

/** So many castles of each part, half of them with a lodger. */
const castles: Castle[] = Array.from({ length: 200 }, (_, seed) =>
  buildCastle({ random: seedRandom(seed * 7 + 1) }, undefined, {
    part: seed % parts.length,
    hasLodger: seed % 2 === 0,
  }),
)

describe("the way into the hall of a lord", () => {
  it("is in a side wall, with room for a great door on even ground", () => {
    for (const { rooms: all, boss, lodger } of castles) {
      for (const hall of [boss, lodger]) {
        if (hall === null) continue
        const [{ to, by }] = all[hall].exits
        const plan = readPicture(rooms[all[to].template])
        const { side, box } = plan.doors[by]
        expect(["left", "right"]).toContain(side)
        const from = side === "left" ? 1 : -1
        const sill = side === "left" ? box.right : box.left - CELL
        for (let aside = 0; aside < 5; aside += 1) {
          const column = sill / CELL + from * aside
          const floor = box.bottom / CELL
          const name = all[to].template
          expect(plan.grid[floor][column], name).toBe("solid")
          for (let up = 1; up <= 6; up += 1) {
            expect(plan.grid[floor - up][column], name).toBe("empty")
          }
        }
      }
    }
  })

  it("is the only one that there is", () => {
    for (const { rooms: all, boss } of castles) {
      expect(all[boss].exits).toHaveLength(1)
    }
  })

  it("has no foe right before it, and nothing else that the key is for", () => {
    for (let seed = 0; seed < 60; seed += 1) {
      const run = newRun({
        seed,
        part: seed % parts.length,
        candles: seed % 2 ? ["lodger", "fullHouse"] : [],
        known: {},
      })
      expect(run.lordDoors.length).toBeGreaterThan(0)
      for (const { room } of run.lordDoors) {
        const { foes, lecterns, pieces, props } = run.rooms[room]
        const { gear, finds, folk } = run
        const here = [gear.lying, folk.guests, finds.seller ?? []]
          .flat()
          .filter((one) => one.room === room)
        for (const { homeX: x, homeY: y } of foes) {
          expect(isOnThreshold(run.rooms[room], { x, y })).toBe(false)
        }
        for (const thing of [...lecterns, ...pieces, ...props, ...here]) {
          expect(isOnThreshold(run.rooms[room], thing)).toBe(false)
        }
      }
    }
  })
})

describe("a run through all parts", () => {
  const hallsOf = ({ rooms: all }: Castle) =>
    all.flatMap(({ template }) =>
      (rooms[template] as RoomTemplate).kind === "hall" ? [template] : [],
    )

  /** All halls of a run, which keeps away from those that the heir before had. */
  const seenBy = once((heir: number): readonly RoomName[] => {
    const lately = heir > 0 ? seenBy(heir - 1) : undefined
    const keeper = { random: seedRandom(heir) }
    const seen: RoomName[] = []
    for (const part of parts.keys()) {
      const halls = { seen: [...seen], lately }
      const hasLodger = heir % 2 === 0
      const castle = buildCastle(keeper, undefined, { part, halls, hasLodger })
      expect(hallsOf(castle).length).toBeGreaterThan(0)
      seen.push(...hallsOf(castle))
    }
    return seen
  })

  it.each([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])(
    "finds a hall with room for a great door, whatever it has had before: heir %i",
    (heir) => {
      expect(seenBy(heir).length).toBeGreaterThanOrEqual(parts.length)
    },
  )
})

describe("the great door", () => {
  it("doesn't let anybody through who only runs into it", () => {
    const { run, door } = before()
    const toDoor = door.side === "left" ? "left" : "right"
    const { hero } = run
    for (const keys of [
      {},
      { jump: true },
      { dash: true },
      { attack: true },
      { spell: true },
      { down: true },
    ]) {
      play(run, { [toDoor]: true, ...keys }, 40)
      play(run, { [toDoor]: true }, 10)
    }
    expect(run.at).toBe(door.room)
    expect(door.state).toBe("shut")
    // Not if it is thrown, either.
    Object.assign(hero, { vx: wayIn(door) * 60, vy: -10, move: "hurt" })
    play(run, {}, 60)
    expect(run.at).toBe(door.room)
    expect(door.state).toBe("shut")
  })

  it("isn't got past by anything that a hero can do but for the key", () => {
    const names = Object.keys(heroes) as HeroName[]
    names.forEach((hero, i) => {
      const heir = { name: "Wren", hero, quirk: "storyteller" } as const
      const { run, door } = before({ seed: i + 1, part: i % 5, heir })
      const luck = { random: seedRandom(i + 1) }
      const maybe = (chance: number) => draw(luck, 100) < chance * 100
      for (let tries = 0; tries < 60; tries += 1) {
        const keys = {
          [door.side]: maybe(0.8),
          down: maybe(0.2),
          jump: maybe(0.4),
          dash: maybe(0.3),
          attack: maybe(0.3),
          spell: maybe(0.5),
        }
        play(run, keys, 1 + draw(luck, 14))
      }
      expect([hero, run.at, door.state]).toEqual([hero, door.room, "shut"])
    })
  })

  it("lets in whoever presses up before it, and needs nothing else", () => {
    const { run, hall, door } = before()
    const events = press(run)
    expect(events.map(({ type }) => type)).toContain("lordDoor")
    expect(door.state).toBe("opening")
    comesIn(run, hall)
    expect(door.state).toBe("open")
  })

  it("lets in every hero, in every part", () => {
    const names = Object.keys(heroes) as HeroName[]
    names.forEach((hero, i) => {
      const heir = { name: "Wren", hero, quirk: "storyteller" } as const
      const { run, hall } = before({
        heir,
        stats: heroes[hero].stats,
        part: i % parts.length,
        seed: i + 1,
      })
      press(run)
      comesIn(run, hall)
    })
  })

  it("doesn't hear of up from afar, or in the air", () => {
    const far = before({}, 7 * CELL)
    press(far.run)
    expect(far.door.state).toBe("shut")
    const { run, door } = before()
    play(run, { jump: true }, 8)
    play(run, { up: true, jump: true }, 1)
    play(run, { jump: true }, 6)
    expect(door.state).toBe("shut")
  })

  it("still hears of it when the hero lands right after", () => {
    const { run, door } = before()
    play(run, { jump: true }, 2)
    playUntil(run, ({ hero }) => hero.vy > 0 && hero.y > door.box.bottom - 60)
    play(run, { up: true }, 2)
    play(run, {}, 12)
    expect(door.state).toBe("opening")
  })

  it("isn't opened by a blow that goes up", () => {
    const { run, door } = before()
    play(run, { up: true }, 2)
    play(run, { up: true, attack: true }, 3)
    play(run, {}, 30)
    expect(door.state).toBe("shut")
  })

  it("can't be left by mistake, once it opens", () => {
    const { run, hall, door } = before()
    press(run)
    const { x } = run.hero
    const away = door.side === "left" ? "right" : "left"
    play(run, { [away]: true, jump: true, dash: true, attack: true }, 20)
    expect(run.hero.x).toBe(x)
    expect(isGoingIn(run)).toBe(true)
    playUntil(run, () => run.at === hall, { [away]: true }, 300)
  })

  it("takes a second or so for who doesn't know this lord", () => {
    const { run, hall } = before()
    press(run)
    const from = run.step
    comesIn(run, hall)
    expect(run.step - from).toBeGreaterThan(OPENING_STEPS / 2)
    expect(run.step - from).toBeLessThan(2 * 60)
  })

  it("takes no longer than walking through for who knows this lord", () => {
    const known = before({ met: [parts[1].boss] })
    const { run, door, hall } = known
    const walker = before().run
    // For this one, it stands open as any other way out.
    doorOf(walker).state = "open"
    const { grid } = walker.rooms[walker.at]
    for (let row = door.box.top / CELL; row < door.box.bottom / CELL; row += 1)
      grid[row][door.box.left / CELL] = "empty"
    const toDoor = door.side === "left" ? "left" : "right"
    const from = walker.step
    playUntil(walker, () => walker.at === hall, { [toDoor]: true })
    const walked = walker.step - from
    playUntil(run, () => door.state !== "shut", { up: true }, 20)
    const began = run.step
    comesIn(run, hall)
    expect(run.step - began).toBeLessThanOrEqual(walked)
  })

  it("keeps the hero from all harm from when it begins to open", () => {
    const { run, hall, door } = before()
    const chaser = createFoe("candleback", 90, run.hero.x, run.hero.y)
    run.rooms[run.at].foes.push(chaser)
    // It hits, and one can press the key before one has come to again.
    struckBy(run, chaser)
    const after = run.hero.health
    press(run)
    playUntil(run, () => door.state !== "shut", {}, 60)
    run.hero.safeSteps = 0
    stepRun(run, NO_INPUT)
    while (run.at !== hall) {
      expect(hurtHero(run, 10, run.hero.x + 10)).toBe(false)
      stepRun(run, NO_INPUT)
    }
    expect(run.hero.health).toBe(after)
  })

  it("opens for who pressed up at it, however far a blow has thrown them", () => {
    for (const seed of [1, 2, 3, 4, 7, 12]) {
      const { run, door } = before({ seed })
      const { hero } = run
      // Thrown off a ledge, one has to climb up again.
      const way = wayIn(door)
      run.rooms[run.at].foes = []
      hero.safeSteps = 0
      expect(hurtHero(run, 10, hero.x + way * 10)).toBe(true)
      press(run)
      playUntil(run, () => hero.isGrounded && hero.move === "free", {}, 90)
      if (hero.y !== door.box.bottom) continue
      play(run, {}, 5)
      expect([seed, door.state]).toEqual([seed, "opening"])
    }
  })

  it("opens while foes are about, but not behind shut gates", () => {
    const { run, door } = before()
    const foe = createFoe("candleback", 90, run.hero.x, run.hero.y)
    foe.x -= wayIn(door) * 8 * CELL
    run.rooms[run.at].foes.push(foe)
    run.hero.safeSteps = 100
    press(run)
    expect(door.state).toBe("opening")

    const shut = before()
    shut.run.rooms[shut.run.at].foes.push({ ...foe })
    shut.run.rooms[shut.run.at].siege = {
      state: "shut",
      gates: [shut.door.box],
      doors: [],
      count: 1,
      waves: [],
      hasLord: false,
      homes: [],
      coming: [],
      steps: 0,
      bars: [],
    }
    shut.run.hero.safeSteps = 100
    press(shut.run)
    expect(shut.door.state).toBe("shut")
  })

  it("stays open once it was opened, for the way back", () => {
    const { run, hall, door } = before({ candles: ["lodger"] }, 120, true)
    expect(door.isSmall).toBe(true)
    press(run)
    comesIn(run, hall)
    run.hero.safeSteps = 1e6
    run.rooms[hall].foes = []
    const { doors } = run.rooms[hall]
    const plan = readPicture(rooms[run.castle.rooms[hall].template])
    run.rooms[hall].grid = plan.grid.map((row) => [...row])
    playUntil(run, () => run.at === door.room, { [doors[0].side]: true })
    expect(door.state).toBe("open")
    const toDoor = door.side === "left" ? "left" : "right"
    playUntil(run, () => run.at === hall, { [toDoor]: true })
  })

  it("is remembered by the lord that is behind it", () => {
    const { run, hall } = before()
    expect(run.met).toEqual([])
    press(run)
    comesIn(run, hall)
    expect(run.met).toEqual([parts[1].boss])
  })
})

describe("the first castle", () => {
  it("has a great door at its end too", () => {
    const heir = { name: "B", hero: "bellguard", quirk: "storyteller" } as const
    const run = startRun({
      random: 1,
      heir,
      stats: statsOf(heir, {}),
      color: 0,
      gone: 0,
    })
    const [door] = run.lordDoors
    expect(run.castle.rooms[door.room].template).toBe(
      FIRST_CASTLE.at(-2)?.template,
    )
  })
})
