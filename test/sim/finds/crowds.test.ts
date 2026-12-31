import { describe, expect, it } from "vitest"
import { freshSpell } from "@/src/sim/conjure"
import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { RIPE_STEPS } from "@/src/sim/finds/prizePumpkin"
import { STITCH_STEPS } from "@/src/sim/finds/darningNeedle"
import { ignite } from "@/src/sim/finds/burn"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

/*
 * Finds that carry a blow on to others: whoever is hit flies, rings, is sewn to the
 * next, or has something grow on it.
 */

const isReady = ({ freeze, hero }: Run) => freeze === 0 && hero.move === "free"
const swing = (run: Run) => {
  playUntil(run, isReady)
  run.hero.facing = 1
  const events = play(run, { attack: true }, 1)
  return [...events, ...playUntil(run, isReady)]
}
const plainRun = (finds: readonly FindName[]) =>
  fieldWith(finds, { ownAttack: null })
const thingsOf = (run: Run, name: FindName) =>
  run.finds.things.filter(({ find }) => find === name)

const NEAR = 100

describe("the one skittle", () => {
  it("throws whoever is hit into the next, who flies on into a third", () => {
    const run = plainRun(["oneSkittle"])
    const [first, second, third] = [NEAR, 330, 560].map((away) =>
      putFoe(run, away),
    )
    const { x } = second
    swing(run)
    playUntil(run, () => lossOf(third) > 0, {}, 90)
    expect(lossOf(second)).toBeGreaterThan(0)
    expect(second.x).toBeGreaterThan(x)
    expect(first.x).toBeLessThan(third.x)
  })

  it("comes to rest, and hurts nobody who is far away", () => {
    const run = plainRun(["oneSkittle"])
    putFoe(run, NEAR)
    const far = putFoe(run, 800)
    swing(run)
    playUntil(run, () => thingsOf(run, "oneSkittle").length === 0, {}, 90)
    expect(lossOf(far)).toBe(0)
  })

  it("has a wall hurt whoever flies into it, but not one who leans on it", () => {
    const lossAt = (away: number) => {
      const run = plainRun(["oneSkittle"])
      const { grid } = run.rooms[run.at]
      const wall = (grid[0].length - 1) * CELL
      run.hero.x = wall - away - NEAR
      const foe = putFoe(run, NEAR)
      swing(run)
      play(run, {}, 60)
      return lossOf(foe)
    }
    expect(lossAt(260)).toBeGreaterThan(lossAt(50))
    expect(lossAt(50)).toBe(lossAt(900))
  })

  it("goes on without whoever has fallen by the blow", () => {
    const run = plainRun(["oneSkittle"])
    putFoe(run, NEAR, { health: 1 })
    const next = putFoe(run, 380)
    swing(run)
    playUntil(run, () => lossOf(next) > 0, {}, 60)
  })

  it("can't throw the heavy ones", () => {
    const run = plainRun(["oneSkittle"])
    putFoe(run, NEAR, { kind: "huffkin" })
    swing(run)
    expect(thingsOf(run, "oneSkittle")).toHaveLength(0)
  })

  it("lights whom a burning one flies into", () => {
    const run = plainRun(["oneSkittle"])
    const first = putFoe(run, NEAR)
    const next = putFoe(run, 330)
    ignite(run, first)
    swing(run)
    const burns = () => run.finds.burning.some(({ foe }) => foe === next.id)
    playUntil(run, burns, {}, 60)
  })
})

describe("a skittle with a jar that explodes", () => {
  it("fells one with the other, and both explode", () => {
    const run = plainRun(["oneSkittle", "pottersApology"])
    putFoe(run, NEAR, { health: 1 })
    putFoe(run, 420, { health: 1 })
    const third = putFoe(run, 560)
    swing(run)
    const jars = play(run, {}, 90).filter(
      (one) => one.type === "find" && one.find === "pottersApology",
    )
    expect(jars).toHaveLength(2)
    expect(lossOf(third)).toBeGreaterThan(0)
  })
})

