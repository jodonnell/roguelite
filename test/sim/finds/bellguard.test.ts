import { describe, expect, it } from "vitest"
import { isInHeap } from "@/src/draw/heap"
import { CELL } from "@/src/sim/grid"
import type { FoeName } from "@/src/sim/foes"
import { setMood } from "@/src/sim/foes/foe"
import { type FindName, findNames, findOf } from "@/src/sim/finds"
import { SISTER_REACH } from "@/src/sim/finds/olderSister"
import { canTurnUp } from "@/src/sim/finds/spellbook"
import { type HeroName, heroes } from "@/src/sim/heroes"
import {
  type BellguardKnack,
  MOST_TOLLS,
  RING_WITHIN,
} from "@/src/sim/heroes/knacks/bellguard"
import { createKnack } from "@/src/sim/knack"
import { launch, type ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

/*
 * The finds that only the bellguard is offered. Each changes what his bell does.
 */

const OWN = ["hotButter", "olderSister", "unhurriedClapper"] as const

/** He has his bell in this field, and can be hurt. */
const bellWith = (...finds: FindName[]): Run => {
  const run = fieldWith(finds, heroes.bellguard.stats)
  run.hero.knack = createKnack("bellguard", run.stats)
  run.hero.safeSteps = 0
  return run
}
const bellOf = (run: Run) => run.hero.knack as BellguardKnack
const whatOf = (events: Run["events"]) =>
  events.flatMap((event) => (event.type === "knack" ? [event.what] : []))
const shoot = (run: Run, look: ShotLook = "blot") => {
  const { x, y } = run.hero
  const at = { x: x + 10, y: y - 40, vx: -10, vy: 0 }
  launch(run, { look, size: 30, damage: 9, gravity: 0, ...at })
}
const isWorn = (run: Run) => bellOf(run).bell === "worn"

describe("the finds of the bellguard", () => {
  it.each(OWN)("%s is offered to him alone", (name) => {
    const run = bellWith()
    const offeredTo = (hero: HeroName) => {
      run.heir = { ...run.heir, hero }
      return canTurnUp(run, name)
    }
    const all = Object.keys(heroes) as HeroName[]
    expect(all.filter(offeredTo)).toEqual(["bellguard"])
  })

  it("take nothing from what all are offered", () => {
    const run = bellWith()
    run.heir = { ...run.heir, hero: "miller" }
    const all = findNames.filter((name) => !findOf(name).hero)
    const dealt = findNames.filter((name) => canTurnUp(run, name))
    expect(dealt).toEqual(expect.arrayContaining(all))
  })
})

describe("hot butter", () => {
  /** He ducks beside this foe, and holds the bell down. */
  const slide = (kind: FoeName = "sloshpot", away = 260, finds = OWN[0]) => {
    const run = bellWith(finds)
    const foe = putFoe(run, away, { kind })
    const events = play(run, { spell: true }, 40)
    return { run, foe, events }
  }

  it("has the bell race off by itself as soon as he is in it", () => {
    const raced = (...finds: FindName[]) => {
      const run = bellWith(...finds)
      const { x } = run.hero
      play(run, { spell: true }, 14)
      return run.hero.x - x
    }
    expect(raced()).toBe(0)
    expect(raced("hotButter")).toBeGreaterThan(150)
  })

  it("goes right through whoever is in the way, and sets them alight", () => {
    const { run, foe, events } = slide()
    expect(whatOf(events)).toContain("skittled")
    expect(lossOf(foe)).toBeGreaterThan(0)
    expect(run.hero.x).toBeGreaterThan(foe.x - 400)
    expect(run.finds.burning.map(({ foe: id }) => id)).toContain(foe.id)
    expect(run.hero.health).toBe(run.stats.health)
    expect(bellOf(run).bell).toBe("down")
  })

  it("can be steered, and comes back from a wall", () => {
    const run = bellWith("hotButter")
    play(run, { spell: true }, 8)
    play(run, { spell: true, left: true }, 30)
    expect(run.hero.vx).toBeLessThan(0)

    const other = bellWith("hotButter")
    other.hero.x += 700
    const events = play(other, { spell: true }, 40)
    expect(whatOf(events)).toContain("bounced")
    expect(other.hero.vx).toBeLessThan(0)
  })

  it("doesn't race out of a door in the middle of a fight", () => {
    const run = bellWith("hotButter")
    const { grid } = run.rooms[run.at]
    for (const row of [6, 7, 8]) grid[row][31] = "empty"
    run.hero.x += 700
    const events = play(run, { spell: true }, 40)
    expect(whatOf(events)).toContain("bounced")
    expect(run.hero.vx).toBeLessThan(0)
  })

  it("bounces off the heavy ones, which it hits once on each way", () => {
    const { run, foe, events } = slide("glimmer", 330)
    expect(whatOf(events).filter((what) => what === "skittled")).toHaveLength(1)
    expect(lossOf(foe)).toBeGreaterThan(0)
    expect(run.hero.vx).toBeLessThan(0)
  })

  it("still rings if something strikes the bell at first", () => {
    const run = bellWith("hotButter")
    play(run, { spell: true }, 2)
    shoot(run)
    expect(whatOf(play(run, { spell: true }, 2))).toContain("ring")
  })

  it("doesn't get him past a strike once the bell rings no more", () => {
    const run = bellWith("hotButter")
    const foe = putFoe(run, 500, { isStill: false })
    play(run, { spell: true }, RING_WITHIN + 1)
    setMood(foe, "strike")
    foe.moodSteps = -10_000
    foe.x = run.hero.x + 40
    expect(whatOf(play(run, { spell: true }, 2))).toContain("knocked")
  })
})

describe("the older sister", () => {
  const sisters = (run: Run) =>
    run.finds.things.filter(({ find }) => find === "olderSister")
  const withSister = () => {
    const run = bellWith("olderSister")
    play(run, { spell: true }, 1)
    playUntil(run, isWorn)
    return run
  }
  const swing = (run: Run) => {
    playUntil(run, ({ hero, freeze }) => hero.move === "free" && freeze === 0)
    play(run, { attack: true }, 12)
  }

  it("stands before him where he ducked, and there is only one of her", () => {
    const run = withSister()
    const [{ x }] = sisters(run)
    expect(x).toBeGreaterThan(run.hero.x)
    play(run, { right: true }, 60)
    expect(sisters(run).map((one) => one.x)).toEqual([x])
    play(run, { spell: true }, 1)
    play(run, {}, 1)
    expect(sisters(run)).toHaveLength(1)
    expect(sisters(run)[0].x).toBeGreaterThan(x)
  })

  it("covers nobody, as she stands behind them all", () => {
    const run = bellWith("olderSister")
    play(run, { spell: true }, 12)
    expect(run.finds.things).toHaveLength(1)
    expect(isInHeap(run)).toBe(false)
  })

  it("is never put into a wall", () => {
    const run = bellWith("olderSister")
    run.hero.x = 31 * CELL - run.hero.width / 2
    play(run, { spell: true }, 2)
    const [{ x }] = sisters(run)
    expect(x).toBeLessThanOrEqual(run.hero.x)
  })

  it("rings when she is hit, and that hurts all around her", () => {
    const run = withSister()
    const behind = putFoe(run, -150)
    const far = putFoe(run, -SISTER_REACH - 200)
    swing(run)
    expect(lossOf(behind)).toBeGreaterThan(0)
    expect(lossOf(far)).toBe(0)
  })

  it("rings with him, wherever she is", () => {
    const run = withSister()
    const foe = putFoe(run, 0)
    run.hero.x += 700
    playUntil(run, ({ hero }) => hero.move === "free")
    playUntil(run, () => bellOf(run).rest === 0)
    foe.stunSteps = 100_000
    // She would come along if he ducked for it.
    bellOf(run).bell = "down"
    bellOf(run).bellSteps = 0
    run.hero.move = "knack"
    shoot(run)
    play(run, { spell: true }, 2)
    play(run, {}, 12)
    expect(lossOf(foe)).toBeGreaterThan(0)
  })

  it("catches what flies at her", () => {
    const run = withSister()
    const foe = putFoe(run, -150)
    run.hero.x += 500
    const [{ x, y }] = sisters(run)
    const at = { x: x + 40, y, vx: -10, vy: 0 }
    launch(run, { look: "blot", size: 30, damage: 9, gravity: 0, ...at })
    play(run, {}, 3)
    expect(run.shots).toHaveLength(0)
    expect(lossOf(foe)).toBeGreaterThan(0)
  })

  it("throws him up again if he plunges on her", () => {
    const run = withSister()
    const { hero } = run
    Object.assign(hero, { y: hero.y - 300, isGrounded: false })
    play(run, {}, 1)
    play(run, { down: true, attack: true }, 1)
    const isThrown = () => hero.vy < 0 && !hero.isGrounded
    playUntil(run, () => hero.move === "plunge" && hero.vy > 0, { down: true })
    playUntil(run, isThrown, { down: true }, 40)
  })

  it("stays behind when he goes into another room", () => {
    expect(findOf("olderSister").comesAlong).toBeUndefined()
  })
})

describe("the unhurried clapper", () => {
  const isDown = (run: Run) => bellOf(run).bell === "down"
  /** He holds the bell down, and it is hit so often. */
  const hitted = (times: number, waits = RING_WITHIN) => {
    const run = bellWith("unhurriedClapper")
    const foe = putFoe(run, 150)
    const events = play(run, { spell: true }, waits)
    for (let i = 0; i < times; i += 1) {
      shoot(run)
      events.push(...play(run, { spell: true }, 24))
    }
    return { run, foe, events }
  }

  it("keeps each hit on the bell, early or late, and lets him stay in it", () => {
    for (const waits of [1, RING_WITHIN * 2]) {
      const { run, foe, events } = hitted(1, waits)
      expect(whatOf(events)).toContain("kept 1")
      expect(whatOf(events)).not.toContain("ring")
      expect(whatOf(events)).not.toContain("knocked")
      expect(isDown(run)).toBe(true)
      expect(run.hero.health).toBe(run.stats.health)
      expect(lossOf(foe)).toBe(0)
    }
  })

  it("lets all of them out at once when he comes up, harder the more there are", () => {
    const loosed = (times: number) => {
      const { run, foe } = hitted(times)
      expect(isDown(run)).toBe(true)
      playUntil(run, isWorn, {}, 20)
      return lossOf(foe)
    }
    expect(loosed(0)).toBe(0)
    expect(loosed(1)).toBeGreaterThan(0)
    expect(loosed(2)).toBeGreaterThan(loosed(1))
  })

  it("can hold no more than three, and then goes off by itself", () => {
    const { run, foe, events } = hitted(MOST_TOLLS)
    expect(whatOf(events)).toContain(`tolled ${MOST_TOLLS}`)
    expect(isDown(run)).toBe(false)
    expect(lossOf(foe)).toBeGreaterThan(0)
  })

  it("lets him wait longer, but not for ever", () => {
    const stays = (...finds: FindName[]) => {
      const run = bellWith(...finds)
      play(run, { spell: true }, 1)
      const { step } = run
      playUntil(run, isWorn, { spell: true }, 600)
      return run.step - step
    }
    expect(stays("unhurriedClapper")).toBeGreaterThan(2 * stays())
  })

  it("keeps his light if nothing has hit the bell", () => {
    const run = bellWith("unhurriedClapper")
    putFoe(run, 700)
    Object.assign(bellOf(run), { tolls: 2, tollSteps: 1000 })
    play(run, { spell: true }, 20)
    playUntil(run, isWorn)
    expect(bellOf(run).tolls).toBe(2)
  })
})

describe("all three together", () => {
  it("race about, are hit, and make her ring", () => {
    const run = bellWith(...OWN)
    const foe = putFoe(run, 100)
    play(run, { spell: true }, 12)
    expect(run.finds.things).toHaveLength(1)
    shoot(run)
    play(run, { spell: true }, 6)
    const { health } = foe
    play(run, {}, 8)
    expect(foe.health).toBeLessThan(health)
  })
})
