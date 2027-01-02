import { createBlows } from "@/src/session/blows"
import { hurtFoe } from "@/src/sim/hurt"
import { createLegacy } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { createListener } from "@/src/sound/cues"
import { newRun } from "@/test/sim/play"

type How = NonNullable<Parameters<typeof hurtFoe>[4]>
const STURDY = 100_000

const fight = (foes = 2) => {
  const run = newRun()
  const room = run.rooms[run.at]
  const { x, y } = run.hero
  room.foes = Array.from({ length: foes }, (_, i) => {
    const foe = createFoe("candleback", 900 + i, x + 60 + i * 10, y)
    return Object.assign(foe, { health: STURDY })
  })
  return { run, foes: room.foes, blowIn: createBlows() }
}
type Fight = ReturnType<typeof fight>

/** A plain blow on the first foe, so many steps after whatever was before. */
const strike = (
  { run, foes, blowIn }: Fight,
  {
    damage = run.stats.damage,
    after = 20,
    ...how
  }: How & {
    damage?: number
    after?: number
  } = {},
) => {
  run.step += after
  run.events = []
  foes[0].safeSteps = 0
  hurtFoe(run, foes[0], damage, 1, { kind: "swing", ...how })
  return blowIn(run)
}

describe("the weight of a blow", () => {
  it("grows in a row, of which the third is a large one", () => {
    const it = fight()
    const row = [1, 2, 3, 4].map(() => strike(it))
    const [first, second, third, next] = row.map((blow) => blow?.weight ?? 0)
    expect(second).toBeGreaterThan(first)
    expect(third).toBeGreaterThan(second)
    expect(next).toBe(first)
    expect(row.map((blow) => blow?.isLarge)).toEqual([
      false,
      false,
      true,
      false,
    ])
  })

  it("begins again after a while", () => {
    const it = fight()
    strike(it)
    const first = strike(it, { after: 200 })
    strike(it)
    expect(strike(it, { after: 200 })?.weight).toBe(first?.weight)
  })

  it("is large at once if it is strong", () => {
    const it = fight()
    expect(strike(it, { damage: it.run.stats.damage * 3 })?.isLarge).toBe(true)
  })

  it("stays small for small hits, however many there are", () => {
    const it = fight()
    for (let i = 0; i < 9; i += 1)
      expect(strike(it, { isLight: true })?.isLarge).toBe(false)
  })

  it("is large for a lucky blow, but not for a lucky small one", () => {
    const it = fight()
    it.run.stats.luck = 1
    expect(strike(it)?.isLarge).toBe(true)
    expect(strike(it, { isLight: true })?.isLarge).toBe(false)
  })

  it("is nothing for what a find does by itself", () => {
    expect(strike(fight(), { kind: "find" })).toBeNull()
  })

  it("is told only once, also while the game is paused", () => {
    const it = fight()
    expect(strike(it)).not.toBeNull()
    expect(it.blowIn(it.run)).toBeNull()
  })

  it("knows the last blow of a room", () => {
    const it = fight(1)
    expect(strike(it)?.isLast).toBe(false)
    it.foes[0].health = 1
    expect(strike(it)?.isLast).toBe(true)
  })
})

describe("what is heard of a large blow", () => {
  const heard = (damage: number) => {
    const it = fight()
    const game = (run: Run) =>
      ({ screen: { name: "run", run }, legacy: createLegacy(5) }) as never
    const listen = createListener(game(it.run))
    listen(game(it.run))
    strike(it, { damage })
    return listen(game(it.run)).map(({ type }) => type)
  }

  it("comes right before the hit, and never with a plain one", () => {
    const { damage } = newRun().stats
    expect(heard(damage)).not.toContain("heavyBlow")
    const heavy = heard(damage * 3)
    expect(heavy).toContain("heavyBlow")
    expect(heavy.indexOf("heavyBlow")).toBe(heavy.indexOf("foeHit") - 1)
  })
})
