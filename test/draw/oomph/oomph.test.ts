import { createOomph } from "@/src/draw/oomph"
import { createFlashes } from "@/src/draw/flashes"
import { chooseOomph, type OomphLevel } from "@/src/session/oomph"
import { hurtFoe } from "@/src/sim/hurt"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun } from "@/test/sim/play"

afterEach(() => chooseOomph(0))

const LONG = 200

/** A strong blow to the right on one of two foes, and what follows on it. */
const strike = (
  level: OomphLevel,
  { shake = 1, flashes = 1, blows = 1 } = {},
) => {
  chooseOomph(level)
  const run = newRun()
  const room = run.rooms[run.at]
  room.foes = [60, 90].map((aside, i) =>
    Object.assign(
      createFoe("candleback", 900 + i, run.hero.x + aside, run.hero.y),
      {
        health: 100_000,
      },
    ),
  )
  const comfort = { shake, flashes }
  const answer = vi.fn()
  const blaze = vi.fn()
  const dust = vi.fn()
  const asked = createFlashes(comfort)
  const oomph = createOomph({
    comfort,
    flashes: asked,
    room: { answer },
    hero: { blaze },
    sparks: { dust },
  })
  const seen: { shove: number; wide: number; isFrozen: boolean }[] = []
  for (let i = 0; i < LONG; i += 1) {
    asked.step()
    run.events = []
    if (run.freeze > 0) run.freeze -= 1
    else run.step += 1
    if (i < blows * 4 && i % 4 === 0) {
      room.foes[0].safeSteps = 0
      const damage = run.stats.damage * 3
      hurtFoe(run, room.foes[0], damage, 1, { kind: "swing" })
      run.freeze = 3
    }
    oomph.step(run)
    const wide = oomph.bodyOf(room.foes[0])?.wide ?? 1
    const isFrozen = run.freeze > 0
    seen.push({ shove: oomph.shove(1).x, wide, isFrozen })
  }
  return { seen, answer, blaze, dust, other: oomph.bodyOf(room.foes[1]) }
}

describe("the weight of blows", () => {
  it("is nothing at all unless it is asked for", () => {
    const { seen, answer, blaze, dust } = strike(0)
    expect(seen.every(({ shove, wide }) => shove === 0 && wide === 1)).toBe(
      true,
    )
    for (const told of [answer, blaze, dust])
      expect(told).not.toHaveBeenCalled()
  })

  it("presses a foe flat while the game stands still, and then stretches it", () => {
    const { seen, other } = strike(2)
    const frozen = seen.filter(({ isFrozen }) => isFrozen)
    expect(frozen.length).toBeGreaterThan(0)
    for (const { wide } of frozen) expect(wide).toBeLessThan(1)
    expect(Math.max(...seen.map(({ wide }) => wide))).toBeGreaterThan(1)
    expect(seen.at(-1)?.wide).toBe(1)
    expect(other).toBeNull()
  })

  it("shoves the picture the way of the blow, and never back beyond its place", () => {
    const { seen } = strike(2)
    const shoves = seen.map(({ shove }) => shove)
    expect(shoves[0]).toBe(Math.max(...shoves))
    expect(Math.min(...shoves)).toBe(0)
    expect(shoves.at(-1)).toBe(0)
  })

  it("honors the settings for shaking and for flashes", () => {
    const still = strike(3, { shake: 0 }).seen
    expect(still.every(({ shove }) => shove === 0)).toBe(true)
    const lightOf = (flashes: number) =>
      strike(2, { flashes }).answer.mock.calls[0][0].light
    expect(lightOf(0.25)).toBeLessThan(lightOf(1))
  })

  it("lets the room light up no more than three times a second", () => {
    const { answer } = strike(3, { blows: 15 })
    const [first] = answer.mock.calls
    const bright = answer.mock.calls.filter(
      ([{ light }]) => light === first[0].light,
    )
    expect(answer.mock.calls.length).toBeGreaterThan(3)
    expect(bright.length).toBeLessThanOrEqual(3)
  })

  it("is more with each level", () => {
    const most = ([1, 2, 3] as const).map((level) =>
      Math.max(...strike(level).seen.map(({ shove }) => shove)),
    )
    expect(most).toEqual([...most].sort((a, b) => a - b))
    expect(new Set(most).size).toBe(most.length)
  })
})
