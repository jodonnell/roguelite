import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { AUNT, QUARTERS } from "@/src/sim/furniture/dizzyAunt"
import { TEA } from "@/src/sim/furniture/fullCup"
import { hatBox, HOOKS } from "@/src/sim/furniture/hatTree"
import { TALLEST } from "@/src/sim/furniture/heightMarks"
import { holeOf } from "@/src/sim/furniture/shyPot"
import { CHAIR } from "@/src/sim/furniture/tableForTwo"
import { TRICKS_ASKED } from "@/src/sim/furniture/frontRow"
import { CLOCK_TOP, VISITS } from "@/src/sim/furniture/guestClock"
import { CELL, cellAt } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import { ODDMENT_NAMES, type OddmentName } from "@/src/sim/secrets/names"
import { oddments } from "@/src/sim/secrets/oddments"
import { STAGE_ASIDE } from "@/src/sim/secrets/oddments/frontRow"
import { ALL_LINES, LINES } from "@/src/sim/secrets/recipe"
import { type Laid, partsOf } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { createHero } from "@/src/sim/hero"
import { createKnack } from "@/src/sim/knack"
import { newRun, play, playUntil, runIn } from "../play"
import { goTo, standAt, told } from "./hide"

const HEROES = Object.keys(heroes) as HeroName[]

/** One open hall, and what is hidden in it. */
const row = (start: string, floor = "") => `${start}${floor.padEnd(62, ".")}#`
const HALL = [
  "#".repeat(64),
  ...Array.from({ length: 11 }, () => row("#")),
  row("L"),
  row("L"),
  row("L", "...@"),
  ...Array.from({ length: 3 }, () => "#".repeat(64)),
].join("\n")

const hallWith = (
  kind: OddmentName,
  hero: HeroName = "bellguard",
  seed = 1,
) => {
  const { stats } = heroes[hero]
  const run = runIn(HALL, {
    heir: { name: "Wren", hero, quirk: "storyteller" },
    stats,
    recipe: [],
  })
  const { x, y } = run.hero
  run.hero = createHero(x, y, run.stats, createKnack(hero, run.stats))
  run.hero.isGrounded = true
  run.rooms[run.at].lostFoes = 1
  run.secrets.laid = []
  run.gear.lying = []
  const keeper = { random: seed * 7919 }
  const laid = oddments[kind].lay({ run, keeper, rooms: [run.at] })
  if (!laid) throw new Error(`There is no place for ${kind}`)
  run.secrets.laid.push(laid)
  const [piece, other] = partsOf(run, laid)
  return { run, laid, piece, other }
}
type Hidden = ReturnType<typeof hallWith>

const wait = (run: Run, steps: number) => play(run, {}, steps)
/** Walks there with nothing but the keys, and stands still. Who is heavy goes back a bit. */
const walkTo = (run: Run, x: number, more: Partial<Input> = {}) => {
  for (let i = 0; i < 4; i += 1) {
    const near = run.stats.speed * (i === 0 ? 3 : 1)
    playUntil(
      run,
      ({ hero }) => Math.abs(hero.x - x) <= near,
      { right: run.hero.x < x, left: run.hero.x > x, ...more },
      1500,
    )
    playUntil(run, ({ hero }) => Math.abs(hero.vx) < 0.5 && hero.isGrounded)
  }
}
const press = (run: Run, keys: Partial<Input>, steps = 50) => [
  ...play(run, keys, 2),
  ...play(run, {}, steps),
]
/** Stands to its left or right, looks at it, and strikes. */
const goBeside = (run: Run, x: number, side: 1 | -1, by = 62) => {
  walkTo(run, x + side * by)
  play(run, side > 0 ? { left: true } : { right: true }, 1)
  wait(run, 12)
}
const strike = (run: Run) => press(run, { attack: true })

