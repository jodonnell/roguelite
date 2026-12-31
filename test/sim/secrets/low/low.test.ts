import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import type { FurnitureName } from "@/src/sim/furniture"
import { AHEAD } from "@/src/sim/furniture/bookAhead"
import { isSorted, SPINE } from "@/src/sim/furniture/catBooks"
import { PAIL_FULL } from "@/src/sim/furniture/leak"
import type { Piece } from "@/src/sim/furniture/piece"
import { SOOT } from "@/src/sim/furniture/sootShape"
import { CELL, cellAt } from "@/src/sim/grid"
import { createHero } from "@/src/sim/hero"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import { createKnack } from "@/src/sim/knack"
import { rooms } from "@/src/sim/rooms"
import { lowSecrets } from "@/src/sim/secrets/low"
import { LOW_EACH } from "@/src/sim/secrets/low/lay"
import { LOW_IN, LOW_NAMES, type LowName } from "@/src/sim/secrets/low/names"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun, play, playUntil, runIn } from "../../play"
import { goTo } from "../hide"

const HEROES = Object.keys(heroes) as HeroName[]

const row = (start: string, floor = "") => `${start}${floor.padEnd(62, ".")}#`
const HALL = [
  "#".repeat(64),
  ...Array.from({ length: 11 }, () => row("#")),
  row("L"),
  row("L"),
  row("L", "...@"),
  ...Array.from({ length: 3 }, () => "#".repeat(64)),
].join("\n")

const PIECES: Readonly<Record<LowName, FurnitureName>> = {
  leak: "leak",
  supper: "supperHatch",
  soot: "sootShape",
  strayPage: "strayPage",
  catBooks: "catBooks",
  bookAhead: "bookAhead",
}
const findIn = (run: Run, room: number, kind: FurnitureName): Piece => {
  const piece = run.rooms[room].pieces.find((one) => one.kind === kind)
  if (!piece) throw new Error(`There is no ${kind}`)
  return piece
}

/** One open hall with this in it. */
const hallWith = (kind: LowName, hero: HeroName = "bellguard", seed = 1) => {
  const { stats } = heroes[hero]
  const run = runIn(HALL, {
    heir: { name: "Wren", hero, quirk: "storyteller" },
    stats,
  })
  const { x, y } = run.hero
  run.hero = createHero(x, y, run.stats, createKnack(hero, run.stats))
  run.hero.isGrounded = true
  run.gear.lying = []
  const keeper = { random: seed * 7919 }
  const isLaid = lowSecrets[kind].lay({ run, keeper, rooms: [run.at] })
  if (!isLaid) throw new Error(`There is no place for ${kind}`)
  return { run, piece: findIn(run, run.at, PIECES[kind]) }
}

/** A castle in which this one lies, with nobody left to fight in it. */
const castleWith = (kind: LowName, from = 1) => {
  const part = LOW_IN.findIndex((names) => names?.includes(kind))
  for (let seed = from; seed < from + 200; seed += 1) {
    const run = newRun({ seed, part })
    const room = run.rooms.findIndex(({ pieces }) =>
      pieces.some((piece) => piece.kind === PIECES[kind]),
    )
    if (room < 0) continue
    for (const one of run.rooms) {
      one.foes = []
      one.siege = null
      one.traps = []
    }
    run.hero.safeSteps = 1e6
    return { run, room, seed }
  }
  throw new Error(`No castle has a ${kind}`)
}

const found = (events: Run["events"]) =>
  events.flatMap((event) => (event.type === "lowSecret" ? [event.what] : []))

const walkTo = (run: Run, x: number): Run["events"] => {
  const events: Run["events"] = []
  for (let i = 0; i < 4; i += 1) {
    const near = run.stats.speed * (i === 0 ? 3 : 1)
    const keys = { right: run.hero.x < x, left: run.hero.x > x }
    events.push(
      ...playUntil(run, ({ hero }) => Math.abs(hero.x - x) <= near, keys, 1500),
      ...playUntil(
        run,
        ({ hero }) => Math.abs(hero.vx) < 0.5 && hero.isGrounded,
      ),
    )
  }
  return events
}
const face = (run: Run, way: number) =>
  play(run, way > 0 ? { right: true } : { left: true }, 1)
