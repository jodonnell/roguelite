import { describe, expect, it } from "vitest"
import type { FindName } from "@/src/sim/finds"
import { BOTTLE_LEAST } from "@/src/sim/finds/leakyBottle"
import { priceOfHit } from "@/src/sim/finds/shopkeepersThumb"
import { PARCEL_REACH, PARCEL_WARNS } from "@/src/sim/finds/tickingParcel"
import { savingsSize } from "@/src/sim/finds/unclesSavings"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

const RICH = 400
/** Longer than anything here takes. */
const LONG = 2000

const isReady = ({ freeze, hero }: Run) => freeze === 0 && hero.move === "free"
const swing = (run: Run) => {
  playUntil(run, isReady)
  run.hero.facing = 1
  const events = play(run, { attack: true }, 1)
  return [...events, ...playUntil(run, isReady)]
}
const runWith = (finds: readonly FindName[], gold = 0) => {
  const run = fieldWith(finds, { ownAttack: null })
  run.gold = gold
  play(run, {}, 2)
  return run
}
/** What one blow at somebody right before the hero takes. */
const blowOf = (run: Run) => {
  const foe = putFoe(run, 100)
  swing(run)
  run.rooms[run.at].foes = []
  return lossOf(foe)
}
/** Is touched once, by a foe that then is gone. */
const touch = (run: Run) => {
  const room = run.rooms[run.at]
  const foe = putFoe(run, 0)
  run.hero.safeSteps = 0
  play(run, {}, 1)
  run.hero.safeSteps = Infinity
  room.foes = room.foes.filter((other) => other !== foe)
}

describe("the shopkeeper's thumb", () => {
  const NAME = "shopkeepersThumb"

  it("makes a hit that is paid for a crit", () => {
    const run = runWith([NAME], RICH)
    const price = priceOfHit(run)
    expect(blowOf(run)).toBeCloseTo(2 * blowOf(runWith([])))
    expect(price).toBeGreaterThan(0)
    expect(run.gold).toBe(RICH - price)
  })

  it("does nothing for whoever can't pay, and leaves the rest", () => {
    const run = runWith([NAME], 1)
    expect(blowOf(run)).toBeCloseTo(blowOf(runWith([])))
    expect(run.gold).toBe(1)
  })

  it("takes more from whoever has more", () => {
    expect(priceOfHit(runWith([NAME], 2000))).toBeGreaterThan(
      priceOfHit(runWith([NAME], 100)),
    )
  })

  it("wants nothing for a swing that hits nobody", () => {
    const run = runWith([NAME], RICH)
    swing(run)
    expect(run.gold).toBe(RICH)
  })

  it("wants one price for a swing, however many it hits", () => {
    const run = runWith([NAME], RICH)
    const price = priceOfHit(run)
    const [one, other] = [putFoe(run, 90), putFoe(run, 100)]
    swing(run)
    expect(lossOf(one)).toBeCloseTo(lossOf(other))
    expect(run.gold).toBe(RICH - price)
  })

  it("wants nothing for a crit that is free already", () => {
    const run = runWith([NAME, "eggshellCrown"], RICH)
    blowOf(run)
    expect(run.gold).toBe(RICH)
  })
})

describe("an uncle's savings", () => {
  const NAME = "unclesSavings"
  /** What the purse alone takes from somebody whom the hero can't reach. */
  const slam = (gold: number) => {
    const run = runWith([NAME], gold)
    const foe = putFoe(run, 225)
    swing(run)
    play(run, {}, 60)
    return lossOf(foe)
  }

  it("come down on who is before the hero, harder if there is more", () => {
    expect(slam(50)).toBeGreaterThan(0)
    expect(slam(RICH)).toBeGreaterThan(1.5 * slam(50))
  })

  it("weigh nothing as long as there are none", () => {
    expect(slam(0)).toBe(0)
  })

  it("are seen to grow", () => {
    expect(savingsSize(runWith([NAME], RICH))).toBeGreaterThan(
      savingsSize(runWith([NAME], 50)),
    )
  })

  it("are dragged along, and never left behind", () => {
    const run = runWith([NAME], RICH)
    play(run, { right: true }, 60)
    const [purse] = run.finds.things
    expect(purse.x).toBeLessThan(run.hero.x)
    expect(run.hero.x - purse.x).toBeLessThan(4 * CELL)
  })

  it("lose a third with a wound, which lies about to be fetched", () => {
    const run = runWith([NAME], RICH)
    touch(run)
    const lying = run.rooms[run.at].loot.reduce((sum, { value }) => {
      return sum + value
    }, 0)
    expect(run.gold).toBeLessThan(RICH * 0.7)
    expect(run.gold + lying).toBe(RICH)
    // It doesn't all come back by itself.
    play(run, {}, 200)
    expect(run.gold).toBeLessThan(RICH)
  })
})

