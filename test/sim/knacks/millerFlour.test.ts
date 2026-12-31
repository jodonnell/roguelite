import { describe, expect, it } from "vitest"
import { FUSE_STEPS } from "@/src/sim/flour"
import { CELL } from "@/src/sim/grid"
import { waitsOf } from "@/src/sim/heroes/styles/miller"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { alone, knackIn, put } from "./arena"
import { whatOf } from "./deeds"

/* What each of the miller's blows does to a cloud of his flour. */

const cloudIn = (run: Run) => knackIn(run, "miller").clouds[0]
/** Has a handful hang before him. */
const withFlour = () => {
  const run = alone("miller")
  play(run, { spell: true }, 1)
  play(run, {}, 24)
  return run
}
const shove = (run: Run) => play(run, { attack: true }, 1)
const hold = (run: Run, stage: "heave" | "quake") =>
  play(run, { attack: true }, waitsOf(run.stats)[stage] + 12)

describe("a shove into the flour", () => {
  it("pushes the cloud on, and doesn't light it", () => {
    const run = withFlour()
    const { x } = cloudIn(run)
    const what = whatOf([...shove(run), ...play(run, {}, 50)])
    expect(cloudIn(run).fuse).toBeNull()
    expect(cloudIn(run).x).toBeGreaterThan(x + 3 * CELL)
    expect(what.filter((one) => one === "waft")).toHaveLength(1)
  })

  it("pushes it to the side that he looks to", () => {
    const run = withFlour()
    run.hero.x = cloudIn(run).x + 90
    const { x } = cloudIn(run)
    play(run, { left: true }, 1)
    shove(run)
    play(run, {}, 50)
    expect(cloudIn(run).x).toBeLessThan(x - 3 * CELL)
  })

  it("leaves the spark to the blows that he holds back", () => {
    const run = withFlour()
    hold(run, "heave")
    playUntil(run, () => cloudIn(run)?.fuse !== null, {}, 20)
  })
})

describe("a boom under the miller while he holds his stone back", () => {
  it("takes him along with the stone still up", () => {
    const run = withFlour()
    run.hero.x = cloudIn(run).x
    hold(run, "quake")
    const { charge } = run.hero
    cloudIn(run).fuse = 1
    playUntil(run, (now) => whatOf(now.events).includes("boom"), {
      attack: true,
    })
    play(run, { attack: true }, FUSE_STEPS)
    expect(run.hero.isGrounded).toBe(false)
    expect(run.hero.move).toBe("swing")
    expect(run.hero.charge).toBeGreaterThanOrEqual(charge)
  })

  it("lets him shake the floor where he comes down", () => {
    const run = withFlour()
    const foe = put(run, "candleback", 0)
    foe.health = 1000
    run.hero.x = cloudIn(run).x
    hold(run, "quake")
    cloudIn(run).fuse = 1
    play(run, { attack: true }, FUSE_STEPS)
    playUntil(run, ({ hero }) => hero.isGrounded, { attack: true })
    expect(whatOf(play(run, {}, 12))).toContain("quake")
  })
})