const press = (run: Run, keys: Partial<Input>, steps = 50) => [
  ...play(run, keys, 2),
  ...play(run, {}, steps),
]
const standBy = ({ hero }: Run, x: number, y: number) =>
  Object.assign(hero, { x, y, wasX: x, wasY: y, vx: 0, vy: 0 })

/** Strikes a pail along the floor until it stands where it drips. */
const pushPail = (run: Run, leak: Piece, pail: Piece) => {
  const events: Run["events"] = []
  for (let i = 0; i < 20 && pail.state !== "under"; i += 1) {
    const way = Math.sign(leak.x - pail.x)
    events.push(...walkTo(run, pail.x - way * 66))
    face(run, way)
    events.push(...press(run, { attack: true }, 60))
  }
  return events
}
/** Has the books stand as they should: each goes to the right in its turn. */
const sortBooks = (run: Run, piece: Piece) => {
  const events: Run["events"] = []
  const isAtEnd = (book: number) => piece.met.at(-1) === book
  for (const book of [0, 1, 2, 3, 0, 1, 2, 3].flatMap((one) => [one, one])) {
    const slot = piece.met.indexOf(book)
    if (isAtEnd(book) || isSorted(piece)) continue
    events.push(...walkTo(run, piece.x + (slot - 1.5) * SPINE - 34))
    face(run, 1)
    events.push(...press(run, { attack: true }, 60))
  }
  return events
}
const doWhatIsWritten = (run: Run, piece: Piece) => {
  const { act, times } = AHEAD[piece.length]
  const events = walkTo(run, piece.x)
  for (let i = 0; i < times + 1; i += 1) {
    if (act === "turns")
      events.push(...play(run, { left: i % 2 === 0, right: i % 2 === 1 }, 3))
    if (act === "hops") events.push(...press(run, { jump: true }, 70))
    if (act === "strikes") events.push(...press(run, { attack: true }, 60))
  }
  return events
}

/** Those that are answered in one room, by the keys alone. */
const answers = {
  leak(run: Run) {
    const leak = findIn(run, run.at, "leak")
    const events = pushPail(run, leak, findIn(run, run.at, "pail"))
    return [...events, ...play(run, {}, 600)]
  },
  soot(run: Run, piece: Piece) {
    const events = walkTo(run, piece.x + piece.vx * SOOT.fits)
    return [...events, ...play(run, {}, 200)]
  },
  catBooks(run: Run, piece: Piece) {
    return [...sortBooks(run, piece), ...play(run, {}, 200)]
  },
  bookAhead(run: Run, piece: Piece) {
    return [...doWhatIsWritten(run, piece), ...play(run, {}, 200)]
  },
} satisfies Partial<Record<LowName, (run: Run, piece: Piece) => Run["events"]>>
type InOneRoom = keyof typeof answers
const IN_ONE_ROOM = Object.keys(answers) as InOneRoom[]

describe("the secrets of the two lowest parts", () => {
  it("lie where they are at home, and nowhere else", () => {
    for (const part of [0, 1, 2]) {
      const seen = new Set<LowName>()
      for (let seed = 1; seed <= 24; seed += 1) {
        const run = newRun({ seed, part, gone: seed })
        const kinds = run.rooms.flatMap(({ pieces }) =>
          pieces.map(({ kind }) => kind),
        )
        const here = LOW_NAMES.filter((name) => kinds.includes(PIECES[name]))
        for (const name of here) seen.add(name)
        expect(here.length).toBeLessThanOrEqual(LOW_EACH)
      }
      expect([...seen].sort()).toEqual([...(LOW_IN[part] ?? [])].sort())
    }
  })

  it("are there in nearly every castle, but not in the first", () => {
    let count = 0
    for (let seed = 1; seed <= 20; seed += 1) {
      const run = newRun({ seed, part: seed % 2 })
      const kinds = run.rooms.flatMap(({ pieces }) => pieces.map((p) => p.kind))
      count += LOW_NAMES.filter((name) => kinds.includes(PIECES[name])).length
    }
    expect(count).toBeGreaterThan(20 * LOW_EACH * 0.8)
    const first = newRun({ gone: 0 }).rooms.flatMap(({ pieces }) => pieces)
    for (const name of LOW_NAMES) {
      expect(first.map(({ kind }) => kind)).not.toContain(PIECES[name])
    }
  })

  it.each(LOW_NAMES)("say how one could know of %s", (name) => {
    expect(lowSecrets[name].sign.length).toBeGreaterThan(20)
    expect(lowSecrets[name].answer.length).toBeGreaterThan(20)
  })
})

