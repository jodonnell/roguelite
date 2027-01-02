import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { apart, EMPTY, HALL, lostBy, wield } from "./wield"
import { standIn } from "@/test/sim/standIn"

/** Lets the hero fall so many cells, with these keys held. */
const drop = (run: Run, cells: number, keys = {}) => {
  const floor = run.hero.y
  run.hero.y = floor - cells * CELL
  run.hero.isGrounded = false
  return playUntil(run, ({ hero }) => hero.isGrounded, keys, 200)
}
const says = (events: ReturnType<typeof play>, what: string) =>
  events.filter((event) => event.type === "craft" && event.what === what)

/** What a landing takes from a foe that stands so far beside the hero. */
const lostAt = (cells: number, gap: number) => {
  const run = wield("suitcase", HALL)
  apart(run, gap).heldSteps = 10_000
  drop(run, cells)
  return lostBy(run)
}

describe("the overpacked suitcase", () => {
  it("bursts as its hero lands, and harder the farther that has fallen", () => {
    const near = CELL
    expect(lostAt(2, near)).toBeGreaterThan(0)
    expect(lostAt(5, near)).toBeGreaterThan(1.5 * lostAt(2, near))
  })

  it("reaches farther, too", () => {
    const far = 3.5 * CELL
    expect(lostAt(2, far)).toBe(0)
    expect(lostAt(5, far)).toBeGreaterThan(0)
  })

  it("hits on both sides, as far as it is told to be seen", () => {
    const run = wield("suitcase", HALL)
    const foe = apart(run, 0)
    foe.x = run.hero.x - 2 * CELL
    foe.heldSteps = 10_000
    const [burst] = says(drop(run, 4), "lands")
    expect(lostBy(run)).toBeGreaterThan(0)
    expect(burst).toMatchObject({ x: run.hero.x, y: run.hero.y })
  })

  it("does nothing after a step down, but does after a plain jump", () => {
    const run = wield("suitcase", EMPTY)
    expect(says(drop(run, 1), "lands")).toHaveLength(0)
    play(run, { jump: true }, 2)
    const jump = playUntil(run, ({ hero }) => hero.isGrounded, { jump: true })
    expect(says(jump, "lands")).toHaveLength(1)
  })

  it("counts the fall from where it began, and not from before a jump", () => {
    const run = wield("suitcase", EMPTY)
    run.hero.y -= 5 * CELL
    run.hero.isGrounded = false
    playUntil(run, ({ hero }) => hero.vy > 15)
    const { y } = run.hero
    run.hero.vy = -1
    const [burst] = says(
      playUntil(run, ({ hero }) => hero.isGrounded),
      "lands",
    )
    const [whole] = says(drop(wield("suitcase", EMPTY), 5), "lands")
    expect(y).toBeLessThan(run.hero.y)
    if (burst) expect(burst).not.toEqual(whole)
  })

  it("lands on whoever is under it by itself, and throws its hero off", () => {
    const run = wield("suitcase", HALL)
    const foe = apart(run, 0)
    foe.x = run.hero.x
    foe.heldSteps = 10_000
    run.hero.safeSteps = 0
    run.hero.y -= 4 * CELL
    run.hero.isGrounded = false
    const events = playUntil(run, ({ hero }) => hero.vy < 0)
    expect(lostBy(run)).toBeGreaterThan(0)
    expect(says(events, "lands")).toHaveLength(1)
    // It isn't hurt by whom it has just landed on.
    foe.heldSteps = 0
    const { health } = run.hero
    play(run, { left: true }, 20)
    expect(run.hero.health).toBe(health)
  })

  it("doesn't bounce on one foe for ever", () => {
    const run = wield("suitcase", HALL)
    const foe = apart(run, 0)
    foe.heldSteps = 10_000
    run.hero.y -= 4 * CELL
    run.hero.isGrounded = false
    let landings = 0
    play(run, {}, 240, ({ hero, events }) => {
      foe.x = hero.x
      landings += says([...events], "lands").length
      return false
    })
    expect(landings).toBeLessThanOrEqual(2)
  })

  it("goes from one enemy to the next without touching the ground", () => {
    const run = wield("suitcase", HALL.replace("#....@c.", "#....@cc"))
    const [first, second] = run.rooms[run.at].foes
    for (const foe of [first, second]) {
      Object.assign(foe, { health: 10_000, heldSteps: 10_000 })
    }
    first.x = run.hero.x
    second.x = 5000
    run.hero.y -= 4 * CELL
    run.hero.isGrounded = false
    playUntil(run, ({ hero }) => hero.vy < 0)
    second.x = run.hero.x
    first.x = 5000
    const events = playUntil(run, ({ hero }) => hero.vy > 0)
    events.push(...playUntil(run, ({ hero }) => hero.vy < 0 || hero.isGrounded))
    expect(run.hero.isGrounded).toBe(false)
    expect(second.health).toBeLessThan(10_000)
  })

  it("makes a blow in a fall harder", () => {
    const lost = (cells: number) => {
      const run = wield("suitcase", HALL)
      const foe = apart(run, 40)
      foe.heldSteps = 10_000
      drop(run, cells, { down: true, attack: true })
      const [hit] = [lostBy(run)]
      return hit
    }
    expect(lost(5)).toBeGreaterThan(lost(3))
  })

  it("stops at a wall", () => {
    const walled = EMPTY.split("\n")
    walled[6] = "#.....#c.....................#"
    walled[7] = "#....@#......................#"
    const run = wield("suitcase", walled.join("\n"))
    const foe = standIn(run.rooms[run.at].foes[0])
    Object.assign(foe, { health: 10_000, heldSteps: 10_000 })
    drop(run, 5)
    expect(lostBy(run)).toBe(0)
  })

  it("whistles on its way down, before it lands", () => {
    const run = wield("suitcase", EMPTY)
    const events = drop(run, 5)
    const what = events.flatMap((e) => (e.type === "craft" ? [e.what] : []))
    expect(what[0]).toBe("falls")
    expect(what.at(-1)).toBe("lands")
  })
})
