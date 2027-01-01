import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { goose as gooseQuirk } from "@/src/sim/quirks/goose"
import { spillCake } from "@/src/sim/loot"
import { play, playUntil } from "../play"
import { calmFoe, runWith } from "./odd"

describe("a goose", () => {
  const withGoose = () => {
    const run = runWith("goose")
    const foe = calmFoe(run)
    play(run, {}, 1)
    const { goose } = run.odd
    if (!goose) throw new Error("There is no goose")
    return { run, foe, goose }
  }

  it("follows its ringer", () => {
    const { run, goose } = withGoose()
    run.rooms[run.at].foes = []
    play(run, { right: true }, 90)
    play(run, {}, 60)
    expect(Math.abs(goose.x - run.hero.x)).toBeLessThan(150)
    expect(goose.y).toBe(run.hero.y)
  })

  it("flies up to where its ringer stands", () => {
    const { run, goose } = withGoose()
    run.rooms[run.at].foes = []
    run.rooms[run.at].grid[9].fill("platform", 5, 15)
    Object.assign(run.hero, { y: 9 * 60 })
    playUntil(run, ({ hero }) => goose.y === hero.y && !goose.isFlying)
  })

  it("bites a foe near its ringer, without holding up the fight", () => {
    const { run, foe, goose } = withGoose()
    foe.x = run.hero.x + 250
    const { health } = foe
    const events = playUntil(run, () => foe.health < health)
    expect(events.some(({ type }) => type === "honk")).toBe(true)
    expect(run.freeze).toBe(0)
    expect(goose.rest).toBeGreaterThan(0)
  })

  it("eats a cake before its ringer can", () => {
    const { run } = withGoose()
    run.rooms[run.at].foes = []
    spillCake(run, run.hero.x + 420, run.hero.y - 40)
    run.hero.health = 10
    const events = playUntil(
      run,
      () => !run.rooms[run.at].loot.some(({ look }) => look === "cake"),
    )
    expect(events.at(-1)?.type).toBe("gobble")
    expect(run.hero.health).toBe(10)
  })

  it("comes along through a door", () => {
    const { run, goose } = withGoose()
    const [{ to, by }] = run.castle.rooms[run.at].exits
    run.hero.isGrounded = true
    play(run, {}, 1)
    enterRoom(run, to, by)
    // As if it had come in by the door in this very step.
    gooseQuirk.react?.(run)
    play(run, {}, 90)
    const { x, y } = run.hero
    expect(Math.hypot(goose.x - x, goose.y - y)).toBeLessThan(600)
  })
})