/** How each is answered, by the keys alone. */
const answers: Record<OddmentName, (hidden: Hidden) => void> = {
  shadowJar({ run, piece, laid }) {
    goBeside(run, piece.x, -1)
    for (let i = 0; i < 4 && !laid.isSolved; i += 1) strike(run)
  },
  fullCup({ run, piece, other }) {
    walkTo(run, piece.x)
    expect(piece.state).toBe("carried")
    walkTo(run, other.x)
  },
  dizzyAunt({ run, piece }) {
    const { x } = piece
    for (let i = 0; i < QUARTERS && piece.spin !== 0; i += 1) {
      goBeside(run, x, -1, 70)
      press(run, { attack: true }, 30)
    }
    wait(run, 60)
  },
  porthole({ run, piece }) {
    const { x, length } = piece
    goBeside(run, x, -1, 70)
    // Somebody heavy has knocked already, on the way: that has to be forgotten first.
    playUntil(run, () => piece.state === "" || piece.state === "knocks")
    for (let i = 0; i < length; i += 1) {
      play(run, { attack: true }, 2)
      playUntil(run, ({ hero }) => hero.move === "free", {}, 80)
      // One of them only points, and has to wait until she can again.
      const { knack } = run.hero
      if (knack?.of === "beekeeper") play(run, {}, knack.rest)
      const off = x - 70 - run.hero.x
      // A lunge takes it on a little: back by as much.
      if (Math.abs(off) > 60) play(run, { left: off < 0, right: off > 0 }, 3)
      play(run, { right: run.hero.x < x, left: run.hero.x > x }, 1)
    }
    wait(run, 200)
  },
  shyPot({ run, piece, laid }) {
    // One looks at it from near by, and steps back, out of its way.
    walkTo(run, piece.x)
    wait(run, 40)
    const behind = piece.x - piece.vx * 7 * CELL
    const isFree = behind > 2 * CELL && behind < 62 * CELL
    walkTo(run, isFree ? behind : holeOf(piece) + piece.vx * 5 * CELL)
    playUntil(run, () => laid.isSolved)
  },
  heightMarks({ run, piece }) {
    walkTo(run, piece.x)
    play(run, { jump: true }, 60)
  },
  hatTree({ run, piece, laid }) {
    goBeside(run, piece.x, -1, 50)
    for (let i = 0; i < 8 && !laid.isSolved; i += 1) {
      goBeside(run, piece.x, -1, 50)
      press(run, { attack: true }, 30)
      if (piece.length === 0) walkTo(run, piece.x)
    }
  },
  tableForTwo({ run, piece }) {
    const chair = piece.x + piece.vx * CHAIR.aside
    walkTo(run, chair)
    play(run, { jump: true }, 40)
    wait(run, 200)
  },
  frontRow({ run, piece }) {
    walkTo(run, piece.x)
    play(run, { down: true }, 60)
    wait(run, 10)
    press(run, { jump: true })
    press(run, { attack: true })
    press(run, { dash: true })
  },
  guestClock() {
    throw new Error("It is in a castle")
  },
}
/** A castle in which this small one lies. */
const castleOf = (
  kind: OddmentName,
  from = 1,
): Readonly<{ run: Run; laid: Laid; seed: number }> => {
  for (let seed = from; seed < from + 200; seed += 1) {
    const recipe = ODDMENT_NAMES.filter((name) => name !== kind)
    const run = newRun({ seed, recipe })
    const laid = run.secrets.laid.find((one) => one.kind === kind)
    if (laid) return { run, laid, seed }
  }
  throw new Error(`No castle has a ${kind}`)
}

/** Those that don't ask for a long walk. The others are walked in the open hall. */
const CLOSE_BY = [
  "shadowJar",
  "dizzyAunt",
  "porthole",
  "heightMarks",
  "hatTree",
  "tableForTwo",
  "frontRow",
] as const

describe("in the rooms of a castle", () => {
  it.each(CLOSE_BY)("there is room to answer: %s", (kind) => {
    let from = 1
    for (let i = 0; i < 8; i += 1) {
      const { run, laid, seed } = castleOf(kind, from)
      from = seed + 1
      goTo(run, laid.room)
      run.hero.safeSteps = 1e6
      const [piece, other] = partsOf(run, laid)
      standAt(run, piece.x - CELL, piece.y)
      answers[kind]({ run, laid, piece, other })
      const { template } = run.castle.rooms[laid.room]
      expect(laid.isSolved, `seed ${seed}, ${template}`).toBe(true)
    }
  })
})

