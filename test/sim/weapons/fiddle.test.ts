import { describe, expect, it } from "vitest"
import type { Input } from "@/src/sim/input"
import { craftIn } from "@/src/sim/craft"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { apart, HALL, lostBy, wield } from "./wield"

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
/** What a foe loses there by the chord alone, which is far out of the fiddle's reach. */
const lostAt = (gap: number, up: number, ...notes: Note[]) => {
  const run = wield("fiddle", HALL)
  const foe = apart(run, 0)
  foe.x = run.hero.x + gap
  foe.y = run.hero.y - up
  foe.heldSteps = 10_000
  tune(run, ...notes)
  return lostBy(run)
}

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

  it("hits less hard with a sour note", () => {
    const [plain, sour] = [wield("fiddle", HALL), wield("fiddle", HALL)]
    strike(sour, "level")
    for (const run of [plain, sour]) {
      apart(run, 40)
      strike(run, "level")
    }
    expect(lostBy(sour)).toBeLessThan(lostBy(plain))
  })

  it("sends the chord the way that its last note went", () => {
    const [level, high] = [
      ["high", "low", "level"],
      ["low", "level", "high"],
    ] as const
    const low = ["high", "level", "low"] as const
    expect(lostAt(480, 0, ...level)).toBeGreaterThan(0)
    expect(lostAt(480, 0, ...low)).toBe(0)
    expect(lostAt(-240, 0, ...low)).toBeGreaterThan(0)
    expect(lostAt(-240, 0, ...level)).toBe(0)
    expect(lostAt(0, 260, ...high)).toBeGreaterThan(0)
    expect(lostAt(0, 260, ...low)).toBe(0)
  })

  it("strikes up with a high note, and along the floor with a low one", () => {
    const above = wield("fiddle", HALL)
    const foe = apart(above, 0)
    foe.x = above.hero.x
    foe.y = above.hero.y - above.hero.height
    foe.heldSteps = 1000
    strike(above, "low")
    expect(lostBy(above)).toBe(0)
    strike(above, "high")
    expect(lostBy(above)).toBeGreaterThan(0)
  })

  it("forgets a tune that isn't played on", () => {
    const run = wield("fiddle", HALL)
    tune(run, "high", "level")
    play(run, {}, 200)
    expect(craftIn(run.hero, "fiddle").tune).toEqual([])
    expect(chords(tune(run, "low"))).toEqual([])
  })
})
