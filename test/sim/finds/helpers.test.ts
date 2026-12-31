import { describe, expect, it } from "vitest"
import type { FindName } from "@/src/sim/finds"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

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

describe("the pickled bees", () => {
  it("fly out with a hit, and sting", () => {
    const run = plainRun(["pickledBees"])
    putFoe(run, 500)
    const near = putFoe(run, 100)
    play(run, {}, 100)
    expect(run.finds.things).toHaveLength(0)
    swing(run)
    const once = lossOf(near)
    const all = () =>
      run.rooms[run.at].foes.reduce((sum, foe) => sum + lossOf(foe), 0)
    playUntil(run, () => all() > once, {}, 120)
    playUntil(run, () => thingsOf(run, "pickledBees").length === 0)
  })

  it("are never too many, however fast one hits", () => {
    const run = plainRun(["pickledBees"])
    run.weapon = null
    let most = 0
    for (let i = 0; i < 400; i += 1) {
      if (i % 5 === 0) {
        putFoe(run, 100, { health: 20 })
      }
      play(run, { attack: i % 2 === 0 }, 1)
      most = Math.max(most, thingsOf(run, "pickledBees").length)
    }
    expect(most).toBeLessThan(12)
  })
})

describe("a ghost in the removal trade", () => {
  it("goes along with the hero, and throws chairs by himself", () => {
    const run = plainRun(["movingGhost"])
    play(run, { right: true }, 60)
    expect(thingsOf(run, "movingGhost")).toHaveLength(1)
    const foe = putFoe(run, 500)
    playUntil(run, () => lossOf(foe) > 0, {}, 250)
    const once = lossOf(foe)
    playUntil(run, () => lossOf(foe) > once, {}, 250)
  })

  it("throws nothing at nobody", () => {
    const run = plainRun(["movingGhost"])
    play(run, {}, 300)
    expect(thingsOf(run, "movingGhost")).toHaveLength(1)
  })
})

describe("the late guests' book", () => {
  const withGuest = (kill = 1) => {
    const run = plainRun(["guestBook"])
    putFoe(run, 800)
    for (let i = 0; i < kill; i += 1) {
      playUntil(run, isReady)
      putFoe(run, 100, { health: 1 })
      swing(run)
    }
    return run
  }

  it("has whoever falls get up as a ghost, and fight for the hero", () => {
    const run = withGuest()
    const [guest] = thingsOf(run, "guestBook")
    expect(guest.kind).toBe("sloshpot")
    const foe = putFoe(run, 420)
    playUntil(run, () => lossOf(foe) > 0, {}, 200)
    expect(run.hero.move).toBe("free")
  })

  it("holds only so many of them", () => {
    const most = thingsOf(withGuest(3), "guestBook").length
    expect(most).toBeGreaterThan(1)
    expect(thingsOf(withGuest(6), "guestBook")).toHaveLength(most)
  })

  it("has them come along into the next room, to the hero", () => {
    const run = withGuest()
    run.finds.at = -1
    run.hero.x -= 400
    play(run, {}, 2)
    const [guest] = thingsOf(run, "guestBook")
    expect(Math.abs(guest.x - run.hero.x)).toBeLessThan(150)
  })

  it("lets them go after a while, but not while there is nobody to fight", () => {
    const run = withGuest()
    run.rooms[run.at].foes = []
    play(run, {}, 2000)
    expect(thingsOf(run, "guestBook")).toHaveLength(1)
    putFoe(run, 700)
    playUntil(run, () => thingsOf(run, "guestBook").length === 0, {}, 2000)
  })

  it("has no use for a copy", () => {
    const run = plainRun(["guestBook"])
    putFoe(run, 100, { health: 1 }).isCopy = true
    swing(run)
    expect(run.finds.things).toHaveLength(0)
  })
})

describe("two helpers", () => {
  it("each hit harder than one", () => {
    const struck = (finds: readonly FindName[]) => {
      const run = plainRun(finds)
      const foe = putFoe(run, -80)
      play(run, { right: true, dash: true }, 1)
      const events = playUntil(run, () => lossOf(foe) > 0, { right: true }, 90)
      const hit = events.findLast((one) => one.type === "foeHit")
      return hit?.type === "foeHit" ? hit.damage : 0
    }
    expect(struck(["leftBehindShadow", "pickledBees"])).toBeGreaterThan(
      struck(["leftBehindShadow"]),
    )
  })
})