describe("where the small ones are", () => {
  it("has the clock hang free of the shelves over it", () => {
    let from = 1
    for (let i = 0; i < 12; i += 1) {
      const { run, laid, seed } = castleOf("guestClock", from)
      from = seed + 1
      const [{ x, y }] = partsOf(run, laid)
      const { grid } = run.rooms[laid.room]
      const over = (up: number) =>
        cellAt(grid, Math.floor(x / CELL), y / CELL - up)
      for (let up = 1; (up - 1) * CELL < CLOCK_TOP + CELL / 2; up += 1) {
        expect(over(up), `seed ${seed}`).toBe("empty")
      }
    }
  })

  it("has the guest sit before the stage, and not at its edge", () => {
    let from = 1
    for (let i = 0; i < 12; i += 1) {
      const { run, laid, seed } = castleOf("frontRow", from)
      from = seed + 1
      const [{ x, y }] = partsOf(run, laid)
      const { grid } = run.rooms[laid.room]
      for (let by = -STAGE_ASIDE; by <= STAGE_ASIDE; by += 1) {
        const cell = cellAt(grid, Math.floor(x / CELL) + by, y / CELL - 1)
        expect(cell, `seed ${seed}`).not.toBe("solid")
      }
    }
  })
})

const inHalls = ODDMENT_NAMES.filter((name) => name !== "guestClock")

describe.each(inHalls)("%s", (kind) => {
  it.each(HEROES)("is answered with the keys alone by %s", (hero) => {
    for (const seed of [1, 2, 3]) {
      const hidden = hallWith(kind, hero, seed)
      const events: Run["events"] = []
      const { run, laid } = hidden
      answers[kind](hidden)
      events.push(...run.events)
      expect(laid.isSolved, `seed ${seed}`).toBe(true)
      expect(run.recipe).toEqual([kind])
    }
  })

  it("does nothing while there is a fight", () => {
    const hidden = hallWith(kind)
    const { run, laid } = hidden
    const foe = createFoe("candleback", 900, 60 * CELL, 2 * CELL)
    foe.heldSteps = 1e6
    foe.homeY = 2 * CELL
    run.rooms[run.at].foes = [foe]
    run.hero.safeSteps = 1e6
    foe.safeSteps = 1e6
    try {
      answers[kind](hidden)
    } catch {
      // Some of it can't be done at all then.
    }
    expect(laid.isSolved).toBe(false)
  })
})

const spilled = (run: Run) =>
  run.gold +
  run.rooms[run.at].loot.reduce(
    (sum, { look, value }) => sum + (look === "coin" ? value : 0),
    0,
  )

describe("what the small ones give", () => {
  it("differs, and is worth it", () => {
    const jar = hallWith("shadowJar")
    answers.shadowJar(jar)
    expect(spilled(jar.run)).toBeGreaterThan(10)

    const cup = hallWith("fullCup")
    const { damage } = cup.run.stats
    answers.fullCup(cup)
    expect(cup.run.stats.damage).toBeGreaterThan(damage)

    const aunt = hallWith("dizzyAunt")
    answers.dizzyAunt(aunt)
    expect(aunt.run.hero.moths).toBeGreaterThan(aunt.run.stats.moths)

    const letter = hallWith("porthole")
    answers.porthole(letter)
    expect(letter.run.rooms[letter.run.at].lecterns).toHaveLength(1)

    const post = hallWith("heightMarks")
    const { health } = post.run.stats
    answers.heightMarks(post)
    expect(post.run.stats.health).toBeGreaterThan(health)

    const hat = hallWith("hatTree")
    answers.hatTree(hat)
    expect(hat.run.gear.lying).toHaveLength(1)

    const table = hallWith("tableForTwo")
    table.run.hero.health = 10
    answers.tableForTwo(table)
    expect(table.run.hero.health).toBeGreaterThan(10)

    const full = hallWith("tableForTwo")
    answers.tableForTwo(full)
    expect(full.run.hero.moths).toBeGreaterThan(full.run.stats.moths)
  })

  it("is one foe less somewhere ahead, for the one that was let go", () => {
    const hidden = hallWith("shyPot")
    const { run } = hidden
    const count = () =>
      run.rooms.reduce((sum, { foes }) => sum + foes.length, 0)
    const before = count()
    answers.shyPot(hidden)
    expect(count()).toBe(before - 1)
    expect(spilled(run)).toBeGreaterThan(0)
  })
})

