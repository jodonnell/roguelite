import { describe, expect, it } from "vitest"
import type { Input } from "@/src/sim/input"
import { craftIn } from "@/src/sim/craft"
import type { Run } from "@/src/sim/state"
import { plantAt } from "@/test/sim/knacks/deeds"
import { play, playUntil } from "@/test/sim/play"
import { HALL, wield } from "./wield"

const isFree = ({ hero }: Run) => hero.move === "free"
const KEYS = { high: { up: true }, level: {}, low: { down: true } } as const
type Note = keyof typeof KEYS

const strike = (run: Run, note: Note) => {
  const keys: Partial<Input> = KEYS[note]
  const events = play(run, { ...keys, attack: true }, 1)
  events.push(...playUntil(run, isFree, keys))
  return events
}
const tune = (run: Run, ...notes: Note[]) => {
  const events = notes.flatMap((note) => strike(run, note))
  events.push(...play(run, {}, 25))
  return events
}
const chords = (events: ReturnType<typeof tune>) =>
  events.flatMap((event) =>
    event.type === "craft" && event.what.startsWith("chord")
      ? [event.what]
      : [],
  )

describe("the left-behind fiddle", () => {
  it("sounds a chord after three different notes, in any order", () => {
    const run = wield("fiddle", HALL)
    expect(chords(tune(run, "high", "level"))).toEqual([])
    expect(chords(tune(run, "low"))).toEqual(["chord low"])
    expect(chords(tune(run, "low", "high", "level"))).toEqual(["chord level"])
    expect(chords(tune(run, "level", "low", "high"))).toEqual(["chord high"])
  })

  it("sounds none when a note comes twice, which is sour", () => {
    const run = wield("fiddle", HALL)
    const events = tune(run, "high", "high", "level")
    expect(chords(events)).toEqual([])
    const what = events.map((event) => event.type === "craft" && event.what)
    expect(what).toContain("sour")
    // But the last ones still count.
    expect(chords(tune(run, "low"))).toEqual(["chord low"])
  })

  /** What somebody loses there by the last of three notes, behind the first who is met. */
  const lostAt = (aside: number, up: number, ...notes: [Note, Note, Note]) => {
    const run = wield("fiddle", HALL.replace("c..", "c.c"))
    const [first, second] = run.rooms[run.at].foes
    const put = (foe: typeof first, x: number, y: number) =>
      Object.assign(foe, { x, y, health: 10_000, heldSteps: 10_000 })
    const last = notes[2]
    put(first, run.hero.x + 9000, run.hero.y)
    put(second, run.hero.x + 9000, run.hero.y)
    strike(run, notes[0])
    strike(run, notes[1])
    play(run, {}, 60)
    put(first, run.hero.x + 250, run.hero.y)
    put(second, run.hero.x + aside, run.hero.y - up)
    tune(run, last)
    return 10_000 - second.health
  }

  it("sends the chord the way that its last note went, far past her light", () => {
    const level = ["high", "low", "level"] as const
    const high = ["low", "level", "high"] as const
    const low = ["high", "level", "low"] as const
    expect(lostAt(480, 0, ...level)).toBeGreaterThan(0)
    expect(lostAt(480, 0, ...low)).toBe(0)
    expect(lostAt(-240, 0, ...low)).toBeGreaterThan(0)
    expect(lostAt(-240, 0, ...level)).toBe(0)
    expect(lostAt(110, 260, ...high)).toBeGreaterThan(0)
    expect(lostAt(110, 260, ...low)).toBe(0)
  })

  it("sends her fireflies from flower to flower with each note", () => {
    const run = wield("fiddle", HALL)
    plantAt(run, { x: run.hero.x + 300, y: run.hero.y })
    const events = strike(run, "level")
    const what = events.map((event) => event.type === "knack" && event.what)
    expect(what).toContain("send")
  })

  it("forgets a tune that isn't played on", () => {
    const run = wield("fiddle", HALL)
    tune(run, "high", "level")
    play(run, {}, 200)
    expect(craftIn(run.hero, "fiddle").tune).toEqual([])
    expect(chords(tune(run, "low"))).toEqual([])
  })
})
