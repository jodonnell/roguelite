import { describe, expect, it } from "vitest"
import type { WarhorseKnack } from "@/src/sim/heroes/knacks/warhorse"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { apart, HALL, lostBy, wield } from "./wield"

const isDown = ({ hero }: Run) => hero.vy > 0
const isGalloping = ({ hero }: Run) =>
  (hero.knack as WarhorseKnack).phase === "gallop"

/** At a gallop, with the one foe there is far behind it. */
const galloping = () => {
  const run = wield("steeple", HALL.replace("#....@c", "#c...@."))
  Object.assign(run.rooms[run.at].foes[0], { health: 10_000, x: 90 })
  play(run, { spell: true }, 1)
  playUntil(run, isGalloping)
  return run
}
/** Off the ground, with an attack at a gallop. */
const vaulting = () => {
  const run = galloping()
  play(run, { attack: true, right: true }, 1)
  playUntil(run, ({ hero }) => !hero.isGrounded)
  return run
}
/** Dives on a foe that is right under it. */
const dive = (run: Run) => {
  const [foe] = run.rooms[run.at].foes
  playUntil(run, isDown, {}, 60)
  const { health } = foe
  play(run, { attack: true }, 1)
  expect(run.hero.move).toBe("plunge")
  playUntil(run, () => {
    Object.assign(foe, { x: run.hero.x, vx: 0 })
    return foe.health < health || run.hero.isGrounded
  })
  return health - foe.health
}

describe("the springy steeple", () => {
  it("vaults out of a gallop, higher than any jump", () => {
    const run = galloping()
    const { y } = run.hero
    play(run, { attack: true, right: true }, 1)
    playUntil(run, ({ hero }) => !hero.isGrounded)
    playUntil(run, isDown)
    const jump = galloping()
    const { y: before } = jump.hero
    play(jump, { jump: true, right: true }, 2)
    playUntil(jump, isDown, { jump: true, right: true })
    expect(y - run.hero.y).toBeGreaterThan(before - jump.hero.y)
  })

  it("flies far ahead as it vaults", () => {
    const run = vaulting()
    const { x } = run.hero
    playUntil(run, isDown, { right: true })
    expect(run.hero.x - x).toBeGreaterThan(2 * run.hero.width)
  })

  it("only kicks from a stand, as the war horse does", () => {
    const run = wield("steeple", HALL)
    apart(run, 30)
    play(run, { attack: true }, 1)
    playUntil(run, ({ hero }) => hero.move === "free")
    expect(lostBy(run)).toBeGreaterThan(0)
    expect(run.hero.isGrounded).toBe(true)
    expect(run.hero.facing).toBe(-1)
  })

  it("dives with every press in the air, and bounces off whom it hits", () => {
    const run = vaulting()
    expect(dive(run)).toBeGreaterThan(0)
    playUntil(run, ({ freeze }) => freeze === 0)
    play(run, {}, 1)
    expect(run.hero.vy).toBeLessThan(0)
  })

  it("hits harder with every bounce", () => {
    const run = vaulting()
    // Its hooves trample it once as well, as in any leap.
    dive(run)
    const [second, third] = [dive(run), dive(run)]
    expect(third).toBeGreaterThan(second)
  })

  it("springs off the ground again while the key is held", () => {
    const run = vaulting()
    playUntil(run, isDown)
    play(run, { attack: true }, 1)
    const events = playUntil(run, ({ hero }) => hero.move === "free", {
      attack: true,
    })
    expect(events.map(({ type }) => type)).toContain("slam")
    expect(run.hero.vy).toBeLessThan(0)
  })
})
