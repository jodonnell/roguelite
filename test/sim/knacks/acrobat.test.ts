import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { alone, foesOf, put } from "./arena"
import { shoot as shootAt } from "./deeds"

/** Nothing moves it by itself, and it looks at the hero, who is at its left. */
const still = (run: Run, aside: number, kind: FoeName = "candleback") =>
  Object.assign(put(run, kind, aside), { mood: "rest", moodSteps: -10_000 })

const isFree = ({ hero }: Run) => hero.move === "free"
const isMoving = ({ freeze }: Run) => freeze === 0

/** What the first blow takes from the foe, with the attack held. */
const lostTo = (run: Run, foe: Foe, keys: Partial<Input> = {}, steps = 20) => {
  const { health } = foe
  play(run, { attack: true, ...keys }, steps, () => foe.health < health)
  return health - foe.health
}

/** The hero is in the air over a foe, near enough to cut it. */
const over = (run: Run, foe: Foe) => {
  const { hero } = run
  hero.x = foe.x
  hero.y = foe.y - foe.height - 40
  hero.vy = 0
  hero.isGrounded = false
  hero.coyote = 0
}

/** Dashes right through whoever stands to the right. */
const dashThrough = (run: Run, foe: Foe, keys: Partial<Input> = {}) => {
  play(run, { ...keys, dash: true }, 1)
  playUntil(run, (now) => now.hero.x > foe.x && isFree(now) && isMoving(now), {
    ...keys,
  })
}

const facing = (way: 1 | -1) => {
  const run = alone("magpie")
  const foe = still(run, 1.5)
  foe.facing = way
  return { run, foe }
}

describe("the acrobat's blows", () => {
  it("hardly hurt from the front, and many times as much from behind", () => {
    const front = facing(-1)
    const back = facing(1)
    const little = lostTo(front.run, front.foe)
    expect(little).toBeGreaterThan(0)
    expect(lostTo(back.run, back.foe)).toBeGreaterThan(3 * little)
  })

  it("are as strong from above, whichever way the foe looks", () => {
    const front = facing(-1)
    const above = facing(-1)
    over(above.run, above.foe)
    const little = lostTo(front.run, front.foe)
    expect(lostTo(above.run, above.foe)).toBeGreaterThan(3 * little)
  })

  it("go on for as long as the key is held", () => {
    const { run } = facing(-1)
    const hits = play(run, { attack: true }, 60).filter(
      ({ type }) => type === "foeHit",
    )
    expect(hits.length).toBeGreaterThan(6)
  })

  it("are told of as pinpricks from the front, but not from behind", () => {
    const pricksOf = ({ run }: ReturnType<typeof facing>) =>
      play(run, { attack: true }, 20).flatMap((event) =>
        event.type === "foeHit" ? [event.isLight ?? false] : [],
      )
    expect(pricksOf(facing(-1))).toContain(true)
    expect(pricksOf(facing(1))[0]).toBe(false)
  })

  it("don't stop a wind-up from the front, but do from behind", () => {
    for (const way of [1, -1] as const) {
      const { run, foe } = facing(way)
      foe.mood = "windup"
      play(run, { attack: true }, 8)
      expect(foe.mood).toBe(way === 1 ? "idle" : "windup")
    }
  })

  it("hold it up in the air for as long as they hit", () => {
    const fallen = (keys: Partial<Input>) => {
      const { run, foe } = facing(-1)
      over(run, foe)
      foe.x += CELL
      const { y } = run.hero
      play(run, keys, 40)
      return run.hero.y - y
    }
    expect(fallen({ attack: true })).toBeLessThan(CELL / 2)
    expect(fallen({})).toBeGreaterThan(CELL)
  })
})

