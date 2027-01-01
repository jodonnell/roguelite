import { describe, expect, it } from "vitest"
import { craftIn } from "@/src/sim/craft"
import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { landingOf } from "@/src/sim/weapons/ways/pancake"
import { play, playUntil } from "@/test/sim/play"
import { apart, EMPTY, HALL, lostBy, wield } from "./wield"

const panOf = (run: Run) => craftIn(run.hero, "pancake")
const isOut = (run: Run) => panOf(run).cake !== null
const isIn = (run: Run) => !isOut(run)
const whats = (events: ReturnType<typeof play>) =>
  events.flatMap((event) => (event.type === "craft" ? [event.what] : []))
const toss = (run: Run, keys = {}) => {
  play(run, { attack: true, ...keys }, 1)
  playUntil(run, isOut)
}
/** Stands wherever it comes down. */
const goUnder = (run: Run) => {
  const x = landingOf(run)?.x
  if (x !== undefined) run.hero.x = x
}

describe("the pancake that must be caught", () => {
  it("flies out of the pan, and hits whom it meets", () => {
    const run = wield("pancake", HALL)
    apart(run, 230)
    toss(run)
    playUntil(run, (now) => lostBy(now) > 0)
    expect(lostBy(run)).toBeGreaterThan(run.stats.damage)
  })

  it("comes back to where it was thrown from, off whom it hits", () => {
    const run = wield("pancake", HALL)
    apart(run, 230)
    toss(run)
    expect(whats(playUntil(run, isIn, {}, 200))).toContain("caught")
  })

  it.each(["left", "right"])("comes back off a wall to the %s", (way) => {
    const run = wield("pancake", EMPTY)
    play(run, { [way]: true }, 400)
    toss(run, { [way]: true })
    playUntil(run, isIn, {}, 200)
    toss(run, { [way]: true, up: true })
    playUntil(run, isIn, {}, 300)
  })

  it("comes back out of a gate that shuts on it", () => {
    const run = wield("pancake", EMPTY)
    toss(run)
    play(run, {}, 5)
    const cake = panOf(run).cake!
    const { grid } = run.rooms[run.at]
    const column = Math.floor(cake.x / CELL)
    // On its far side.
    cake.x = (column + 0.9) * CELL
    for (let row = 0; row < grid.length; row += 1) grid[row][column] = "solid"
    playUntil(run, isIn, {}, 300)
  })

  it("gets hotter with each catch, and hits harder", () => {
    const run = wield("pancake", HALL)
    const hits: number[] = []
    for (let i = 0; i < 3; i += 1) {
      apart(run, 230)
      const before = lostBy(run)
      toss(run)
      playUntil(run, isIn, {}, 200)
      hits.push(lostBy(run) - before)
      expect(panOf(run).heat).toBe(i + 1)
      play(run, {}, 30)
    }
    expect(hits[1]).toBeGreaterThan(hits[0])
    expect(hits[2]).toBeGreaterThan(hits[1])
  })

  it("lies on the floor and is cold if nobody is there", () => {
    const run = wield("pancake", EMPTY)
    panOf(run).heat = 3
    toss(run)
    const there = landingOf(run)
    const events = playUntil(run, (now) => !!panOf(now).cake?.isDown)
    expect(whats(events)).toContain("flop")
    expect(panOf(run).heat).toBe(0)
    expect(panOf(run).cake?.x).toBeCloseTo(there?.x ?? 0, -1)
  })

  it("falls through a ledge over the head of whoever waits below", () => {
    const roofed = EMPTY.replace(/(#\.+#\n){3}(#\.+@)/, (rows) =>
      rows.replace(/#\.+#\n/, `#${"-".repeat(28)}#\n`),
    )
    const run = wield("pancake", roofed)
    toss(run, { up: true })
    const events = playUntil(run, (now) => {
      goUnder(now)
      return isIn(now) || !!panOf(now).cake?.isDown
    })
    expect(whats(events)).toContain("caught")
  })

  it("is picked up again, or makes room for a new one", () => {
    const run = wield("pancake", EMPTY)
    toss(run)
    playUntil(run, (now) => !!panOf(now).cake?.isDown)
    run.hero.x = panOf(run).cake?.x ?? 0
    play(run, {}, 2)
    expect(isIn(run)).toBe(true)
    toss(run)
    run.hero.x = 3 * CELL
    playUntil(run, isIn, {}, 600)
  })

  it("can be struck out of the air, which makes it hotter at once", () => {
    const run = wield("pancake", EMPTY)
    toss(run, { up: true })
    playUntil(run, (now) => {
      goUnder(now)
      const { hero, stats } = now
      const { y = 0, vy = 0 } = panOf(now).cake ?? {}
      return vy > 0 && hero.y - y < 1.5 * stats.reach
    })
    const events = play(run, { attack: true, up: true }, 1)
    events.push(...playUntil(run, ({ hero }) => hero.move === "free"))
    expect(whats(events)).toContain("volley")
    expect(isOut(run)).toBe(true)
    expect(panOf(run).heat).toBe(1)
  })

  it("leaves a pan that hits less than the pancake does", () => {
    const run = wield("pancake", HALL)
    const foe = apart(run, 5000)
    toss(run)
    playUntil(run, ({ hero }) => hero.move === "free")
    panOf(run).cake = null
    const cake = lostBy(run)
    foe.x = run.hero.x + 100
    expect(cake).toBe(0)
  })

  it("is in the pan again in the next room", () => {
    const run = wield("pancake", EMPTY)
    toss(run)
    const [{ to, by }] = run.castle.rooms[run.at].exits
    enterRoom(run, to, by)
    expect(isIn(run)).toBe(true)
  })
})
