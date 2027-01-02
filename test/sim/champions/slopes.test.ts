import { describe, expect, it } from "vitest"
import { CELL, isStoneAt } from "@/src/sim/grid"
import type { FoeName } from "@/src/sim/foes"
import { walkTo } from "@/src/sim/slopes"
import { dodges } from "../dodger"
import { playUntil } from "../play"
import { foesOf, meet, untilTrick } from "./arena"

/** A gentle hill that rises to the right, and is even at both ends. */
const HILL = String.raw`
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.....................//########
#...................//##########
#.................//############
#...............//##############
#.............//################
#...@.......//##################
################################
`

const WAYS = [
  ["up", 14, 20],
  ["down", 20, 14],
] as const
const HARMFUL = [
  "buttress",
  "candleback",
  "crumbailiff",
  "dandelord",
  "omnibus",
  "puddlewick",
  "slipsmith",
  "sloshpot",
] as const
const CASES = HARMFUL.flatMap((kind) =>
  WAYS.map(([way, foeAt, heroAt]) => {
    // This one goes for nobody who is much higher or lower.
    const nearer = kind === "slipsmith" ? Math.sign(heroAt - foeAt) * 3 : 0
    return { kind, way, foeAt: foeAt + nearer, heroAt }
  }),
)

/** Both on the hill, and the trick has begun. */
const begin = (kind: FoeName, foeAt: number, heroAt: number) => {
  const { run, hero, foe } = meet(kind, { picture: HILL })
  const { grid } = run.rooms[run.at]
  const foot = { x: hero.x, y: hero.y }
  for (const [body, at] of [
    [hero, heroAt],
    [foe, foeAt],
  ] as const) {
    const y = walkTo(grid, foot, at * CELL)
    Object.assign(body, { x: at * CELL, y, isGrounded: true })
  }
  foe.facing = foeAt < heroAt ? 1 : -1
  hero.facing = foeAt < heroAt ? -1 : 1
  untilTrick(run, foe)
  let isDone = false
  const isOver = () => {
    isDone ||= foe.mood === "rest"
    // Its next attack may begin before the last of the wax is out.
    return isDone && (run.shots.length === 0 || foe.mood === "windup")
  }
  return { run, hero, foe, grid, isOver }
}

describe.each(CASES)(
  "the trick of the $kind, $way a hill",
  ({ kind, foeAt, heroAt }) => {
    it("hurts a hero that stands still", () => {
      const { run, isOver } = begin(kind, foeAt, heroAt)
      playUntil(run, isOver)
      expect(run.hero.health).toBeLessThan(run.stats.health)
    })

    it("misses one that only runs and jumps, if it does so well", () => {
      const { run, isOver } = begin(kind, foeAt, heroAt)
      expect(dodges(run, isOver)).toBe(true)
    })
  },
)

describe("on a hill", () => {
  it("a gust runs along the ground", () => {
    const { run, grid } = begin("omnibus", 16, 22)
    const far: number[] = []
    playUntil(run, () => {
      for (const { look, x, y } of run.shots) {
        if (look !== "gust") continue
        expect(isStoneAt(grid, x, y + 2)).toBe(true)
        expect(isStoneAt(grid, x, y - 2)).toBe(false)
        far.push(x)
      }
      return far.length > 0 && run.shots.length === 0
    })
    expect(Math.max(...far) - Math.min(...far)).toBeGreaterThan(10 * CELL)
  })

  it("a drop burns where it came down, on the ground", () => {
    const { run, grid } = begin("puddlewick", 14, 20)
    playUntil(run, () => run.shots.some(({ look }) => look === "puddle"))
    for (const { look, x, y } of run.shots) {
      if (look !== "puddle") continue
      expect(isStoneAt(grid, x, y + 2)).toBe(true)
      expect(isStoneAt(grid, x, y - 2)).toBe(false)
    }
  })

  it("a ball bounces off the ground, and never gets into it", () => {
    const { run, grid } = begin("sloshpot", 20, 14)
    run.hero.safeSteps = 1e6
    let bounces = 0
    playUntil(run, () => {
      bounces += run.events.filter(({ type }) => type === "bounced").length
      for (const { look, x, y } of run.shots)
        if (look === "ball") expect(isStoneAt(grid, x, y - 2)).toBe(false)
      return bounces > 0 && run.shots.length === 0
    })
    expect(bounces).toBeGreaterThan(1)
  })

  it("a copy of a page stands on the ground", () => {
    const { run, grid } = begin("leaflet", 16, 22)
    playUntil(run, () => foesOf(run).length > 1)
    playUntil(run, () => foesOf(run).every(({ isGrounded }) => isGrounded))
    for (const { x, y } of foesOf(run))
      expect(isStoneAt(grid, x, y - 2)).toBe(false)
  })
})
