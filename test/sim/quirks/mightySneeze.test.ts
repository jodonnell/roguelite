import { describe, expect, it } from "vitest"
import { launch } from "@/src/sim/shots"
import { play, playUntil } from "../play"
import { calmFoe, runWith } from "./odd"

describe("a mighty sneeze", () => {
  const beforeSneeze = () => {
    const run = runWith("mightySneeze")
    const foe = calmFoe(run)
    foe.health = 1000
    play(run, {}, 1)
    return { run, foe }
  }
  const hasSneezed = (run: ReturnType<typeof runWith>) =>
    run.events.some(({ type }) => type === "sneeze")

  it("is felt coming twice, and comes again", () => {
    const { run } = beforeSneeze()
    for (let i = 0; i < 2; i += 1) {
      const events = playUntil(run, hasSneezed)
      const told = events.filter(({ type }) => type === "tickle")
      expect(told).toHaveLength(2)
      play(run, {}, 1)
    }
  })

  it("throws the ringer back, and a foe before it away", () => {
    const { run, foe } = beforeSneeze()
    foe.x = run.hero.x + 250
    const { x } = run.hero
    playUntil(run, hasSneezed)
    expect(foe.health).toBeLessThan(1000)
    expect(foe.vx).toBeGreaterThan(0)
    play(run, {}, 30)
    expect(run.hero.x).toBeLessThan(x)
  })

  it("does nothing to one behind", () => {
    const { run, foe } = beforeSneeze()
    foe.x = run.hero.x - 250
    playUntil(run, hasSneezed)
    expect(foe.health).toBe(1000)
  })

  it("blows shots away", () => {
    const { run } = beforeSneeze()
    playUntil(run, ({ odd }) => odd.sneezeIn === 1)
    launch(run, {
      look: "blot",
      size: 30,
      damage: 5,
      gravity: 0,
      x: run.hero.x + 200,
      y: run.hero.y - 60,
      vx: -1,
      vy: 0,
    })
    play(run, {}, 2)
    expect(run.shots).toEqual([])
  })
})
