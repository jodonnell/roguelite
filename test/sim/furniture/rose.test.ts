import { describe, expect, it } from "vitest"
import { bud, BRANCH_LONG } from "@/src/sim/furniture/bud"
import { play, playUntil, runIn } from "../play"
import { strikeFurniture } from "@/src/sim/stepFurniture"

const court = () =>
  runIn(
    `
################################
#..............................#
#..............................#
#.........1.........1..........#
#..............................#
#..............................#
#..............2...............#
#..............................#
#@.............................#
################################
`,
    { furniture: { 1: "bud", 2: "rose" } },
  )
const strikeBud = (run: ReturnType<typeof court>, which: number) => {
  const { pieces } = run.rooms[run.at]
  const target = pieces.filter(({ kind }) => kind === "bud")[which]
  run.hero.struck = []
  const [box] = bud.boxes?.(target, run) ?? []
  if (box) strikeFurniture(run, box)
  return target
}

describe("the rose in the courtyard", () => {
  it("unfolds a branch to the middle from each bud that is hit, for good", () => {
    const run = court()
    for (const which of [0, 1]) {
      const target = strikeBud(run, which)
      playUntil(run, () => target.state === "open")
      const [branch] = bud.ledges?.(target, run) ?? []
      expect(branch.right - branch.left).toBe(BRANCH_LONG)
      const middle = (run.rooms[run.at].grid[0].length * 60) / 2
      const reaches = (branch.left + branch.right) / 2 - target.x
      expect(Math.sign(reaches)).toBe(Math.sign(middle - target.x))
      Object.assign(run.hero, {
        x: (branch.left + branch.right) / 2,
        y: branch.y - 10,
        vy: 0,
      })
      play(run, {}, 20)
      expect(run.hero.y).toBe(branch.y)
    }
  })

  it("opens its great flower when all buds are open, and not before", () => {
    const run = court()
    const { pieces, loot } = run.rooms[run.at]
    const flower = pieces.find(({ kind }) => kind === "rose")
    strikeBud(run, 0)
    play(run, {}, 120)
    expect(flower?.state).toBe("")
    strikeBud(run, 1)
    playUntil(run, () => flower?.state === "open")
    expect(loot.length).toBeGreaterThan(0)
    // Whoever watches is told in the same step.
    const told = run.events.filter(({ type }) => type === "furniture")
    expect(told).toContainEqual(expect.objectContaining({ what: "spills" }))
  })
})
