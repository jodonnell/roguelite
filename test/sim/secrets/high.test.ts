import { describe, expect, it } from "vitest"
import type { Feller } from "@/src/sim/feller"
import { DORMER, HAT_FAR } from "@/src/sim/furniture/farRoof"
import { isFalling, starAt, TWINKLES } from "@/src/sim/furniture/fallingStar"
import { STOP, WRITES_FOR } from "@/src/sim/furniture/fullStop"
import { THREAD_END, THREAD_LONG } from "@/src/sim/furniture/looseThread"
import type { Piece } from "@/src/sim/furniture/piece"
import { LOOP_ASIDE, SIGNED } from "@/src/sim/furniture/signHere"
import { dripOf, FULL_GROWN, GROWS_FOR } from "@/src/sim/furniture/thirstyPot"
import { CELL } from "@/src/sim/grid"
import { WISH_FALLS } from "@/src/sim/furniture/wishStar"
import { createHero, LATE_STEPS } from "@/src/sim/hero"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { createLore } from "@/src/sim/hidden/lore"
import type { Input } from "@/src/sim/input"
import { createKnack } from "@/src/sim/knack"
import { highKinds } from "@/src/sim/secrets/high/kinds"
import { type HighLore, NO_HIGH_LORE } from "@/src/sim/secrets/high/lore"
import { HIGH_NAMES, type HighName } from "@/src/sim/secrets/high/names"
import { put } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun, play, playUntil, runIn } from "../play"
import { goTo, told } from "./hide"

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
const FLOOR = 15 * CELL
const MIDDLE = 30 * CELL

const loreOf = (high: Partial<HighLore> = {}) => ({
  ...createLore(),
  high: { ...NO_HIGH_LORE, ...high },
})
const BITTEN: Feller = { type: "foe", kind: "biter", isChampion: false }

/** One open hall with one of them in its middle. */
const hallWith = (
  kind: HighName,
  hero: HeroName = "bellguard",
  way: 1 | -1 = 1,
  high?: Partial<HighLore>,
) => {
  const { stats } = heroes[hero]
  const run = runIn(HALL, {
    heir: { name: "Wren", hero, quirk: "storyteller" },
    stats,
    lore: loreOf(high),
  })
  const { x, y } = run.hero
  run.hero = createHero(x, y, run.stats, createKnack(hero, run.stats))
  run.hero.isGrounded = true
  run.secrets.laid = []
  run.left = { hasWon: false, last: { name: "Odo", felledBy: BITTEN } }
  const id = put({ run }, run.at, kind, { x: MIDDLE, y: FLOOR }, { vx: way })
  const piece = run.rooms[run.at].pieces.find((one) => one.id === id)
  if (!piece) throw new Error("It isn't there")
  return { run, piece }
}

const isFound = (run: Run, kind: HighName) =>
  !!run.hidden.lore?.high?.found.includes(kind)
const walkTo = (run: Run, x: number) => {
  for (let i = 0; i < 4; i += 1) {
    const near = run.stats.speed * (i === 0 ? 3 : 1)
    playUntil(
      run,
      ({ hero }) => Math.abs(hero.x - x) <= near,
      { right: run.hero.x < x, left: run.hero.x > x },
      1500,
    )
    playUntil(run, ({ hero }) => Math.abs(hero.vx) < 0.5 && hero.isGrounded)
  }
}
const press = (run: Run, keys: Partial<Input>, steps = 50) => [
  ...play(run, keys, 2),
  ...play(run, {}, steps),
]
const goBeside = (run: Run, x: number, side: 1 | -1, by = 62) => {
  walkTo(run, x + side * by)
  play(run, side > 0 ? { left: true } : { right: true }, 1)
  play(run, {}, 12)
}
const shoveUnder = (run: Run, piece: Piece) => {
  const goal = dripOf(piece)
  for (let i = 0; i < 12 && Math.abs(piece.x - goal) > 40; i += 1) {
    goBeside(run, piece.x, piece.x < goal ? -1 : 1, 78)
    press(run, { attack: true }, 60)
  }
  play(run, {}, 60 + GROWS_FOR)
}