describe("the shadow of a jar", () => {
  it("is of something: the first blow only clinks", () => {
    const { run, piece, laid } = hallWith("shadowJar")
    goBeside(run, piece.x, -1)
    expect(told(strike(run), "shadowJar", "clinks")).toBe(true)
    expect(laid.isSolved).toBe(false)
  })
})

describe("a full cup", () => {
  it("spills by a dash, a blow or a hard landing, and is empty in the end", () => {
    const { run, piece } = hallWith("fullCup")
    walkTo(run, piece.x)
    expect(piece.spin).toBe(TEA)
    expect(told(press(run, { attack: true }), "fullCup", "spills")).toBe(true)
    expect(piece.spin).toBe(TEA - 1)
    play(run, { jump: true }, 60)
    expect(piece.spin).toBe(TEA - 2)
    press(run, { attack: true })
    expect(piece.state).not.toBe("carried")
    expect(piece.x).toBe(piece.homeX)
  })

  it("bears a small hop, and running", () => {
    const { run, piece } = hallWith("fullCup")
    walkTo(run, piece.x)
    press(run, { jump: true })
    const way = piece.x < 30 * CELL ? { right: true } : { left: true }
    play(run, way, 40)
    expect(piece.spin).toBe(TEA)
    expect(piece.state).toBe("carried")
  })
})

describe("a portrait that hangs on its head", () => {
  const quarters = (spin: number) => ((spin % QUARTERS) + QUARTERS) % QUARTERS

  it("goes on by a quarter with each blow, from either side", () => {
    for (const side of [1, -1] as const) {
      const { run, piece } = hallWith("dizzyAunt")
      const seen = [quarters(piece.spin)]
      for (let i = 0; i < 2; i += 1) {
        goBeside(run, piece.x, side, 70)
        press(run, { attack: true }, 10)
        seen.push(quarters(piece.spin))
      }
      expect(seen).toEqual([2, 2 + side, 0].map(quarters))
    }
  })

  it("isn't thanked by who turns it once too often", () => {
    const { run, piece, laid } = hallWith("dizzyAunt")
    for (let i = 0; i < 3; i += 1) {
      goBeside(run, piece.x, -1, 70)
      press(run, { attack: true }, 5)
    }
    wait(run, 200)
    expect(piece.spin).not.toBe(0)
    expect(laid.isSolved).toBe(false)
  })

  it("hangs where a swing from the floor reaches it", () => {
    expect(AUNT.high - AUNT.tall).toBeLessThan(126)
  })
})

describe("somebody at the window", () => {
  it("shakes its head at another number", () => {
    const { run, piece, laid } = hallWith("porthole")
    goBeside(run, piece.x, -1, 70)
    strike(run)
    const events = wait(run, 200)
    expect(told(events, "porthole", "frowns")).toBe(true)
    expect(laid.isSolved).toBe(false)
  })

  it("knocks as often as it wants to hear", () => {
    const { run, piece } = hallWith("porthole")
    const events: Run["events"] = []
    for (let i = 0; i < 260; i += 1) events.push(...wait(run, 1))
    const knocks = events.filter(
      (event) => event.type === "furniture" && event.what === "knocks",
    )
    // By then it has knocked once, or begun again.
    expect(knocks.length % piece.length).toBe(0)
    expect(knocks.length).toBeGreaterThan(0)
  })
})

describe("a pot with feet", () => {
  it("stays where it is as long as somebody is near", () => {
    const { run, piece, laid } = hallWith("shyPot")
    run.hero.x = piece.x
    const { x } = piece
    wait(run, 300)
    expect(piece.x).toBe(x)
    expect(laid.isSolved).toBe(false)
  })

  it("begs, and is lost to whoever strikes it all the same", () => {
    const { run, piece, laid } = hallWith("shyPot")
    run.hero.x = piece.x
    goBeside(run, piece.x, -1)
    expect(told(strike(run), "shyPot", "begs")).toBe(true)
    expect(laid.isSolved).toBe(false)
    goBeside(run, piece.x, -1)
    expect(told(strike(run), "shyPot", "flees")).toBe(true)
    expect(laid.isSolved).toBe(true)
    expect(run.recipe).toEqual([])
  })
})

describe("the marks of the children", () => {
  it("take a small jump for what it is", () => {
    const { run, piece, laid } = hallWith("heightMarks")
    walkTo(run, piece.x)
    press(run, { jump: true })
    expect(laid.isSolved).toBe(false)
    expect(piece.turn).toBeGreaterThan(run.hero.height)
    expect(piece.turn).toBeLessThan(TALLEST)
  })
})

