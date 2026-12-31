import { describe, expect, it } from "vitest"
import { launch } from "@/src/sim/shots"
import { play, playUntil } from "../play"
import { alone, put } from "./arena"

/* What the foes of the attic and the tower send out, once the bell has sent it back. */

describe("a shout that the bell sends back", () => {
  it("startles who shouted it, and does the hero no harm", () => {
    const run = alone("bellguard")
    run.hero.safeSteps = 0
    const gossip = put(run, "eavesdropper", 6)
    const { x, y } = run.hero
    launch(run, {
      look: "hoot",
      size: 46,
      damage: 14,
      gravity: 0,
      x: x + 60,
      y: y - 30,
      vx: -7,
      vy: 0,
      by: gossip.id,
    })
    const [shot] = run.shots
    play(run, { spell: true }, 1)
    playUntil(run, () => shot.isFriendly, { spell: true }, 9)
    playUntil(run, () => gossip.attack === "startled", {}, 120)
    expect(run.hero.health).toBe(run.stats.health)
  })
})

describe("a chick that the bell sends back", () => {
  it("hits its racket as hard as from a sword", () => {
    const run = alone("bellguard")
    run.hero.safeSteps = 0
    const racket = put(run, "battledore", 6)
    const { x, y } = run.hero
    launch(run, {
      look: "chick",
      size: 38,
      damage: 15,
      gravity: 0,
      x: x + 60,
      y: y - 30,
      vx: -7,
      vy: 0,
      by: racket.id,
    })
    const { health } = racket
    const [shot] = run.shots
    play(run, { spell: true }, 1)
    playUntil(run, () => shot.isFriendly, { spell: true }, 9)
    expect(shot.damage).toBeGreaterThan(run.stats.damage)
    playUntil(run, () => racket.health < health || shot.rally === 1, {}, 200)
  })
})