type Hidden = Readonly<{ run: Run; piece: Piece }>
/** How each is answered, by the keys alone. */
const answers: Record<HighName, (hidden: Hidden) => void> = {
  looseThread({ run, piece }) {
    const end = piece.x + piece.vx * THREAD_END
    walkTo(run, end)
    walkTo(run, end + piece.vx * (THREAD_LONG + CELL))
  },
  thirstyPot: ({ run, piece }) => shoveUnder(run, piece),
  fallingStar({ run, piece }) {
    walkTo(run, piece.x)
    for (let i = 0; i < 4 && piece.state !== "caught"; i += 1) {
      playUntil(
        run,
        () =>
          isFalling(piece.steps) &&
          Math.abs(starAt(piece, piece.steps + 14).x - run.hero.x) < 30,
      )
      play(run, { jump: true }, 40)
      play(run, {}, 40)
    }
  },
  farRoof({ run, piece }) {
    walkTo(run, piece.x)
    walkTo(run, piece.x - piece.vx * HAT_FAR)
    play(run, { jump: true }, 60)
  },
  signHere({ run, piece }) {
    walkTo(run, piece.x - SIGNED + 8)
    walkTo(run, piece.x - LOOP_ASIDE)
    play(run, { jump: true }, 30)
    play(run, {}, 60)
    walkTo(run, piece.x)
    walkTo(run, piece.x + LOOP_ASIDE)
    play(run, { jump: true }, 30)
    play(run, {}, 60)
    walkTo(run, piece.x + SIGNED + 40)
  },
  fullStop({ run, piece }) {
    const x = piece.homeX + STOP.aside
    goBeside(run, x, -1)
    press(run, { attack: true }, 1)
    // It stands before the end of the sentence, and stays there.
    playUntil(run, ({ hero }) => hero.move === "free")
    walkTo(run, x + 34)
    play(run, {}, WRITES_FOR)
  },
}

describe.each(HIGH_NAMES)("%s", (kind) => {
  it.each(HEROES)("is answered with the keys alone by %s", (hero) => {
    for (const way of [1, -1] as const) {
      const hidden = hallWith(kind, hero, way)
      answers[kind](hidden)
      expect(isFound(hidden.run, kind), `way ${way}`).toBe(true)
    }
  })

  it("does nothing while there is a fight", () => {
    const hidden = hallWith(kind)
    const { run } = hidden
    const foe = createFoe("candleback", 900, 60 * CELL, 2 * CELL)
    Object.assign(foe, { heldSteps: 1e6, safeSteps: 1e6, homeY: 2 * CELL })
    run.rooms[run.at].foes = [foe]
    run.hero.safeSteps = 1e6
    try {
      answers[kind](hidden)
    } catch {
      // Some of it can't be done at all then.
    }
    expect(isFound(run, kind)).toBe(false)
  })
})

describe("a loose thread", () => {
  it("tears at a blow, and all is knitted again", () => {
    const { run, piece } = hallWith("looseThread")
    const end = piece.x + THREAD_END
    walkTo(run, end)
    walkTo(run, end + THREAD_LONG / 2)
    expect(piece.turn).toBeGreaterThan(0.3)
    expect(told(press(run, { attack: true }), "looseThread", "snaps")).toBe(
      true,
    )
    play(run, {}, 120)
    expect(piece.turn).toBe(0)
    expect(piece.state).toBe("")
  })

  it("lets out moths that take a hit each", () => {
    const hidden = hallWith("looseThread")
    const { moths } = hidden.run.hero
    answers.looseThread(hidden)
    expect(hidden.run.hero.moths).toBeGreaterThan(moths)
  })
})

