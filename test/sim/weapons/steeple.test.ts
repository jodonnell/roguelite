import { describe, expect, it } from "vitest"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { apart, HALL, lostBy, wield } from "./wield"

const inTheAir = ({ hero }: Run) => !hero.isGrounded
const isDown = ({ hero }: Run) => hero.vy > 0

/** Up with the first press, and then down on the foe with the next. */
const pounce = (run: Run) => {
  const foe = apart(run, 0)
  const under = () => {
    foe.x = run.hero.x
    foe.vx = 0
  }
  if (run.hero.isGrounded) {
    play(run, { attack: true }, 1)
    playUntil(run, inTheAir)
  }
  playUntil(run, isDown, {}, 60)
  under()
  play(run, { attack: true }, 1)
  expect(run.hero.move).toBe("plunge")
  const { health } = foe
  playUntil(run, () => foe.health < health || run.hero.isGrounded)
  return health - foe.health
}

describe("the springy steeple", () => {
  it("springs up with a swing from the ground, higher than a jump", () => {
    const highest = (keys: { attack?: boolean; jump?: boolean }) => {
      const run = wield("steeple", HALL)
      run.rooms[run.at].foes = []
      const { y } = run.hero
      play(run, keys, 1)
      playUntil(run, inTheAir, keys)
      playUntil(run, isDown, keys)
      return y - run.hero.y
    }
    expect(highest({ attack: true })).toBeGreaterThan(highest({ jump: true }))
  })

  it("plunges with every press in the air, without down", () => {
    const run = wield("steeple", HALL)
    expect(pounce(run)).toBeGreaterThan(0)
    expect(run.hero.vy).toBeLessThan(0)
  })

  it("hits harder with every bounce, until it stands again", () => {
    const run = wield("steeple", HALL)
    const [first, second, third] = [pounce(run), pounce(run), pounce(run)]
    expect(second).toBeGreaterThan(first)
    expect(third).toBeGreaterThan(second)
    apart(run, 400)
    playUntil(run, ({ hero }) => hero.isGrounded)
    play(run, {}, run.stats.streakSteps + 1)
    expect(pounce(run)).toBeCloseTo(first)
  })

  it("bounces off the ground while the key is held, and forgets nothing", () => {
    const run = wield("steeple", HALL)
    const first = pounce(run)
    apart(run, 400)
    playUntil(run, isDown)
    const events = play(run, { attack: true }, 1)
    events.push(
      ...playUntil(run, ({ hero }) => hero.move === "free", { attack: true }),
    )
    expect(events.map(({ type }) => type)).toContain("slam")
    expect(run.hero.vy).toBeLessThan(0)
    expect(pounce(run)).toBeGreaterThan(first)
  })

  it("stays on the ground when the key is let go", () => {
    const run = wield("steeple", HALL)
    apart(run, 400)
    play(run, { attack: true }, 1)
    playUntil(run, isDown)
    play(run, { attack: true }, 1)
    playUntil(run, ({ hero }) => hero.move === "free")
    play(run, {}, 2)
    expect(run.hero.isGrounded).toBe(true)
  })

  it("springs straight up, and not into the foe before it", () => {
    const run = wield("steeple", HALL)
    apart(run, 30)
    run.hero.safeSteps = 0
    const events = play(run, { attack: true }, 1)
    events.push(...playUntil(run, isDown))
    expect(events.map(({ type }) => type)).not.toContain("heroHurt")
  })

  it("hits what it springs away from only a little", () => {
    const run = wield("steeple", HALL)
    apart(run, 20)
    play(run, { attack: true }, 1)
    playUntil(run, ({ hero }) => hero.move === "free")
    const sprung = lostBy(run)
    expect(sprung).toBeGreaterThan(0)
    expect(pounce(run)).toBeGreaterThan(1.5 * sprung)
  })
})