describe("the leaky hot-water bottle", () => {
  const NAME = "leakyBottle"
  const hurtRun = (part: number) => {
    const run = runWith([NAME])
    run.hero.health = run.stats.health * part
    return run
  }

  it("mends the hero with a hit", () => {
    const run = hurtRun(0.5)
    const { health } = run.hero
    putFoe(run, 100)
    swing(run)
    expect(run.hero.health).toBeGreaterThan(health)
  })

  it("leaks while there is a fight without a hit, but never to the end", () => {
    const run = hurtRun(0.5)
    putFoe(run, 400)
    play(run, {}, 300)
    expect(run.hero.health).toBeLessThan(run.stats.health * 0.5)
    play(run, {}, LONG)
    expect(run.hero.health).toBeCloseTo(run.stats.health * BOTTLE_LEAST)
  })

  it("is torn open by a wound, and gives nothing right after it", () => {
    const run = hurtRun(0.5)
    touch(run)
    const { health } = run.hero
    putFoe(run, 100)
    swing(run)
    expect(run.hero.health).toBeLessThanOrEqual(health)
  })

  it("takes nothing from whoever has less than that", () => {
    const run = hurtRun(BOTTLE_LEAST / 2)
    const { health } = run.hero
    putFoe(run, 400)
    play(run, {}, 600)
    expect(run.hero.health).toBe(health)
  })

  it("holds tight where there is no fight", () => {
    const run = hurtRun(0.5)
    const { health } = run.hero
    play(run, {}, 600)
    expect(run.hero.health).toBe(health)
  })

  it("gains more than it loses for whoever keeps hitting", () => {
    const run = hurtRun(0.5)
    const { health } = run.hero
    const foe = putFoe(run, 100)
    const { x } = foe
    for (let i = 0; i < 6; i += 1) {
      Object.assign(foe, { x, vx: 0 })
      swing(run)
    }
    expect(run.hero.health).toBeGreaterThan(health * 1.05)
  })
})

describe("the parcel nobody sent", () => {
  const NAME = "tickingParcel"
  const isBursting = ({ events }: Run) =>
    events.some(
      (event) =>
        event.type === "find" && event.find === NAME && event.reach > 100,
    )
  /** Waits until so many steps before it bursts. */
  const waitUntil = (run: Run, before: number) =>
    playUntil(
      run,
      () => (run.finds.saved[NAME] ?? Infinity) <= before,
      {},
      LONG,
    )

  it("bursts, and hits all who stand near", () => {
    const run = runWith([NAME])
    const near = [putFoe(run, 150), putFoe(run, -PARCEL_REACH + 40)]
    const far = putFoe(run, PARCEL_REACH + 200)
    run.hero.safeSteps = 0
    playUntil(run, isBursting, {}, LONG)
    play(run, {}, 30)
    for (const foe of near) expect(lossOf(foe)).toBeGreaterThan(0)
    expect(lossOf(far)).toBe(0)
  })

  it("hits the hero too, but not one who is in the air", () => {
    const lossBy = (jumps: boolean) => {
      const run = runWith([NAME])
      putFoe(run, 400)
      waitUntil(run, 12)
      run.hero.safeSteps = 0
      const { health } = run.hero
      play(run, { jump: jumps }, 30)
      return health - run.hero.health
    }
    expect(lossBy(false)).toBeGreaterThan(0)
    expect(lossBy(true)).toBe(0)
  })

  it("ticks before it does, for long enough to jump", () => {
    const run = runWith([NAME])
    putFoe(run, 400)
    const events = playUntil(run, isBursting, {}, LONG)
    const ticks = events.filter(
      (event) => event.type === "find" && event.reach < 100,
    )
    expect(ticks).toHaveLength(3)
    expect(PARCEL_WARNS).toBeGreaterThanOrEqual(60)
  })

  it("never takes the last of the hero's health", () => {
    const run = runWith([NAME])
    putFoe(run, 400)
    waitUntil(run, 3)
    run.hero.health = 1
    run.hero.safeSteps = 0
    play(run, {}, 30)
    expect(run.ending).toBeNull()
    expect(run.hero.health).toBeGreaterThan(0)
  })

  it("stands still where there is no fight", () => {
    const run = runWith([NAME])
    const { health } = run.hero
    run.hero.safeSteps = 0
    play(run, {}, LONG)
    expect(run.hero.health).toBe(health)
  })
})