describe("a hat that has climbed too high", () => {
  it("climbs up again if one waits", () => {
    const { run, piece } = hallWith("hatTree")
    goBeside(run, piece.x, -1, 50)
    strike(run)
    expect(piece.length).toBe(HOOKS.length - 2)
    playUntil(run, () => piece.length === HOOKS.length - 1)
  })

  it("is out of a basic jump, and at once in the hand of who flies", () => {
    const { run, piece, laid } = hallWith("hatTree", "magpie")
    walkTo(run, piece.x)
    play(run, { jump: true }, 24)
    expect(laid.isSolved).toBe(false)
    play(run, {}, 1)
    playUntil(run, () => laid.isSolved, { jump: true }, 60)
    expect(spilled(run)).toBeGreaterThan(0)
    const plain = hallWith("hatTree")
    walkTo(plain.run, plain.piece.x)
    play(plain.run, { jump: true }, 80)
    expect(plain.laid.isSolved).toBe(false)
    expect(hatBox(plain.piece).bottom).toBeLessThan(plain.piece.y - 5 * CELL)
  })
})

describe("a table for two", () => {
  it("serves nobody who gets up too soon, or strikes the table", () => {
    const { run, piece, laid } = hallWith("tableForTwo")
    walkTo(run, piece.x + piece.vx * CHAIR.aside)
    play(run, { jump: true }, 40)
    wait(run, 50)
    expect(piece.state).toBe("sits")
    const events = press(run, { attack: true, left: piece.vx > 0 }, 20)
    expect(piece.steps).toBeLessThan(60)
    expect(laid.isSolved).toBe(false)
    expect(events.length).toBeGreaterThan(0)
  })
})

describe("the one in the front row", () => {
  it("claps for each new trick, and yawns at an old one", () => {
    const { run, piece, laid } = hallWith("frontRow")
    walkTo(run, piece.x)
    expect(told(strike(run), "frontRow", "claps")).toBe(true)
    expect(told(strike(run), "frontRow", "yawns")).toBe(true)
    expect(piece.met).toHaveLength(1)
    expect(TRICKS_ASKED).toBeGreaterThan(2)
    expect(laid.isSolved).toBe(false)
  })
})

describe("a clock that counts its guests", () => {
  it("strikes when one has come often enough, and gives a bundle", () => {
    const { run, laid } = castleOf("guestClock")
    const [clock] = partsOf(run, laid)
    const [{ to, by, door }] = run.castle.rooms[laid.room].exits
    goTo(run, laid.room)
    for (let visit = 1; visit < VISITS; visit += 1) {
      wait(run, 200)
      expect(clock.length).toBe(visit)
      expect(laid.isSolved).toBe(false)
      enterRoom(run, to, by)
      run.rooms[to].foes = []
      run.hero.safeSteps = 1000
      wait(run, 5)
      enterRoom(run, laid.room, door)
    }
    playUntil(run, () => laid.isSolved)
    expect(run.finds.bundles.some(({ room }) => room === laid.room)).toBe(true)
  })
})

describe("the recipe", () => {
  it("has a line for each, and says once that it is whole", () => {
    expect(ALL_LINES).toBe(Object.keys(LINES).length)
    const { run, laid, ...hidden } = hallWith("shadowJar")
    run.recipe = ODDMENT_NAMES.filter((name) => name !== "shadowJar")
    goBeside(run, hidden.piece.x, -1)
    const events = [...strike(run), ...strike(run), ...strike(run)]
    const whats = events.flatMap((event) =>
      event.type === "oddment" ? [event.what] : [],
    )
    expect(laid.isSolved).toBe(true)
    expect(whats).toEqual(["opens", "line", "whole"])
  })

  it("comes with a spoonful for each that is answered once it is whole", () => {
    const { run, ...hidden } = hallWith("shadowJar")
    run.recipe = ODDMENT_NAMES
    run.hero.health = 20
    goBeside(run, hidden.piece.x, -1)
    for (let i = 0; i < 3; i += 1) strike(run)
    expect(run.hero.health).toBeGreaterThan(20)
    expect(run.recipe).toHaveLength(ALL_LINES)
  })
})
