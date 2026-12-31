import { describe, expect, it } from "vitest"
import type { Stats } from "@/src/sim/stats"
import { launch } from "@/src/sim/shots"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun } from "../sim/play"
import { earOn, only } from "./earOn"

/** A run with these stats, and foes in a row to the right of the hero. */
const withStats = (stats: Partial<Stats>, foes = 1) => {
  const run = newRun({ stats })
  const { hero } = run
  hero.safeSteps = 1e6
  run.rooms[run.at].foes = Array.from({ length: foes }, (_, i) => {
    const foe = createFoe("sloshpot", 900 + i, hero.x + 150 * (i + 1), hero.y)
    foe.health = 1e6
    return foe
  })
  return { run, ...earOn(run) }
}

describe("the upgrades", () => {
  it("tell thorns from blows", () => {
    const dashed = withStats({ dashes: 1, dashDamage: 1 })
    dashed.hear(30, undefined, { right: true, dash: true })
    const struck = withStats({ dashDamage: 1 })
    struck.hear(40, () => only(struck.cues, "foeHit").length > 0, {
      attack: true,
    })
    const [scratch] = only(dashed.cues, "foeHit")
    const [blow] = only(struck.cues, "foeHit")
    expect(scratch.byThorns).toBe(true)
    expect(blow.byThorns).toBe(false)
  })

  it("let every third swing be heard to fly on", () => {
    const { run, hear, cues } = withStats({ charm: 1, charmSteps: 10 }, 0)
    const flown = () =>
      only(cues, "shot").filter(
        ({ look, does }) => look === "charm" && does === "flies",
      ).length
    while (flown() === 0 && run.step < 1000) {
      hear(1, undefined, { attack: true })
      hear(1)
    }
    expect(run.hero.swings).toBe(3)
  })

  it("let a firefly be heard each time that it flies on", () => {
    const { run, hear, cues } = withStats({}, 3)
    const { x, y } = run.hero
    const flight = { damage: 1, gravity: 0, x: x + 40, y: y - 20, vy: 0 }
    const firefly = { look: "firefly", size: 20, vx: 12, ...flight } as const
    launch(run, { ...firefly, isFriendly: true, seeks: true, helpings: 2 })
    hear(200)
    const hops = only(cues, "shot").filter(({ does }) => does === "hops")
    expect(hops.map(({ nth }) => nth)).toEqual([0, 1])
  })
})
