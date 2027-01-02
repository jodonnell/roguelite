import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { leanOf, TUMBLE } from "@/src/sim/foes/pewter"
import { enterRoom } from "@/src/sim/doors"
import { CELL, ceilingAbove } from "@/src/sim/grid"
import type { Foe } from "@/src/sim/foes/foe"
import { createHero } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { newRun, play, playUntil, runIn } from "../play"

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#..................#
#...@.....p........#
####################
`
const FLOOR = 7 * CELL
const HERO = createHero(0, 0, newRun().stats).height
const pewOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => pewOf(run).mood
const isHurt = (run: Run) => pewOf(run).health < foes.pewter.health

/** The hero is safe, and stands before it or behind it, near enough for a blow. */
const standBy = (run: Run, side: "front" | "back") => {
  const pew = pewOf(run)
  const way = side === "front" ? pew.facing : -pew.facing
  Object.assign(run.hero, {
    x: pew.x + way * 2.2 * CELL,
    y: FLOOR,
    facing: way > 0 ? -1 : 1,
    safeSteps: 100,
  })
}
const swing = (run: Run) => play(run, { attack: true }, 14)

describe("the pewter", () => {
  it.each(["front", "back"] as const)(
    "is hurt by a blow at its %s while it stands",
    (side) => {
      const run = runIn(ROOM)
      standBy(run, side)
      swing(run)
      expect(isHurt(run)).toBe(true)
    },
  )

  it("is hurt by a plunge onto its cushion", () => {
    const run = runIn(ROOM)
    Object.assign(run.hero, {
      x: pewOf(run).x,
      y: 3 * CELL,
      isGrounded: false,
    })
    play(run, {}, 1)
    playUntil(run, isHurt, { down: true, attack: true }, 60)
  })

  // On a short ledge it can't tumble, so nothing else would ever hurt it there.
  it("never is where a ceiling keeps heroes from coming down on it", () => {
    let count = 0
    const look = (run: Run, at: number, those: readonly Foe[]) => {
      for (const { kind, homeX, homeY } of those) {
        if (kind !== "pewter") continue
        count += 1
        const { grid } = run.rooms[at]
        const air = homeY - ceilingAbove(grid, homeX, homeY - 1)
        const { template } = run.castle.rooms[at]
        expect(air, template).toBeGreaterThan(foes.pewter.height + HERO)
      }
    }
    for (let seed = 0; seed < 60; seed += 1) {
      const run = newRun({ seed })
      run.rooms.forEach((room, at) => look(run, at, room.foes))
      const at = run.rooms.findIndex(({ siege }) => siege)
      const { siege } = run.rooms[at] ?? {}
      if (!siege) continue
      enterRoom(run, at, run.castle.rooms[at].exits[0].door)
      siege.waves = [["pewter", "pewter", "pewter"]]
      run.rooms[at].foes = []
      Object.assign(siege, { state: "shut" })
      playUntil(run, () => siege.coming.length > 0)
      look(run, at, siege.coming)
    }
    expect(count).toBeGreaterThan(0)
  })

  it("shows its soft underside to who is behind it as it rears up", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "windup" && pewOf(run).moodSteps > 20)
    standBy(run, "back")
    swing(run)
    expect(isHurt(run)).toBe(true)
  })

  it("tumbles end over end, onto who stands there", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    const { x, facing } = pewOf(run)
    run.hero.x = x + facing * TUMBLE * 0.8
    const { health } = run.hero
    playUntil(run, () => run.hero.health < health, {}, 90)
    playUntil(run, () => mood(run) === "rest")
    expect(Math.abs(pewOf(run).x - (x + facing * TUMBLE))).toBeLessThan(1)
  })

  it("stands higher than it is long, halfway over", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    const { height } = pewOf(run)
    let highest = 0
    playUntil(run, () => {
      const pew = pewOf(run)
      highest = Math.max(highest, pew.y - leanOf(pew).box.top)
      return mood(run) === "rest"
    })
    expect(highest).toBeGreaterThan(2 * height)
  })

  it("lies on its back then, and can be hit from anywhere", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "rest")
    standBy(run, "front")
    swing(run)
    expect(isHurt(run)).toBe(true)
  })

  it("stays there, however often it is hit", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "rest")
    const healths = [1, 2].map(() => {
      standBy(run, "front")
      swing(run)
      expect(mood(run)).toBe("rest")
      const { health } = pewOf(run)
      // Until the next swing can begin.
      play(run, {}, 20)
      return health
    })
    expect(healths[1]).toBeLessThan(healths[0])
  })

  it("sits back first, and only then goes over", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "windup")
    const turns: number[] = []
    playUntil(run, () => {
      turns.push(leanOf(pewOf(run)).turn)
      return mood(run) === "strike"
    })
    const lowest = turns.indexOf(Math.min(...turns))
    expect(Math.min(...turns)).toBeLessThan(0)
    expect(lowest).toBeLessThan(turns.indexOf(Math.max(...turns)))
  })

  it("leans back once more, right before it falls", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "windup" && pewOf(run).moodSteps > 60)
    const { turn } = leanOf(pewOf(run))
    playUntil(run, () => mood(run) === "strike")
    expect(leanOf(pewOf(run)).turn).toBeLessThan(turn)
  })

  it("rolls over its side to get up, and looks the other way then", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "rest")
    const { facing } = pewOf(run)
    // Right over it, it doesn't turn to who is there.
    playUntil(run, () => {
      run.hero.x = pewOf(run).x
      return mood(run) === "idle"
    })
    expect(pewOf(run).facing).toBe(-facing)
  })

  it("plods about its place while nobody is near", () => {
    const run = runIn(String.raw`
