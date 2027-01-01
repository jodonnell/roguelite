import { describe, expect, it } from "vitest"
import { createBag } from "@/src/draw/bag"
import { FOE_LINES } from "@/src/draw/story/foes"
import { LINES } from "@/src/draw/story/lines"
import { ODD_LINES } from "@/src/draw/story/oddities"
import { createMoments } from "@/src/draw/story/moments"
import { createTeller } from "@/src/draw/story/teller"
import { goDeeper } from "@/src/sim/descent"
import type { GameEvent } from "@/src/sim/events"
import type { FoeName } from "@/src/sim/foes"
import type { Siege } from "@/src/sim/siege"
import { calmFoe, runWith } from "../sim/quirks/odd"

/** So many letters fit on the screen, below the room. */
const MOST_LETTERS = 72

/** A room that is locked. */
const SIEGE: Siege = {
  state: "shut",
  gates: [],
  doors: [],
  count: 2,
  waves: [],
  hasLord: false,
  homes: [],
  coming: [],
  steps: 0,
  bars: [],
}

/** How many others came before the same one came again, at the least. */
const leastBetween = (told: readonly string[]) =>
  told.reduce((least, one, i) => {
    const before = told.lastIndexOf(one, i - 1)
    return i > 0 && before >= 0 ? Math.min(least, i - before - 1) : least
  }, Infinity)

describe("a bag", () => {
  it("gives nothing again before most of the rest was given", () => {
    const things = Array.from({ length: 12 }, (_, i) => String(i))
    const next = createBag(things)
    const given = Array.from({ length: 400 }, next)
    expect(new Set(given).size).toBe(things.length)
    expect(leastBetween(given)).toBeGreaterThanOrEqual(things.length / 2)
  })

  it("does with a single thing what it can", () => {
    const next = createBag(["cake"])
    expect([next(), next()]).toEqual(["cake", "cake"])
  })
})

describe("the storyteller", () => {
  it("goes on with the tale further in, and doesn't begin it again", () => {
    const tell = createTeller()
    const run = goDeeper(runWith("storyteller"))
    const lines: readonly string[] = LINES.deeper.map((line) =>
      line.replaceAll("%", run.ringer.name.split(" ")[0]),
    )
    expect(lines).toContain(tell(run)?.text)
  })

  /** What is said as the same thing happens again and again. */
  const tellMany = (event: GameEvent, times: number) => {
    const tell = createTeller()
    const run = runWith("storyteller")
    calmFoe(run)
    tell(run)
    run.events = [event]
    return Array.from({ length: times }, () => tell(run)?.text).filter(
      (text) => text !== undefined,
    )
  }
  const at = { x: 0, y: 0 }

  it("begins with whoever it is about", () => {
    const tell = createTeller()
    expect(tell(runWith("storyteller"))?.text).toBeTruthy()
  })

  it.each<GameEvent>([
    { ...at, type: "foeFell", kind: "biter", direction: 1 },
    { ...at, type: "heroHurt", damage: 1 },
    { ...at, type: "room" },
    { ...at, type: "cake", value: 5 },
  ])("doesn't soon say the same of $type again", (event) => {
    const told = tellMany(event, 60)
    expect(told).toHaveLength(60)
    expect(leastBetween(told)).toBeGreaterThanOrEqual(3)
  })

  it("only tells of a won room once the last wave has fallen", () => {
    const tellWith = (waves: FoeName[][]) => {
      const run = runWith("storyteller")
      const room = run.rooms[run.at]
      room.foes = []
      room.siege = { ...SIEGE, waves }
      const tell = createTeller()
      tell(run)
      run.events = [{ ...at, type: "foeFell", kind: "biter", direction: 1 }]
      const text = tell(run)?.text ?? ""
      return LINES.roomWon.some((line) => line.replaceAll("%", "Wren") === text)
    }
    expect(tellWith([["biter"]])).toBe(false)
    expect(tellWith([])).toBe(true)
  })

  it("names the foe and the hero", () => {
    const told = [
      ...tellMany({ ...at, type: "foeFell", kind: "dingle", direction: 1 }, 60),
      ...tellMany({ ...at, type: "heroHurt", damage: 1 }, 60),
    ].join(" ")
    expect(told).toContain("Dingle")
    expect(told).toContain("Wren")
    expect(told).not.toMatch(/[#%]/)
  })

  it("has lines that are short enough, and each only once", () => {
    const all = [LINES, FOE_LINES, ODD_LINES].flatMap((lines) =>
      Object.values<readonly string[]>(lines).flat(),
    )
    expect(new Set(all).size).toBe(all.length)
    expect(all.filter((line) => line.length > MOST_LETTERS)).toEqual([])
  })
})

describe("the moments of the storyteller", () => {
  /** Wins one hall after another, and tells how often something was said. */
  const sayIn = (halls: number) => {
    const next = createMoments(createTeller())
    const run = runWith("storyteller")
    const [foe] = run.rooms[run.at].foes
    const said = [next(run)]
    for (let i = 0; i < halls; i += 1) {
      run.rooms[run.at].foes = [foe]
      run.events = [{ type: "room", x: 0, y: 0 }]
      said.push(next(run))
      run.rooms[run.at].foes = []
      const fell = { x: 0, y: 0, kind: foe.kind, direction: 1 } as const
      run.events = [{ type: "foeFell", ...fell }]
      said.push(next(run))
    }
    run.events = []
    Object.assign(run, { ending: "won", endingSteps: 1 })
    said.push(next(run))
    return said.filter((text) => text !== null)
  }

  it("are three in a run, however long it is", () => {
    expect(sayIn(4)).toHaveLength(3)
    expect(sayIn(12)).toHaveLength(3)
  })
})