describe("the tuning fork", () => {
  it("rings from who is hit to the others, the near ones first", () => {
    const run = plainRun(["tuningFork"])
    const struck = putFoe(run, NEAR)
    const near = putFoe(run, 400)
    const far = putFoe(run, -500)
    swing(run)
    playUntil(run, () => lossOf(near) > 0, {}, 60)
    expect(lossOf(far)).toBe(0)
    playUntil(run, () => lossOf(far) > 0, {}, 60)
    const once = [struck, near, far].map((foe) => lossOf(foe))
    playUntil(run, () => thingsOf(run, "tuningFork").length === 0, {}, 90)
    expect([struck, near, far].map((foe) => lossOf(foe))).toEqual(once)
  })

  it("rings as hard as the blow was", () => {
    const rung = (finds: readonly FindName[]) => {
      const run = plainRun(["tuningFork", ...finds])
      putFoe(run, NEAR)
      const other = putFoe(run, 500)
      swing(run)
      playUntil(run, () => lossOf(other) > 0, {}, 60)
      return lossOf(other)
    }
    expect(rung(["eggshellCrown"])).toBeCloseTo(rung([]) * 2)
  })

  it("rings twice as hard for a giant", () => {
    const rung = (isLarge: boolean) => {
      const run = plainRun(["tuningFork", "tableForOne"])
      run.finds.tallies.tableForOne = isLarge ? 500 : 0
      putFoe(run, NEAR)
      const other = putFoe(run, 500)
      swing(run)
      playUntil(run, () => lossOf(other) > 0, {}, 60)
      return lossOf(other)
    }
    expect(rung(true)).toBeCloseTo(rung(false) * 2)
  })

  it("is felt as much with a weapon that hits softly", () => {
    const rung = (damage: number) => {
      const run = fieldWith(["tuningFork"], { ownAttack: null })
      run.stats.damage = damage
      const struck = putFoe(run, NEAR)
      const other = putFoe(run, 500)
      swing(run)
      playUntil(run, () => lossOf(other) > 0, {}, 60)
      return { own: lossOf(struck), other: lossOf(other) }
    }
    const soft = rung(1)
    expect(soft.other).toBeGreaterThan(soft.own)
  })

  it("rings no ring of its own ring", () => {
    const run = plainRun(["tuningFork"])
    putFoe(run, NEAR)
    putFoe(run, 300)
    swing(run)
    play(run, {}, 20)
    expect(thingsOf(run, "tuningFork").length).toBeLessThanOrEqual(1)
  })
})

/** Hits both of these once, the first beside the hero and then the other. */
const sewTogether = (run: Run, first: Foe, second: Foe) => {
  const { x } = second
  swing(run)
  const back = first.x
  first.x = run.hero.x - 500
  second.x = run.hero.x + NEAR
  swing(run)
  Object.assign(first, { x: back, vx: 0 })
  Object.assign(second, { x, vx: 0 })
}

describe("the darning needle", () => {
  const sewn = (finds: readonly FindName[] = []) => {
    const run = plainRun(["darningNeedle", ...finds])
    const first = putFoe(run, NEAR)
    const second = putFoe(run, 600)
    sewTogether(run, first, second)
    return { run, first, second }
  }

  it("has all that are sewn feel what one of them does", () => {
    const { run, second } = sewn()
    const before = lossOf(second)
    const other = putFoe(run, -400)
    swing(run)
    expect(lossOf(second)).toBeGreaterThan(before)
    expect(lossOf(other)).toBe(0)
  })

  it("tugs the others in", () => {
    const { run, second } = sewn()
    const { x } = second
    swing(run)
    play(run, {}, 20)
    expect(second.x).toBeLessThan(x)
  })

  it("lets a blow that fells one be felt as well", () => {
    const { run, first, second } = sewn()
    first.health = 1
    const before = lossOf(second)
    swing(run)
    expect(lossOf(second)).toBeGreaterThan(before)
  })

  it("comes undone after a while", () => {
    const { run } = sewn()
    play(run, {}, STITCH_STEPS + 10)
    expect(thingsOf(run, "darningNeedle")).toHaveLength(0)
  })

  it("carries fire along, which goes out all the same", () => {
    const { run, first, second } = sewn()
    ignite(run, first)
    play(run, {}, 2)
    expect(run.finds.burning.map(({ foe }) => foe)).toContain(second.id)
    playUntil(run, () => run.finds.burning.length === 0, {}, 400)
  })

  it("shares lightning out", () => {
    const { run, second } = sewn()
    giveFind(run, "sockThunder")
    giveFind(run, "eggshellCrown")
    const before = lossOf(second)
    const events = swing(run)
    expect(events.some((one) => one.type === "find")).toBe(true)
    expect(lossOf(second)).toBeGreaterThan(before)
  })
})