describe("a plant in the attic", () => {
  it("grows from heir to heir, and gives more each time", () => {
    let high: HighLore = NO_HIGH_LORE
    const gains: number[] = []
    for (let i = 0; i <= FULL_GROWN; i += 1) {
      const hidden = hallWith("thirstyPot", "bellguard", 1, high)
      const { run, piece } = hidden
      piece.length = high.grown
      const { health } = run.stats
      answers.thirstyPot(hidden)
      high = run.hidden.lore?.high ?? high
      expect(high.grown).toBe(Math.min(FULL_GROWN, i + 1))
      expect(high.waterers).toContain("Wren")
      gains.push(run.stats.health - health)
    }
    expect(gains[1]).toBeGreaterThan(gains[0])
    expect(gains[2]).toBeGreaterThan(gains[1])
    expect(gains[3]).toBe(gains[2])
  })

  it("is what the last heir has left of it", () => {
    for (let seed = 1; seed < 40; seed += 1) {
      const run = newRun({ seed, part: 2, lore: loreOf({ grown: 2 }) })
      const pot = run.rooms
        .flatMap(({ pieces }) => pieces)
        .find((piece) => piece.kind === "thirstyPot")
      if (pot) return expect(pot.length).toBe(2)
    }
    throw new Error("There is none")
  })

  it("can be shoved back if it went too far", () => {
    const { run, piece } = hallWith("thirstyPot")
    piece.x = piece.spin = dripOf(piece) + CELL / 2 + 12
    shoveUnder(run, piece)
    expect(piece.state).toBe("grown")
  })
})

describe("a star that falls", () => {
  it("is out of reach for who stands there", () => {
    const { run, piece } = hallWith("fallingStar")
    for (const aside of [-CELL, 0, CELL, 2 * CELL]) {
      walkTo(run, piece.x + aside)
      play(run, {}, 260)
    }
    expect(piece.state).not.toBe("caught")
  })

  it("twinkles before it falls", () => {
    const { run } = hallWith("fallingStar")
    const events = playUntil(run, ({ events: now }) =>
      told(now, "fallingStar", "falls"),
    )
    expect(told(events, "fallingStar", "twinkles")).toBe(true)
    expect(TWINKLES).toBeGreaterThan(30)
  })

  it("falls once on a foe in each room from then on", () => {
    const hidden = hallWith("fallingStar")
    const { run } = hidden
    answers.fallingStar(hidden)
    const next = run.rooms.findIndex(({ pieces }) =>
      pieces.some(({ kind }) => kind === "wishStar"),
    )
    expect(next).toBeGreaterThanOrEqual(0)
    const { foes } = run.rooms[next]
    const strongest = foes.toSorted((a, b) => b.health - a.health)[0]
    const rest = { foes, siege: run.rooms[next].siege }
    goTo(run, next)
    Object.assign(run.rooms[next], rest)
    for (const foe of foes) Object.assign(foe, { heldSteps: 1e6, health: 500 })
    strongest.health = 900
    run.hero.safeSteps = 1e6
    const events = play(run, {}, 60 + WISH_FALLS)
    expect(told(events, "wishStar", "lands")).toBe(true)
    expect(strongest.health).toBeLessThan(900)
    expect(told(play(run, {}, 300), "wishStar", "lands")).toBe(false)
  })
})

describe("somebody on a roof far away", () => {
  it("goes the other way, and jumps along", () => {
    const { run, piece } = hallWith("farRoof")
    walkTo(run, piece.x + 2 * CELL)
    expect(piece.turn).toBeLessThan(-CELL)
    expect(told(press(run, { jump: true }), "farRoof", "hops")).toBe(true)
    expect(piece.state).toBe("copies")
    expect(DORMER.high).toBeGreaterThan(0)
  })

  it("knocks no hat down for who only jumps past", () => {
    const { run, piece } = hallWith("farRoof")
    const { x, y } = piece
    for (let from = -5; from <= -1; from += 0.25) {
      const way = -Math.sign(piece.vx)
      const at = x + way * HAT_FAR + from * CELL
      Object.assign(run.hero, { x: at, y, vx: 0, vy: 0, isGrounded: true })
      play(run, { jump: true, right: true }, 45)
      play(run, {}, 40)
      expect(piece.state).not.toBe("hatted")
    }
  })

  it("throws over something to wear", () => {
    const hidden = hallWith("farRoof")
    const { run } = hidden
    run.gear.lying = []
    answers.farRoof(hidden)
    expect(run.gear.lying).toHaveLength(1)
  })
})

