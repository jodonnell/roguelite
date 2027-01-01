import {
  chooseOomph,
  createBlows,
  createLongStop,
  oomph,
  oomphIn,
  oomphStorage,
} from "@/src/session/oomph"
import { hurtFoe } from "@/src/sim/hurt"
import { createLegacy } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { createListener } from "@/src/sound/cues"
import { newRun } from "@/test/sim/play"
import { fakeStorage } from "./fakeStorage"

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

describe("how much weight blows have", () => {
  const from = (text: string) => oomphIn(new URLSearchParams(text))

  it("is none at all unless the address asks for it", () => {
    expect(oomph()).toBe(0)
    for (const text of ["", "oomph=2", "debug", "debug&oomph", "debug&oomph=9"])
      expect(from(text), text).toBe(0)
    for (const level of [1, 2, 3])
      expect(from(`debug&oomph=${level}`)).toBe(level)
  })

  it("is tried out with a save of its own", () => {
    const real = fakeStorage({ legacy: "the real one" })
    const own = oomphStorage(real, 5)
    own.setItem("legacy", "another")
    expect(own.getItem("legacy")).toBe("another")
    expect(real.getItem("legacy")).toBe("the real one")
  })
})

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

describe("the longer stop, which is a switch of its own", () => {
  const stopOf = (damage: number, isLonger: boolean) => {
    const it = fight()
    const stop = createLongStop()
    strike(it, { damage })
    if (isLonger) stop(it.run)
    return it.run.freeze
  }

  it("is only there for large blows", () => {
    const { damage } = newRun().stats
    expect(stopOf(damage, true)).toBe(stopOf(damage, false))
    expect(stopOf(damage * 3, true)).toBeGreaterThan(stopOf(damage * 3, false))
  })
})

describe("what is heard of a large blow", () => {
  afterEach(() => chooseOomph(0))

  const heard = () => {
    const it = fight()
    const game = (run: Run) =>
      ({ screen: { name: "run", run }, legacy: createLegacy(5) }) as never
    const listen = createListener(game(it.run))
    listen(game(it.run))
    strike(it, { damage: it.run.stats.damage * 3 })
    return listen(game(it.run)).map(({ type }) => type)
  }

  it("is the same as ever unless the address asks for more", () => {
    const plain = heard()
    expect(plain).toContain("foeHit")
    expect(plain).not.toContain("heavyBlow")
    chooseOomph(2)
    const heavy = heard()
    expect(heavy.filter((type) => type !== "heavyBlow")).toEqual(plain)
    expect(heavy.indexOf("heavyBlow")).toBe(heavy.indexOf("foeHit") - 1)
  })
})
