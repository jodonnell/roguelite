import { describe, expect, it } from "vitest"
import {
  type BeekeeperKnack,
  HEARS,
  HONEY_STEPS,
} from "@/src/sim/heroes/knacks/bees/bee"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"
import { standIn } from "@/test/sim/standIn"

const FIELD = `
####################
#..................#
#..................#
#..................#
#..................#
#..@.c.............#
####################
`

const bees = ({ hero }: Run) => (hero.knack as BeekeeperKnack).bees
const areDown = (run: Run) => bees(run).filter(({ task }) => task === "down")

/** A foe that only stands there, so far from a keeper with one bee. */
const sentTo = (away: number, field = FIELD) => {
  const run = runIn(field, {
    heir: { name: "Wren", hero: "beekeeper", quirk: "storyteller" },
    stats: { ...heroes.beekeeper.stats, bees: 1 },
  })
  run.hero.safeSteps = 10_000
  const [foe] = run.rooms[run.at].foes
  Object.assign(foe, { health: 1000, mood: "rest", moodSteps: -10_000 })
  standIn(foe).x = run.hero.x + away
  play(run, { attack: true }, 1)
  return { run, foe }
}
const { reach } = heroes.beekeeper.stats
const FAR = (reach + HEARS) / 2
const NEAR = reach - 10

describe("a bee on a foe without honey", () => {
  it("is swatted, and lies at the feet of who did it", () => {
    const { run, foe } = sentTo(FAR)
    const events = playUntil(run, () => areDown(run).length === 1)
    expect(
      events.some((one) => one.type === "knack" && one.what === "swatted"),
    ).toBe(true)
    // It has stung first, so it was worth something to send it.
    expect(foe.health).toBeLessThan(1000)
    // Whoever did it may walk on.
    const { x } = foe
    play(run, {}, 40)
    const [bee] = bees(run)
    expect(Math.abs(bee.x - x)).toBeLessThan(foe.width + 80)
    expect(run.hero.x + 100).toBeLessThan(bee.x)
  })

  it("is sooner back if its keeper goes there to fetch it", () => {
    const back = (goes: boolean) => {
      const { run } = sentTo(FAR)
      playUntil(run, () => areDown(run).length === 1)
      const { step } = run
      playUntil(run, () => areDown(run).length === 0, { right: goes })
      return run.step - step
    }
    expect(back(true)).toBeLessThan(back(false) / 3)
  })

  it("comes home by itself where the dipper has left honey", () => {
    const { run } = sentTo(NEAR)
    const events = playUntil(run, () => bees(run)[0].task === "home")
    expect(
      events.some((one) => one.type === "knack" && one.what === "swatted"),
    ).toBe(false)
  })

  it("finds none left if its keeper has kept away since", () => {
    const { run, foe } = sentTo(NEAR)
    playUntil(run, () => bees(run)[0].task === "home")
    play(run, {}, HONEY_STEPS)
    // It has walked about since.
    Object.assign(foe, { mood: "rest", moodSteps: -10_000, stunSteps: 0 })
    Object.assign(foe, { x: run.hero.x + FAR, y: run.hero.y, vx: 0, vy: 0 })
    Object.assign(run.hero, { facing: 1 })
    play(run, { attack: true }, 1)
    playUntil(run, () => areDown(run).length === 1)
  })

  it("lies on a shelf if that is where it was swatted", () => {
    const shelves = FIELD.replace(
      "#..@.c.............#",
      "#..@.c.............#\n#------------------#\n#..................#\n#..................#\n#..................#",
    )
    const { run } = sentTo(FAR, shelves)
    playUntil(run, () => areDown(run).length === 1)
    play(run, {}, 60)
    expect(Math.abs(bees(run)[0].y - run.hero.y)).toBeLessThan(CELL / 2)
  })
})
