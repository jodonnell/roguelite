import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { type FoeName, foes } from "@/src/sim/foes"
import { DOWNED } from "@/src/sim/foes/swoop"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { foeOf } from "../look"
import { play, playUntil, runIn } from "../play"

/* Those that hang high up and well away, and dive through where the hero was. */

const ROOM = `
################################
#..............................#
#..............................#
#...................F..........#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.........@....................#
################################
`
const WIDE = `
##################################
${`#${".".repeat(32)}#\n`.repeat(9)}#.@...........................F...#
##################################
`
/** What a hero can strike that stands on the floor. */
const IN_REACH = 2 * CELL

const swoopers = ["dustpanic", "highstrung"] as const satisfies FoeName[]

describe.each(swoopers)("the %s", (name) => {
  const begin = () => runIn(ROOM.replace("F", foes[name].mark))
  const until = (run: Run, mood: string) =>
    playUntil(run, () => foeOf(run).mood === mood)
  const missed = () => {
    const run = begin()
    until(run, "strike")
    run.hero.x += 5 * CELL * (foeOf(run).x < run.hero.x ? 1 : -1)
    const { hero } = run
    hero.safeSteps = 0
    return run
  }

  it("rears up out of the reach of a sword, and for long enough to be seen", () => {
    const run = begin()
    until(run, "windup")
    const foe = foeOf(run)
    const began = run.step
    expect(run.hero.y - foe.y).toBeGreaterThan(IN_REACH)
    until(run, "strike")
    expect(run.step - began).toBeGreaterThanOrEqual(0.8 * STEPS_PER_SECOND)
  })

  it("hits a hero who stays there", () => {
    const run = begin()
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
    expect(foeOf(run).mood).toBe("strike")
  })

  it("dives to where the hero was as it let go, and on to the other side", () => {
    const run = begin()
    run.hero.safeSteps = 1e5
    until(run, "strike")
    const foe = foeOf(run)
    const { x } = run.hero
    const from = Math.sign(foe.x - x)
    until(run, "rest")
    expect(Math.sign(foe.x - x)).toBe(-from)
  })

  it("comes down in a bow: steep at first, and level at the end", () => {
    const run = begin()
    run.hero.safeSteps = 1e5
    until(run, "strike")
    const foe = foeOf(run)
    const { hero } = run
    play(run, {}, 6)
    const steep = Math.abs(foe.vy / foe.vx)
    playUntil(run, () => Math.abs(foe.x - hero.x) < CELL)
    expect(Math.abs(foe.vy / foe.vx)).toBeLessThan(steep / 2)
    expect(boxOf(foe).bottom).toBeGreaterThan(hero.y - hero.height)
  })

  const unharmed = (run: Run, keys: Parameters<typeof playUntil>[2]) => {
    until(run, "strike")
    playUntil(run, () => foeOf(run).mood === "rest", keys)
    expect(run.hero.health).toBe(run.stats.health)
  }

  it("misses who walks away from it as it lets go", () => {
    const run = begin()
    until(run, "windup")
    unharmed(run, { left: foeOf(run).x > run.hero.x })
  })

  it("misses who jumps over it", () => {
    const run = begin()
    until(run, "strike")
    const foe = foeOf(run)
    const { hero } = run
    playUntil(run, () => Math.abs(foe.x - hero.x) < 6 * CELL)
    playUntil(run, () => foe.mood === "rest", { jump: true })
    expect(hero.health).toBe(run.stats.health)
  })

  it("lies low for about a second after it has missed", () => {
    const run = missed()
    run.hero.safeSteps = 1e5
    until(run, "rest")
    const foe = foeOf(run)
    let low = 0
    playUntil(run, () => {
      if (run.hero.y - foe.y < CELL) low += 1
      return foe.mood === "idle"
    })
    expect(low).toBeGreaterThan(0.8 * STEPS_PER_SECOND)
    expect(low).toBeLessThan(2 * STEPS_PER_SECOND)
  })

  it("stays down there when it is hit then", () => {
    const run = missed()
    run.hero.safeSteps = 1e5
    until(run, "rest")
    const foe = foeOf(run)
    foe.health = 1e5
    play(run, {}, 20)
    hurtFoe(run, foe, 1, 1, { kind: "swing" })
    play(run, {}, 24)
    expect(foe.mood).toBe("rest")
  })

  it("is struck out of the air by a blow that meets its dive", () => {
    const run = begin()
    until(run, "strike")
    const foe = foeOf(run)
    foe.health = 1e5
    play(run, {}, 3)
    hurtFoe(run, foe, 5, 1, { kind: "swing" })
    expect(foe).toMatchObject({ mood: "rest", attack: DOWNED })
    expect(1e5 - foe.health).toBeGreaterThan(5)
    play(run, {}, 50)
    expect(run.hero.y - foe.y).toBeLessThan(CELL)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("tumbles far away from a blow that meets its dive", () => {
    const run = begin()
    until(run, "strike")
    const foe = foeOf(run)
    foe.health = 1e5
    playUntil(run, () => Math.abs(foe.x - run.hero.x) < 3 * CELL)
    const { x } = foe
    const way = Math.sign(x - run.hero.x) as 1 | -1
    hurtFoe(run, foe, 5, way, { kind: "swing" })
    play(run, {}, 50)
    expect((foe.x - x) * way).toBeGreaterThan(1.5 * CELL)
  })

  it("is not struck out of the air by what only stings", () => {
    const run = begin()
    until(run, "strike")
    const foe = foeOf(run)
    foe.health = 1e5
    hurtFoe(run, foe, 1, 1, { isLight: true })
    expect(foe.mood).toBe("strike")
  })

  const HIGH = ROOM.replace("F", ".").replace("@..........", "@......F...")

  it("hangs high already before a hero is near", () => {
    const run = runIn(WIDE.replace("F", foes[name].mark))
    const foe = foeOf(run)
    play(run, {}, 90)
    expect(foe.mood).toBe("idle")
    expect(foe.homeY - foe.y).toBeGreaterThan(3 * CELL)
  })

  it("is thrown up and away by a blow up there, and dives soon after", () => {
    const run = runIn(HIGH.replace("F", foes[name].mark))
    const foe = foeOf(run)
    const { hero } = run
    hero.safeSteps = 1e5
    foe.health = 1e5
    foe.y = hero.y - 3 * CELL
    hurtFoe(run, foe, 5, 1, { kind: "swing" })
    const { y } = foe
    play(run, {}, 24)
    expect(y - foe.y).toBeGreaterThan(CELL)
    playUntil(run, () => foe.mood === "windup", {}, 60)
  })

  it("dives even if the hero stays right under it", () => {
    const run = begin()
    const foe = foeOf(run)
    run.hero.safeSteps = 1e5
    playUntil(run, () => {
      if (foe.mood === "idle") run.hero.x = foe.x
      return foe.mood === "strike"
    })
  })

  it("doesn't lose its breath while it winds up", () => {
    const run = begin()
    run.hero.safeSteps = 1e5
    until(run, "windup")
    const foe = foeOf(run)
    play(run, {}, 20)
    run.hero.x = foe.x
    playUntil(run, () => foe.mood === "strike", { right: true })
    expect(foe.panted).toBe(0)
  })

  it("isn't lost on its way when a wall stops it", () => {
    const run = begin()
    run.hero.safeSteps = 1e5
    run.hero.x = 2 * CELL
    foeOf(run).x = 10 * CELL
    until(run, "strike")
    until(run, "rest")
    until(run, "idle")
    until(run, "strike")
  })
})
