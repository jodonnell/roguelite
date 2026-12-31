import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { dodges } from "../dodger"
import { play, playUntil } from "../play"
import { foesOf, isAt, meet, untilTrick } from "./arena"

/** Those whose trick does harm, and from where. */
const HARMFUL = [
  ["biter", { above: 2, aside: 4 }],
  ["buttress", {}],
  ["overdue", {}],
] as const

describe.each(HARMFUL)("the trick of the %s", (kind, place) => {
  const begin = () => {
    const { run, foe } = meet(kind, place)
    untilTrick(run, foe)
    return { run, isOver: () => foe.mood === "rest" && run.shots.length === 0 }
  }

  it("hurts a hero that stands still", () => {
    const { run, isOver } = begin()
    playUntil(run, isOver)
    expect(run.hero.health).toBeLessThan(run.stats.health)
  })

  it("misses one that only runs and jumps, if it does so well", () => {
    const { run, isOver } = begin()
    expect(dodges(run, isOver)).toBe(true)
  })
})

describe("Sir Hardback", () => {
  it("snaps three times, and aims anew each time", () => {
    const { run, foe } = meet("biter", { above: 3 })
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    const aims: number[] = []
    for (let i = 0; i < 3; i += 1) {
      playUntil(run, isAt(foe, "strike"))
      aims.push(foe.aimX)
      playUntil(run, () => foe.mood !== "strike")
      // The hero is behind it by now.
      run.hero.x = foe.x - Math.sign(foe.aimX) * 4 * CELL
    }
    expect(foe.mood).toBe("rest")
    expect(aims.map(Math.sign)).toEqual(
      [aims[0], -aims[0], aims[0]].map(Math.sign),
    )
  })
})

describe("Old Cornerstone", () => {
  it("comes back from the wall", () => {
    const { run, foe } = meet("buttress")
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    const ways: number[] = []
    while (foe.mood !== "rest") {
      if (isAt(foe, "strike")() && foe.moodSteps === 2) ways.push(foe.facing)
      play(run, {}, 1)
    }
    expect(ways).toEqual([-1, 1, -1])
  })

  it("stops at a ledge, and turns there too", () => {
    const { run, foe } = meet("buttress", {
      aside: 3,
      picture: `
################################
#..............................#
#..............................#
#..............................#
#...........@..................#
#.....##############...........#
#..............................#
################################
`,
    })
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    const { y } = foe
    playUntil(run, isAt(foe, "rest"))
    expect(foe.y).toBe(y)
  })
})

describe("Matron Hush", () => {
  it("comes from behind", () => {
    const { run, hero, foe } = meet("overdue")
    untilTrick(run, foe)
    const side = Math.sign(foe.x - hero.x)
    playUntil(run, isAt(foe, "strike"))
    expect(Math.sign(foe.x - hero.x)).toBe(-side)
    expect(foe.facing).toBe(side)
  })

  it("can be seen there for long before it strikes, and can't touch meanwhile", () => {
    const { run, hero, foe } = meet("overdue")
    untilTrick(run, foe)
    const { x } = foe
    playUntil(run, () => Math.abs(foe.x - x) > CELL)
    let seen = 0
    for (; foe.mood === "windup"; seen += 1) play(run, {}, 1)
    expect(seen).toBeGreaterThan(40)
    expect(hero.health).toBe(run.stats.health)
  })

  it("stays out of the walls", () => {
    const { run, hero, foe } = meet("overdue")
    hero.x = 2 * CELL
    foe.x = 7 * CELL
    untilTrick(run, foe)
    playUntil(run, isAt(foe, "strike"))
    expect(foe.x - foe.width / 2).toBeGreaterThanOrEqual(CELL)
  })
})

describe("Page One", () => {
  it("copies itself, and the room isn't clear until the copies fall", () => {
    const { run, foe } = meet("leaflet")
    untilTrick(run, foe)
    playUntil(run, isAt(foe, "rest"))
    expect(foesOf(run)).toHaveLength(3)
    expect(run.rooms[run.at].lostFoes).toBe(3)
    expect(foesOf(run).filter(({ reign }) => reign)).toEqual([foe])
    const ids = foesOf(run).map(({ id }) => id)
    expect(new Set(ids).size).toBe(3)
  })

  it("doesn't fill the room with them", () => {
    const { run } = meet("leaflet")
    run.hero.safeSteps = 1e6
    play(run, {}, 4000)
    expect(foesOf(run).length).toBeLessThanOrEqual(5)
  })
})