describe("the acrobat's dash", () => {
  it("goes through a foe that would hurt it, unhurt", () => {
    const { run, foe } = facing(-1)
    run.hero.safeSteps = 0
    dashThrough(run, foe)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("doesn't go through a shot", () => {
    const run = alone("magpie")
    run.hero.safeSteps = 0
    play(run, { dash: true }, 2)
    shootAt(run)
    play(run, {}, 2)
    expect(run.hero.health).toBeLessThan(run.stats.health)
  })

  it("marks the foe, so that blows from the front are strong too", () => {
    const plain = facing(-1)
    const little = lostTo(plain.run, plain.foe)
    const { run, foe } = facing(-1)
    dashThrough(run, foe)
    foe.facing = 1
    expect(lostTo(run, foe, { left: true })).toBeGreaterThan(3 * little)
  })

  it("is forgotten by the foe after a while", () => {
    const plain = facing(-1)
    const little = lostTo(plain.run, plain.foe)
    const { run, foe } = facing(-1)
    dashThrough(run, foe)
    play(run, {}, 300)
    Object.assign(run.hero, { x: foe.x + 1.5 * CELL, facing: -1, vx: 0 })
    foe.facing = 1
    expect(lostTo(run, foe)).toBeLessThan(2 * little)
  })

  it("comes back at once in the air if it went through one", () => {
    const again = (aside: number) => {
      const run = alone("magpie")
      const foe = still(run, aside)
      const { hero } = run
      Object.assign(hero, { y: hero.y - 40, isGrounded: false, coyote: 0 })
      play(run, { dash: true }, 1)
      playUntil(run, (now) => isFree(now) && isMoving(now))
      expect(foe.health).toBe(10_000)
      hero.y -= 3 * CELL
      play(run, { dash: true }, 1)
      return hero.move === "dash"
    }
    expect(again(2)).toBe(true)
    expect(again(12)).toBe(false)
  })

  it("lets it strike back at the foe while it still runs on", () => {
    const { run, foe } = facing(-1)
    dashThrough(run, foe, { right: true })
    expect(lostTo(run, foe, { right: true }, 8)).toBeGreaterThan(0)
  })

  it("leaves nobody marked that it didn't touch", () => {
    const { run } = facing(-1)
    const far = still(run, 12)
    dashThrough(run, foesOf(run)[0])
    Object.assign(run.hero, { x: far.x - 1.5 * CELL, facing: 1, vx: 0 })
    const plain = facing(-1)
    expect(lostTo(run, far)).toBeLessThan(2 * lostTo(plain.run, plain.foe))
  })
})

const SHAFT = `
###########
${"#.........#\n".repeat(20)}#@........#
###########
`

describe("the acrobat's way up", () => {
  /** How high it gets at most with this. */
  const heightOf = (run: Run, act: (run: Run) => void) => {
    const { y } = run.hero
    let top = y
    for (let i = 0; i < 240; i += 1) {
      act(run)
      top = Math.min(top, run.hero.y)
    }
    return y - top
  }

  it("has a second jump", () => {
    const run = alone("magpie")
    play(run, { jump: true }, 18)
    play(run, {}, 4)
    const { vy } = run.hero
    play(run, { jump: true }, 1)
    expect(run.hero.vy).toBeLessThan(vy)
    expect(run.hero.vy).toBeLessThan(0)
  })

  it("runs up a wall, higher than it jumps, but not for ever", () => {
    const jump = heightOf(alone("magpie", SHAFT), (run) =>
      play(run, { jump: run.step < 30 }, 1),
    )
    const wall = heightOf(alone("magpie", SHAFT), (run) =>
      play(run, { left: true, jump: run.step < 30 }, 1),
    )
    expect(wall).toBeGreaterThan(jump + 2 * CELL)
    expect(wall).toBeLessThan(15 * CELL)
  })
})

describe("the acrobat", () => {
  it("is the fastest and the frailest of all", () => {
    const { magpie, ...others } = heroes
    for (const { stats } of Object.values(others)) {
      expect(magpie.stats.speed).toBeGreaterThan(stats.speed)
      expect(magpie.stats.health).toBeLessThan(stats.health)
      expect(magpie.stats.damage).toBeLessThan(stats.damage)
    }
  })
})