describe.each(IN_ONE_ROOM)("%s", (kind) => {
  it.each(HEROES)("is answered with the keys alone by %s", (hero) => {
    for (const seed of [1, 2, 3]) {
      const { run, piece } = hallWith(kind, hero, seed)
      expect(found(answers[kind](run, piece)), `seed ${seed}`).toEqual([kind])
    }
  })

  it("does nothing while there is a fight", () => {
    const { run, piece } = hallWith(kind)
    const foe = createFoe("candleback", 900, 60 * CELL, 2 * CELL)
    Object.assign(foe, { heldSteps: 1e6, homeY: 2 * CELL, safeSteps: 1e6 })
    run.rooms[run.at].foes = [foe]
    run.hero.safeSteps = 1e6
    expect(found(answers[kind](run, piece))).toEqual([])
  })

  it("has room for its answer in the castle", () => {
    let from = 1
    for (let i = 0; i < 5; i += 1) {
      const { run, room, seed } = castleWith(kind, from)
      from = seed + 1
      goTo(run, room)
      const piece = findIn(run, room, PIECES[kind])
      standBy(run, piece.x, piece.y)
      const { template } = run.castle.rooms[room]
      expect(found(answers[kind](run, piece)), `${seed} ${template}`).toEqual([
        kind,
      ])
    }
  })
})

describe("a leak", () => {
  it("falls from stone, over a floor", () => {
    let from = 1
    for (let i = 0; i < 6; i += 1) {
      const { run, room, seed } = castleWith("leak", from)
      from = seed + 1
      const { x, y, length } = findIn(run, room, "leak")
      const { grid } = run.rooms[room]
      const column = Math.floor(x / CELL)
      expect(cellAt(grid, column, y / CELL)).not.toBe("empty")
      expect(cellAt(grid, column, y / CELL - length - 1)).not.toBe("empty")
    }
  })

  it("fills only what stands under it, drop by drop", () => {
    const { run, piece } = hallWith("leak")
    play(run, {}, 400)
    expect(piece.spin).toBe(0)
    pushPail(run, piece, findIn(run, run.at, "pail"))
    playUntil(run, () => piece.spin > 0)
    expect(piece.spin).toBeLessThan(PAIL_FULL)
  })

  it("brings somebody who shows how to jump once more", () => {
    const { run, piece } = hallWith("leak")
    const { airJumps } = run.stats
    answers.leak(run)
    expect(run.stats.airJumps).toBe(airJumps + 1)
    expect(piece.state).toBe("full")
  })
})

describe("a supper that won't wait", () => {
  const begin = () => {
    const { run, room } = castleWith("supper")
    const mate = findIn(run, room, "supperHatch").vx
    const here = [room, mate].find(
      (one) => findIn(run, one, "supperHatch").state === "here",
    )
    if (here === undefined) throw new Error("There is no supper")
    const there = findIn(run, here, "supperHatch").vx
    const comeTo = (at: number) => {
      const from = at === here ? there : here
      const exit = run.castle.rooms[from].exits.find(({ to }) => to === at)
      if (!exit) throw new Error("They aren't next to each other")
      enterRoom(run, at, exit.by)
      const piece = findIn(run, at, "supperHatch")
      standBy(run, piece.x - 66, piece.y)
      return piece
    }
    return { run, here, there, comeTo }
  }

  it("goes to the other room whenever somebody comes near", () => {
    const { run, here, there, comeTo } = begin()
    const piece = comeTo(here)
    play(run, {}, 60)
    expect(piece.state).toBe("away")
    const other = comeTo(there)
    expect(other.state).toBe("here")
    play(run, {}, 60)
    expect(other.state).toBe("away")
    expect(piece.state).toBe("here")
  })

  it("is had by who cuts its rope while it is away, and goes back", () => {
    const { run, here, there, comeTo } = begin()
    comeTo(here)
    play(run, {}, 60)
    face(run, 1)
    press(run, { attack: true })
    run.hero.health = 5
    const { healthPerFoe } = run.stats
    const other = comeTo(there)
    const events = [
      ...play(run, {}, 80),
      ...walkTo(run, other.x),
      ...play(run, {}, 160),
    ]
    expect(found(events)).toEqual(["supper"])
    expect(run.hero.health).toBe(run.stats.health)
    expect(run.stats.healthPerFoe).toBeGreaterThan(healthPerFoe)
  })
})