describe("a delivery note", () => {
  it("isn't signed by who only walks by", () => {
    const { run, piece } = hallWith("signHere")
    walkTo(run, piece.x - SIGNED - 60)
    const events = play(run, { right: true }, 120)
    expect(told(events, "signHere", "blots")).toBe(true)
    expect(isFound(run, "signHere")).toBe(false)
    // And again, properly.
    play(run, {}, 80)
    answers.signHere({ run, piece })
    expect(isFound(run, "signHere")).toBe(true)
    expect(run.finds.bundles).toHaveLength(1)
  })
})

describe("the end of a sentence", () => {
  it("comes back if nobody minds, and all is as it was", () => {
    const { run, piece } = hallWith("fullStop")
    goBeside(run, piece.homeX + STOP.aside, -1)
    const events = press(run, { attack: true }, LATE_STEPS)
    walkTo(run, piece.homeX - 6 * CELL)
    events.push(...play(run, {}, WRITES_FOR))
    expect(told(events, "fullStop", "stops")).toBe(true)
    expect(piece.spin).toBe(0)
    expect(isFound(run, "fullStop")).toBe(false)
  })

  it("weakens those who got the heir before", () => {
    const hidden = hallWith("fullStop")
    const { run } = hidden
    const [biter, other] = (["biter", "candleback"] as const).map((kind, i) =>
      createFoe(kind, 900 + i, 5 * CELL, 5 * CELL),
    )
    const before = [biter.health, other.health]
    run.rooms[(run.at + 1) % run.rooms.length].foes.push(biter, other)
    answers.fullStop(hidden)
    expect(biter.health).toBeLessThan(before[0])
    expect(other.health).toBe(before[1])
  })
})

describe("where they are", () => {
  it("only tells of an heir who has fallen", () => {
    const last = { name: "Odo", felledBy: BITTEN }
    const isTold = (hasWon: boolean) =>
      Array.from({ length: 40 }, (_, seed) =>
        newRun({ seed, part: 4, lore: loreOf(), left: { hasWon, last } }),
      ).some((run) => kindsIn(run).includes("fullStop"))
    expect(isTold(false)).toBe(true)
    expect(isTold(true)).toBe(false)
  })

  const kindsIn = (run: Run) =>
    run.rooms.flatMap(({ pieces }) =>
      pieces.flatMap(({ kind }) => HIGH_NAMES.filter((name) => name === kind)),
    )

  describe.each([0, 1, 2, 3, 4])("in part %i", (part) => {
    const own = HIGH_NAMES.filter((name) => highKinds[name].part === part)
    const EACH = 20
    const begins = [1, 1 + EACH, 1 + 2 * EACH]
    let count = 0

    it.each(begins)("is none of another part, from castle %i on", (from) => {
      for (let seed = from; seed < from + EACH; seed += 1) {
        const run = newRun({ seed, part, lore: loreOf() })
        const there = kindsIn(run)
        for (const name of there) expect(own).toContain(name)
        count += there.length
      }
    })

    it("is each often there for who lacks it", () => {
      const seeds = EACH * begins.length
      // Nobody has gone before, so there is nothing to be told of anybody.
      const most = own.filter((name) => name !== "fullStop").length * seeds
      expect(count).toBeLessThanOrEqual(most)
      // Those who need the open sky find a place in every other castle.
      expect(count).toBeGreaterThanOrEqual(most * 0.35)
    })
  })
})
