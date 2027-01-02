import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { heroes } from "@/src/sim/heroes"
import {
  type BellguardKnack,
  MOST_TOLLS,
  RING_WITHIN,
} from "@/src/sim/heroes/knacks/bellguard"
import { hurtHero } from "@/src/sim/hurt"
import { launch, type ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil, runIn } from "../play"
import { shieldTheButtress } from "@/test/sim/standIn"

shieldTheButtress()

const HALL = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#........@.c.................#
##############################
`
const EMPTY = HALL.replace("c", ".")

const bellOf = (run: Run) => run.hero.knack as BellguardKnack
const foeOf = (run: Run): Foe => run.rooms[run.at].foes[0]
const whatOf = (events: Run["events"]) =>
  events.flatMap((event) => (event.type === "knack" ? [event.what] : []))
const isFree = ({ hero }: Run) => hero.move === "free"

/** In a hall where the foes do nothing by themselves. */
const inHall = (picture = HALL, light = 0) => {
  const run = runIn(picture, { stats: heroes.bellguard.stats })
  for (const foe of run.rooms[run.at].foes) {
    foe.mood = "rest"
    foe.moodSteps = -10_000
    foe.health = 1000
  }
  Object.assign(bellOf(run), { tolls: light, tollSteps: 1000 })
  return run
}
const lightOf = (run: Run) => bellOf(run).tolls
const shoot = (run: Run, look: ShotLook = "blot", from = 1) => {
  const { x, y } = run.hero
  const at = { x: x + from * 5 * CELL, y: y - 40, vx: -from * 10, vy: 0 }
  launch(run, { look, size: 30, damage: 9, gravity: 0, ...at })
  return run.shots.at(-1)!
}
/** One blow, right after the one before, at a foe that is put before him. */
const blow = (run: Run) => {
  const foe = foeOf(run)
  Object.assign(foe, { x: run.hero.x + 90, y: run.hero.y, vx: 0 })
  Object.assign(foe, { mood: "rest", moodSteps: -10_000 })
  const { health } = foe
  const { step } = run
  const { chain } = run.hero
  play(run, { attack: true }, 1)
  playUntil(run, () => foe.health < health, {}, 40)
  const { vx } = foe
  playUntil(run, isFree)
  return { taken: health - foe.health, vx, steps: run.step - step, chain }
}

describe("the three blows of the bellguard", () => {
  it("are each different, and the third is slow, hard and throws foes far", () => {
    const run = inHall()
    const [first, second, third] = [blow(run), blow(run), blow(run)]
    expect(first.taken).toBe(run.stats.damage)
    expect(third.taken).toBeGreaterThan(second.taken)
    expect(third.vx).toBeGreaterThan(2 * first.vx)
    expect(third.steps).toBeGreaterThan(first.steps)
  })

  it("are worth the time that they take: the third is hardly a slower way to win", () => {
    const run = inHall()
    const [first, , third] = [blow(run), blow(run), blow(run)]
    const perStep = ({ taken, steps }: typeof first) => taken / steps
    // It pushes as well.
    expect(perStep(third)).toBeGreaterThan(0.9 * perStep(first))
  })

  it("get higher up with the second, which comes from below", () => {
    const above = (chain: number) => {
      const run = inHall()
      run.hero.chain = chain
      run.hero.chainLeft = 20
      const foe = foeOf(run)
      const { height, over } = { ...run.stats, ...run.hero }
      const y = run.hero.y - height - over - 20
      play(run, { attack: true }, 1)
      for (let i = 0; i < 20; i += 1) {
        Object.assign(foe, { x: run.hero.x + 90, y, vy: 0 })
        play(run, {}, 1)
      }
      return foe.health < 1000
    }
    expect([above(0), above(1)]).toEqual([false, true])
  })

  it("begin anew after the third, and after a while", () => {
    const run = inHall()
    const { taken } = blow(run)
    blow(run)
    blow(run)
    expect(blow(run).taken).toBe(taken)
    play(run, {}, 60)
    expect(blow(run).taken).toBe(taken)
  })

  it("has only the third spend the light, all of it", () => {
    const plain = inHall()
    const run = inHall(HALL, 3)
    for (const _ of [1, 2]) {
      expect(blow(run).taken).toBe(blow(plain).taken)
      expect(lightOf(run)).toBe(3)
    }
    expect(blow(run).taken).toBeGreaterThan(blow(plain).taken)
    expect(lightOf(run)).toBe(0)
  })

  it("isn't stopped in the third by a hit", () => {
    const hitIn = (chain: number) => {
      const run = inHall(EMPTY)
      Object.assign(run.hero, { chain, chainLeft: 10 })
      play(run, { attack: true }, 1)
      hurtHero(run, 5, run.hero.x + 10)
      return run.hero.move
    }
    expect(hitIn(0)).toBe("hurt")
    expect(hitIn(2)).toBe("swing")
  })

  it("answers with the third at once after a ring", () => {
    const run = inHall()
    const { x, y } = run.hero
    launch(run, {
      look: "blot",
      size: 30,
      damage: 9,
      gravity: 0,
      x: x - 10,
      y: y - 40,
      vx: 10,
      vy: 0,
    })
    expect(whatOf(play(run, { spell: true }, 1))).toContain("ring")
    playUntil(run, () => run.freeze === 0 && run.shots.length === 0)
    const plain = inHall()
    const [, , third] = [blow(plain), blow(plain), blow(plain)]
    expect(blow(run).taken).toBe(third.taken)
  })
})

/** Charges until he does something else. */
const charge = (run: Run) => {
  const events = play(run, { dash: true }, 1)
  events.push(...playUntil(run, isFree))
  return events
}

describe("the charge", () => {
  it("pushes along whoever is in the way, and isn't hurt by them", () => {
    const run = inHall()
    const foe = foeOf(run)
    const { x } = foe
    const { health } = run.hero
    charge(run)
    expect(foe.x).toBeGreaterThan(x + 3 * CELL)
    expect(foe.x).toBeGreaterThan(run.hero.x)
    expect(foe.health).toBeLessThan(1000)
    expect(run.hero.health).toBe(health)
  })

  it("pushes several at once", () => {
    const run = inHall(HALL.replace("@.c..", "@.cc."))
    charge(run)
    for (const foe of run.rooms[run.at].foes) {
      expect(foe.x).toBeGreaterThan(run.hero.x)
    }
  })

  it("crushes them on a wall, which hurts more and dazes them", () => {
    const open = inHall()
    charge(open)
    const run = inHall(HALL.replace("@.c...", "@.c..#"))
    const events = charge(run)
    expect(whatOf(events)).toContain("crushed")
    expect(foeOf(run).health).toBeLessThan(foeOf(open).health)
    expect(foeOf(run).stunSteps).toBeGreaterThan(30)
  })

  it("stops small shots from before him, and each is light", () => {
    const run = inHall(EMPTY)
    const { health } = run.hero
    shoot(run)
    charge(run)
    expect(run.hero.health).toBe(health)
    expect(run.shots).toHaveLength(0)
    expect(lightOf(run)).toBe(1)
  })

  it("stops neither what comes from behind nor what no blade can cut", () => {
    const lost = (look: ShotLook, from: number) => {
      const run = inHall(EMPTY)
      const { health } = run.hero
      const shot = shoot(run, look, from)
      if (from < 0) Object.assign(shot, { x: run.hero.x - 60, vx: 40 })
      charge(run)
      return health - run.hero.health
    }
    expect(lost("bell", 1)).toBeGreaterThan(0)
    expect(lost("blot", -1)).toBeGreaterThan(0)
  })

  it("does not get him through a strike", () => {
    const run = inHall()
    const foe = foeOf(run)
    setMood(foe, "strike")
    foe.moodSteps = -10_000
    foe.x = run.hero.x + 100
    const { health } = run.hero
    charge(run)
    expect(run.hero.health).toBeLessThan(health)
  })

  it("is stopped by a guard, and breaks it with light", () => {
    const at = (light: number) => {
      const run = inHall(HALL.replace("c", "g"), light)
      const foe = foeOf(run)
      Object.assign(foe, { facing: -1, mood: "idle" })
      const { health } = run.hero
      const events = charge(run)
      expect(run.hero.health).toBe(health)
      return { run, foe, events }
    }
    const stopped = at(0)
    expect(stopped.foe.health).toBe(1000)
    expect(stopped.run.hero.x).toBeLessThan(stopped.foe.x)
    const broken = at(2)
    expect(whatOf(broken.events)).toContain("broke")
    expect(broken.foe.health).toBeLessThan(1000)
    expect(broken.foe.stunSteps).toBeGreaterThan(30)
    expect(lightOf(broken.run)).toBe(1)
  })

  it("keeps the light if there is nothing to break", () => {
    const run = inHall(HALL, 2)
    charge(run)
    expect(lightOf(run)).toBe(2)
  })

  it("keeps it at who is only heavy, and breaks the strike of such a one", () => {
    const at = (mood: Foe["mood"]) => {
      const run = atBoss("bellChamber", { stats: heroes.bellguard.stats })
      const foe = foeOf(run)
      playUntil(run, () => foe.mood === "windup")
      Object.assign(foe, { mood, moodSteps: -10_000, attack: "scuttle" })
      Object.assign(foe, { stunSteps: 0, vx: 0 })
      Object.assign(bellOf(run), { tolls: 2, tollSteps: 1000 })
      const { hero } = run
      Object.assign(hero, { x: foe.x - foe.width, y: foe.y, facing: 1 })
      play(run, { dash: true }, 1)
      play(run, {}, 20)
      return { light: lightOf(run), mood: foe.mood }
    }
    expect(at("rest").light).toBe(2)
    expect(at("strike")).toMatchObject({ light: 1, mood: "rest" })
  })

  it("goes on into the second blow", () => {
    const run = inHall(EMPTY)
    play(run, { dash: true }, 1)
    play(run, {}, 5)
    play(run, { attack: true }, 1)
    expect(run.hero).toMatchObject({ move: "swing", chain: 2 })
  })

  it("falls off a ledge like the heavy thing that it is", () => {
    const run = inHall(EMPTY)
    run.hero.y -= 3 * CELL
    run.hero.isGrounded = false
    const { y } = run.hero
    play(run, { dash: true }, 10)
    expect(run.hero.y).toBeGreaterThan(y)
  })
})

describe("the light", () => {
  it("comes from whatever he catches, also from who runs into him", () => {
    const run = inHall()
    const foe = foeOf(run)
    foe.x = run.hero.x + (foe.width + run.hero.width) / 2 + 10
    play(run, { right: true }, 2)
    play(run, { right: true, spell: true }, RING_WITHIN)
    expect(lightOf(run)).toBe(1)
  })

  it("goes out a little when he is hurt", () => {
    const run = inHall(EMPTY, 3)
    hurtHero(run, 5, 0)
    expect(lightOf(run)).toBe(2)
  })
})

describe("the toll", () => {
  const toll = (light: number, away = 2 * CELL) => {
    const run = inHall(HALL, light)
    const foe = foeOf(run)
    foe.x = run.hero.x + away
    play(run, { spell: true }, 2)
    const events = play(run, { attack: true, spell: true }, 2)
    return { run, foe, events, taken: 1000 - foe.health }
  }

  it("is struck in the bell, and spends all the light on all who are near", () => {
    const { run, foe, taken, events } = toll(1)
    expect(whatOf(events)).toContain("tolled 1")
    expect(taken).toBeGreaterThan(0)
    expect(foe.stunSteps).toBeGreaterThan(0)
    expect(lightOf(run)).toBe(0)
    expect(isFree(run)).toBe(true)
  })

  it("is harder and goes farther the more light there is", () => {
    expect(toll(MOST_TOLLS).taken).toBeGreaterThan(toll(1).taken)
    expect(toll(1, 6 * CELL).taken).toBe(0)
    expect(toll(MOST_TOLLS, 6 * CELL).taken).toBeGreaterThan(0)
  })

  it("takes more than a whole row of his blows, if he has saved all he can", () => {
    const run = inHall()
    const row = blow(run).taken + blow(run).taken + blow(run).taken
    expect(toll(MOST_TOLLS).taken).toBeGreaterThan(row)
    expect(toll(1).taken).toBeLessThan(row / MOST_TOLLS)
  })

  it("reaches behind him, and goes through guards", () => {
    const run = inHall(HALL.replace("c", "g"), 2)
    const foe = foeOf(run)
    Object.assign(foe, { facing: 1, mood: "idle", x: run.hero.x - 2 * CELL })
    play(run, { spell: true }, 2)
    play(run, { spell: true, attack: true }, 2)
    expect(foe.health).toBeLessThan(1000)
  })

  it("is not struck without light: he comes out with a blow instead", () => {
    const run = inHall(EMPTY)
    play(run, { spell: true }, 3)
    play(run, { spell: true, attack: true }, 1)
    playUntil(run, ({ hero }) => hero.move === "swing", { spell: true }, 30)
  })

  it("makes no blow follow sooner on the last: the bell has to come up first", () => {
    const stepsTo = (keys: Parameters<typeof play>[1]) => {
      const run = inHall()
      play(run, { attack: true }, 1)
      playUntil(run, () => foeOf(run).health < 1000, {}, 40)
      playUntil(run, () => run.freeze === 0)
      const { step } = run
      play(run, keys, 1)
      play(run, { ...keys, attack: true }, 1)
      const isNext = () => run.hero.move === "swing" && run.hero.swings === 2
      for (let i = 0; !isNext(); i += 1) {
        if (i > 60) throw new Error("There was no second blow")
        play(run, i % 2 ? { attack: true } : {}, 1)
      }
      return run.step - step
    }
    expect(stepsTo({ spell: true })).toBeGreaterThanOrEqual(stepsTo({}))
  })
})

it("holds its place: no foe that he pushes ends up in a wall", () => {
  const run = inHall(HALL.replace("@.c...", "@.c..#"))
  charge(run)
  const { right } = boxOf(foeOf(run))
  expect(right).toBeLessThanOrEqual(14 * CELL)
})