describe("a shadow on the soot", () => {
  it("has to stand still, and to be of the right size", () => {
    const { run, piece } = hallWith("soot")
    walkTo(run, piece.x + piece.vx * SOOT.fits * 2)
    expect(found(play(run, {}, 200))).toEqual([])
  })

  it("throws down something to wear", () => {
    const { run, piece } = hallWith("soot")
    answers.soot(run, piece)
    expect(run.gear.lying).toHaveLength(1)
  })
})

describe("a page that has got out of its book", () => {
  it("goes from room to room, and home if one goes after it", () => {
    const { run } = castleWith("strayPage")
    const first = run.rooms.findIndex(({ pieces }) =>
      pieces.some(
        ({ kind, state }) => kind === "strayPage" && state === "rests",
      ),
    )
    goTo(run, first)
    const events: Run["events"] = []
    const seen = [first]
    for (let i = 0; i < 3; i += 1) {
      const page = findIn(run, run.at, "strayPage")
      expect(page.state).toBe("rests")
      standBy(run, page.x, page.y)
      events.push(...playUntil(run, () => page.state === "gone"))
      if (page.length < 0) break
      const { to, by } = run.castle.rooms[run.at].exits[page.length]
      seen.push(to)
      enterRoom(run, to, by)
    }
    expect(new Set(seen).size).toBe(3)
    events.push(...play(run, {}, 200))
    expect(found(events)).toEqual(["strayPage"])
    expect(run.rooms[run.at].lecterns.length).toBeGreaterThan(0)
  })

  it("isn't in a later room before it has flown there", () => {
    const { run } = castleWith("strayPage")
    const states = run.rooms.flatMap(({ pieces }) =>
      pieces.flatMap(({ kind, state }) =>
        kind === "strayPage" ? [state] : [],
      ),
    )
    expect(states.filter((state) => state === "rests")).toHaveLength(1)
    expect(states).toHaveLength(3)
  })
})

describe("books with a cat on their backs", () => {
  it("are never in order at first, and each blow moves one to an end", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const { run, piece } = hallWith("catBooks", "bellguard", seed)
      expect(isSorted(piece)).toBe(false)
      const book = piece.met[1]
      walkTo(run, piece.x - SPINE * 0.5 - 34)
      face(run, 1)
      press(run, { attack: true })
      expect(piece.met.at(-1)).toBe(book)
    }
  })

  it("leave a bundle to choose from", () => {
    const { run, piece } = hallWith("catBooks")
    answers.catBooks(run, piece)
    expect(run.finds.bundles).toHaveLength(1)
  })
})

describe("a book that is ahead", () => {
  it("writes down what one does, as one does it", () => {
    const { run, piece } = hallWith("bookAhead")
    walkTo(run, piece.x)
    const { length } = piece.met
    press(run, { jump: true }, 70)
    expect(piece.met.length).toBeGreaterThan(length)
  })

  it("puts off the end, once", () => {
    const { run, piece } = hallWith("bookAhead")
    const { eggs } = run.hero
    answers.bookAhead(run, piece)
    expect(run.hero.eggs).toBe(eggs + 1)
    run.hero.health = 1
    Object.assign(run.hero, { safeSteps: 0, moths: 0 })
    hurtHero(run, 50, run.hero.x + 10)
    expect(run.ending).toBeNull()
    expect(run.hero.health).toBeGreaterThan(1)
  })
})

it("lies in no room that is hidden, or of a lord", () => {
  for (let seed = 1; seed <= 20; seed += 1) {
    const run = newRun({ seed, part: seed % 2 })
    run.rooms.forEach(({ pieces }, room) => {
      const { template } = run.castle.rooms[room]
      const hasOne = pieces.some(({ kind }) =>
        Object.values(PIECES).includes(kind),
      )
      if (!hasOne) return
      expect(["hidden", "boss", "nook"]).not.toContain(rooms[template].kind)
    })
  }
})