describe("the prize pumpkin", () => {
  /** One with a pumpkin on it, which is ripe. */
  const ripe = (finds: readonly FindName[] = []) => {
    const run = plainRun(["prizePumpkin", ...finds])
    const foe = putFoe(run, NEAR)
    swing(run)
    play(run, {}, RIPE_STEPS + 5)
    foe.x = run.hero.x + NEAR
    return { run, foe }
  }

  it("grows on who is hit, once, and bursts at a blow when it is ripe", () => {
    const run = plainRun(["prizePumpkin"])
    const foe = putFoe(run, NEAR)
    swing(run)
    const plain = lossOf(foe)
    foe.x = run.hero.x + NEAR
    swing(run)
    expect(lossOf(foe)).toBe(plain * 2)
    expect(thingsOf(run, "prizePumpkin")).toHaveLength(1)
    play(run, {}, RIPE_STEPS)
    foe.x = run.hero.x + NEAR
    const before = lossOf(foe)
    swing(run)
    play(run, {}, 5)
    expect(lossOf(foe) - before).toBeGreaterThan(plain * 1.5)
  })

  it("throws its seeds on those around", () => {
    const { run } = ripe()
    const near = putFoe(run, NEAR + 190)
    const far = putFoe(run, 700)
    swing(run)
    play(run, {}, 5)
    const grown = thingsOf(run, "prizePumpkin").map(({ foe }) => foe)
    expect(grown).toContain(near.id)
    expect(grown).not.toContain(far.id)
    expect(lossOf(near)).toBeGreaterThan(0)
  })

  it("bursts too if that blow fells its own one", () => {
    const { run, foe } = ripe()
    const near = putFoe(run, NEAR + 190)
    foe.health = 1
    swing(run)
    play(run, {}, 5)
    expect(lossOf(near)).toBeGreaterThan(0)
  })

  it("moves on to the next, as large as it is, if its own one falls", () => {
    const run = plainRun(["prizePumpkin"])
    const foe = putFoe(run, NEAR)
    const next = putFoe(run, 420)
    swing(run)
    play(run, {}, 30)
    const [{ age }] = thingsOf(run, "prizePumpkin")
    run.rooms[run.at].foes = [next]
    play(run, {}, 5)
    expect(foe.health).toBeGreaterThan(0)
    const [moved, ...others] = thingsOf(run, "prizePumpkin")
    expect(others).toHaveLength(0)
    expect(moved.foe).toBe(next.id)
    expect(moved.age).toBeGreaterThan(age)
  })

  it("is burst by what other finds hit as well", () => {
    const { run } = ripe(["leftBehindShadow"])
    play(run, { right: true, dash: true }, 1)
    playUntil(run, () => thingsOf(run, "prizePumpkin").length === 0, {}, 90)
  })

  it("is burst by an echo", () => {
    const { run, foe } = ripe(["jamJarEcho"])
    const before = lossOf(foe)
    run.spell = freshSpell("springCabbage")
    const events = play(run, { conjure: true }, 2)
    events.push(...play(run, {}, 20))
    expect(events.map((one) => one.type === "find" && one.find)).toContain(
      "prizePumpkin",
    )
    expect(lossOf(foe)).toBeGreaterThan(before)
  })

  it("has bees in it, with a jar of them", () => {
    const { run } = ripe(["pickledBees"])
    playUntil(run, () => thingsOf(run, "pickledBees").length === 0)
    swing(run)
    play(run, {}, 5)
    expect(thingsOf(run, "pickledBees").length).toBeGreaterThanOrEqual(3)
  })
})
