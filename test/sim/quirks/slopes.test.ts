import { describe, expect, it } from "vitest"
import { isStoneAt } from "@/src/sim/grid"
import { play, playUntil } from "../play"
import { calmFoe, runWith } from "./odd"

/** A hero on a long, steep way down, with a foe at the foot of it. */
const HILL = String.raw`
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.@............................#
####\..........................#
#####\.........................#
######\........................#
#######\.......................#
########\......................#
#########\.....................#
##########\....................#
###########\...................#
############\...............c..#
################################
################################
`

describe("quirks on a slope", () => {
  it("has the goose walk down behind its ringer, as on even ground", () => {
    const run = runWith("goose", HILL)
    calmFoe(run)
    playUntil(run, ({ hero }) => hero.tilt !== 0, { right: true })
    let flown = 0
    playUntil(
      run,
      ({ hero, odd }) => {
        if (odd.goose?.isFlying) flown += 1
        return hero.tilt === 0
      },
      { right: true },
    )
    expect(flown).toBe(0)
  })

  it("sneezes along the slope", () => {
    const run = runWith("mightySneeze", HILL)
    const foe = calmFoe(run)
    foe.health = 1000
    playUntil(run, ({ hero }) => hero.tilt !== 0, { right: true })
    play(run, {}, 30)
    foe.x = run.hero.x + 250
    foe.y = run.hero.y + 250
    playUntil(run, ({ events }) => events.some(({ type }) => type === "sneeze"))
    expect(foe.health).toBeLessThan(1000)
  })

  it("has flowers grow on it", () => {
    const run = runWith("greenFingers", HILL)
    const foe = calmFoe(run)
    playUntil(run, ({ hero }) => hero.tilt !== 0, { right: true })
    play(run, {}, 30)
    const { x, y } = run.hero
    Object.assign(foe, { x: x + 70, y: y + 70, health: 1 })
    play(run, { attack: true }, 1)
    playUntil(run, ({ odd }) => odd.flowers?.length === 1)
    const flower = run.odd.flowers?.[0]
    if (!flower) throw new Error("Nothing grows there")
    const { grid } = run.rooms[run.at]
    expect(isStoneAt(grid, flower.x, flower.y + 3)).toBe(true)
    expect(isStoneAt(grid, flower.x, flower.y - 3)).toBe(false)
  })
})
