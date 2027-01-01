import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { GLIDE_SPEED } from "@/src/sim/foes/oil"
import { movers } from "../movers"
import { play, playUntil, runIn } from "../play"

const ROOM = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..@................c..i.......#
################################
`
const smithOf = (run: Run) =>
  run.rooms[run.at].foes.find(({ kind }) => kind === "slipsmith")!
const friendOf = (run: Run) =>
  run.rooms[run.at].foes.find(({ kind }) => kind !== "slipsmith")!
const isOiled = (run: Run) => friendOf(run).oilSteps > 0

/** A room in which nothing touches the hero, whatever comes. */
const quietly = (picture = ROOM) => {
  const run = runIn(picture)
  run.hero.safeSteps = 100_000
  return run
}

/** For how many steps a friend rests after its strike. */
const restOf = (run: Run) => {
  playUntil(run, () => friendOf(run).mood === "strike")
  playUntil(run, () => friendOf(run).mood === "rest")
  let steps = 0
  playUntil(run, () => {
    steps += 1
    return friendOf(run).mood !== "rest"
  })
  return steps
}

describe("the slipsmith", () => {
  it("oils a friend, and warns before that", () => {
    const run = quietly()
    playUntil(run, () => smithOf(run).mood === "windup")
    expect(smithOf(run).attack).toBe("oil")
    expect(isOiled(run)).toBe(false)
    playUntil(run, () => isOiled(run), {}, 120)
  })

  it("doesn't get to it if a blow breaks it off", () => {
    const run = quietly()
    const smith = smithOf(run)
    playUntil(run, () => smith.mood === "windup")
    Object.assign(run.hero, { x: smith.x - 2 * CELL, facing: 1 })
    play(run, { attack: true }, 12)
    expect(smith.mood).toBe("idle")
    expect(isOiled(run)).toBe(false)
  })

  it("leaves those alone that fly", () => {
    const run = quietly(ROOM.replace("c", "b"))
    for (let i = 0; i < 600; i += 1) {
      play(run, {}, 1)
      expect(isOiled(run)).toBe(false)
    }
  })

  it("keeps away from the hero while it has a friend", () => {
    const run = quietly()
    const smith = smithOf(run)
    smith.x = 14 * CELL
    run.hero.x = 12 * CELL
    playUntil(run, () => smith.x > 16 * CELL)
  })

  it("squirts at the hero once it is alone", () => {
    const run = runIn(ROOM.replace("c", "."))
    const { health } = run.hero
    playUntil(run, () => run.hero.health < health)
  })
})

describe("one that is oiled", () => {
  it("hardly rests", () => {
    const run = quietly()
    const smith = smithOf(run)
    run.rooms[run.at].foes = [friendOf(run)]
    const usual = restOf(run)
    run.rooms[run.at].foes.push(smith)
    friendOf(run).oilSteps = 10_000
    expect(restOf(run)).toBeLessThan(usual / 2)
  })

  const runAfter = (isOily: boolean, heroAt = 3 * CELL) => {
    const run = quietly(ROOM.replace("c", "u"))
    const friend = friendOf(run)
    run.hero.x = heroAt
    if (isOily) friend.oilSteps = 10_000
    else run.rooms[run.at].foes = [friend]
    const { x } = friend
    let nearest = x
    for (let i = 0; i < 240; i += 1) {
      play(run, {}, 1)
      nearest = Math.min(nearest, friend.x)
    }
    return { went: x - nearest, left: nearest - run.hero.x }
  }

  it("glides after who keeps away from it, even if it never walks", () => {
    expect(runAfter(false).went).toBe(0)
    expect(runAfter(true).went).toBeGreaterThan(4 * CELL)
  })

  it("glides no nearer than it takes to see it coming", () => {
    expect(runAfter(true).left).toBeGreaterThan(3 * CELL)
  })

  it("never glides over an edge", () => {
    const run = quietly(`
################################
#..............................#
#..............................#
#..............................#
#...................u..i.......#
#................--------------#
#..@...........................#
################################
`)
    const friend = friendOf(run)
    friend.oilSteps = 10_000
    const { y } = friend
    play(run, {}, 300)
    expect(friend.y).toBe(y)
  })

  it("is slower than any hero that runs on", () => {
    for (const { speed } of movers.map(({ stats }) => stats))
      expect(GLIDE_SPEED).toBeLessThan(speed)
  })

  it("slips when it wears off, and lies there", () => {
    const run = quietly()
    friendOf(run).oilSteps = 5
    const events = play(run, {}, 6)
    expect(events.map(({ type }) => type)).toContain("slip")
    expect(friendOf(run).mood).toBe("rest")
    expect(friendOf(run).oilSteps).toBe(0)
  })

  it("slips at once when the last slipsmith falls", () => {
    const run = quietly()
    friendOf(run).oilSteps = 1000
    play(run, {}, 5)
    expect(isOiled(run)).toBe(true)
    run.rooms[run.at].foes = [friendOf(run)]
    const events = play(run, {}, 2)
    expect(events.map(({ type }) => type)).toContain("slip")
  })
})

describe("a slipsmith that is hit", () => {
  const struck = (x: number) => {
    const run = quietly(ROOM.replace("c", "."))
    const smith = smithOf(run)
    smith.x = x
    hurtFoe(run, smith, 1, 1)
    return { run, smith }
  }

  it("slides off on its own oil, much further than others", () => {
    const { run, smith } = struck(8 * CELL)
    playUntil(run, () => smith.mood === "rest", {}, 40)
    expect(smith.attack).toBe("skid")
    play(run, {}, 60)
    expect(smith.x).toBeGreaterThan(13 * CELL)
    playUntil(run, () => smith.mood === "idle")
    expect(smith.attack).toBe("")
  })

  it("is dented by a wall, and then easy to hurt", () => {
    const { run, smith } = struck(27 * CELL)
    playUntil(run, () => smith.attack === "dented", {}, 90)
    const { health } = smith
    hurtFoe(run, smith, 2, 1)
    expect(health - smith.health).toBeGreaterThan(2)
  })

  it("isn't lost if it is hit again as it slides", () => {
    const { run, smith } = struck(8 * CELL)
    playUntil(run, () => smith.mood === "rest", {}, 40)
    hurtFoe(run, smith, 1, -1)
    playUntil(run, () => smith.mood === "idle" && smith.attack === "")
  })
})