####################################
#..................................#
#..................................#
#..................................#
#..................................#
#..................................#
#.@......................p.........#
####################################
`)
    const pew = pewOf(run)
    const { homeX } = pew
    const places = Array.from({ length: 900 }, () => {
      play(run, {}, 1)
      // Or it would come to the hero: see `seek.ts`.
      pew.unseen = 0
      return pew.x - homeX
    })
    expect(Math.max(...places) - Math.min(...places)).toBeGreaterThan(CELL)
    expect(Math.max(...places.map(Math.abs))).toBeLessThan(5 * CELL)
    expect(mood(run)).toBe("idle")
  })

  it("harms nobody while it lies there", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "rest")
    Object.assign(run.hero, { x: pewOf(run).x, safeSteps: 0 })
    const { health } = run.hero
    play(run, {}, 10)
    expect(run.hero.health).toBe(health)
  })

  it("doesn't tumble off its floor, nor into a wall", () => {
    const run = runIn(`
####################
#..................#
#..................#
#..................#
#........p.........#
#......-----.......#
#..@...............#
####################
`)
    for (let i = 0; i < 400; i += 1) {
      Object.assign(run.hero, { x: 5.5 * CELL, y: 5 * CELL, vy: 0 })
      run.hero.safeSteps = 100
      play(run, {}, 1)
      expect(mood(run)).toBe("idle")
    }
  })

  it("doesn't tumble in under a low ceiling, where it might stay for good", () => {
    const run = runIn(`
####################
#...........########
#...........########
#...........########
#..................#
#........p.........#
#......------------#
#..@...............#
####################
`)
    const pew = pewOf(run)
    const { x } = pew
    const lure = () => {
      Object.assign(run.hero, { x: x + 3 * CELL, y: pew.y, vy: 0 })
      Object.assign(run.hero, { safeSteps: 100 })
    }
    for (let i = 0; i < 200; i += 1) {
      lure()
      play(run, {}, 1)
      expect(mood(run)).toBe("idle")
    }
  })

  it("tumbles up and down a slope, and stays on it", () => {
    const run = runIn(String.raw`
################################
#..............................#
#..............................#
#..............................#
#...............p..............#
#..........//########\\........#
#........//############\\......#
#......//################\\....#
#..@.//####################\\..#
################################
`)
    Object.assign(run.hero, { x: 6.5 * CELL, y: 7 * CELL })
    run.hero.safeSteps = 10_000
    const pew = pewOf(run)
    playUntil(run, () => pew.y >= 7 * CELL, {}, 3000)
    expect(pew.isGrounded).toBe(true)
  })
})
