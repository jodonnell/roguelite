import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { createKnack } from "@/src/sim/knack"
import { bookIn, ECHO_STEPS, foldOf, heardIn, turnPage } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import { play } from "../play"
import { roomWith } from "./roomWith"

const NAMES = Object.keys(heroes) as HeroName[]
/** Farther than any weapon gets. */
const FAR = 500

const inHall = (): Run => {
  const run = roomWith("greatRecord", { 5: "1" })
  play(run, {}, 60, ({ hero }) => hero.isGrounded)
  // Nothing of how it came here is to be heard.
  turnPage(run, { isMirrored: false, hasHis: false })
  return run
}

const goTo = (run: Run, x: number) =>
  Object.assign(run.hero, { x, wasX: x, vx: 0, vy: 0 })

/** Strikes once, and waits until that is over. */
const strikeOnce = (run: Run) => {
  play(run, { attack: true }, 1)
  play(run, {}, 40, ({ hero }) => hero.move === "free")
}

const readIn = (run: Run) => bookIn(run)?.read ?? null

describe("the great record", () => {
  it("does all that the hero did once more, a little later", () => {
    const run = inHall()
    const at: number[] = []
    for (let i = 0; i < ECHO_STEPS + 40; i += 1) {
      play(run, { right: i % 30 < 20, jump: i % 50 < 10 }, 1)
      at.push(run.hero.x)
      const read = readIn(run)
      if (read && i > ECHO_STEPS) {
        expect(read.hero.x).toBe(at[i - ECHO_STEPS - 1])
      }
    }
    expect(readIn(run)).not.toBeNull()
  })

  it("strikes the hero with its own blow, if that is still there", () => {
    const run = inHall()
    strikeOnce(run)
    const { health } = run.hero
    play(run, {}, ECHO_STEPS + 20)
    expect(run.hero.health).toBeLessThan(health)
  })

  it("strikes nobody who has gone away", () => {
    const run = inHall()
    strikeOnce(run)
    const { health } = run.hero
    goTo(run, run.hero.x + FAR)
    play(run, {}, ECHO_STEPS + 20)
    expect(run.hero.health).toBe(health)
  })

  it("harms nobody by an echo that only walks", () => {
    const run = inHall()
    const { health } = run.hero
    play(run, {}, 2 * ECHO_STEPS)
    expect(readIn(run)).not.toBeNull()
    expect(run.hero.health).toBe(health)
  })

  it("tells what is coming before it comes", () => {
    const run = inHall()
    strikeOnce(run)
    const { book } = run.rooms[run.at].pieces[0]
    if (!book) throw new Error("There is no book")
    const coming = Array.from({ length: ECHO_STEPS }, (_, i) =>
      heardIn(book, i + 1, foldOf(run)),
    )
    const heard = coming.map(() => {
      run.hero.safeSteps = 99
      play(run, {}, 1)
      return readIn(run)
    })
    expect(heard.map((line) => line?.blows)).toEqual(
      coming.map((line) => line?.blows),
    )
    expect(coming.some((line) => line && line.blows.length > 0)).toBe(true)
  })

  it("strikes on the other side of the fold once the page is turned", () => {
    const run = inHall()
    turnPage(run, { isMirrored: true, hasHis: false })
    const fold = foldOf(run)
    goTo(run, fold - FAR)
    strikeOnce(run)
    const { health } = run.hero
    goTo(run, fold + FAR)
    play(run, {}, ECHO_STEPS + 20)
    expect(run.hero.health).toBeLessThan(health)
  })

  it("forgets what stood on the old page", () => {
    const run = inHall()
    strikeOnce(run)
    turnPage(run, { isMirrored: false, hasHis: false })
    const { health } = run.hero
    play(run, {}, ECHO_STEPS + 20)
    expect(run.hero.health).toBe(health)
  })

  it.each(NAMES)("takes down the blows of a %s", (hero) => {
    const run = inHall()
    run.ringer = { ...run.ringer, hero }
    Object.assign(run.stats, heroes[hero].stats)
    run.hero.knack = createKnack(hero, run.stats)
    let hasStruck = false
    play(run, { attack: true }, 30, () => {
      hasStruck ||= !!bookIn(run)?.lines.some(({ blows }) => blows.length > 0)
      return hasStruck
    })
    play(run, {}, 90, () => {
      hasStruck ||= !!bookIn(run)?.lines.some(({ blows }) => blows.length > 0)
      return hasStruck
    })
    expect(hasStruck).toBe(true)
  })

  it("reads out a blow where the weapon was", () => {
    const run = inHall()
    strikeOnce(run)
    const blows = bookIn(run)?.lines.flatMap((line) => line.blows) ?? []
    expect(blows.length).toBeGreaterThan(0)
    for (const box of blows) expect(overlaps(box, boxOf(run.hero))).toBe(true)
  })

  it("is heard shortly before each blow that it reads out", () => {
    const run = inHall()
    play(run, { attack: true }, 1)
    const warns = play(run, {}, ECHO_STEPS - 10).filter(
      (event) => event.type === "furniture" && event.what === "warns",
    )
    expect(warns).toHaveLength(1)
    expect(bookIn(run)?.read?.blows ?? []).toEqual([])
  })
})
