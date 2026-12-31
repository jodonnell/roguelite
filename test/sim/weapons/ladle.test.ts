import { describe, expect, it } from "vitest"
import { launch, type ShotLook } from "@/src/sim/shots"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { apart, HALL, lostBy, wield } from "./wield"

const isFree = ({ hero }: Run) => hero.move === "free"
const swing = (run: Run) => {
  const events = play(run, { attack: true }, 1)
  return [...events, ...playUntil(run, isFree)]
}
const typesOf = (events: ReturnType<typeof play>) =>
  events.map(({ type }) => type)

/** A shot that comes at the hero, just when its ladle gets there. */
const shootAt = (run: Run, look: ShotLook) =>
  launch(run, {
    look,
    damage: 5,
    gravity: 0,
    size: 30,
    x: run.hero.x + 110,
    y: run.hero.y - 20,
    vx: -1,
    vy: 0,
  })

/** The foe is far out of reach of the ladle, but not of what is in it. */
const facing = () => {
  const run = wield("ladle", HALL)
  apart(run, 450)
  return run
}

describe("the soup ladle", () => {
  it("serves nothing while it is empty", () => {
    const run = facing()
    swing(run)
    expect(run.shots).toEqual([])
  })

  it.each(["blot", "chip", "puddle"] as const)(
    "catches a %s, and serves it with the next swing",
    (look) => {
      const run = facing()
      shootAt(run, look)
      expect(typesOf(swing(run))).toContain("scoop")
      expect(run.shots).toEqual([])
      expect(typesOf(swing(run))).toContain("serve")
      expect(run.shots).toMatchObject([{ look: "soup", isFriendly: true }])
      play(run, {}, 60)
      expect(lostBy(run)).toBeGreaterThan(2 * run.stats.damage)
      swing(run)
      expect(run.shots).toEqual([])
    },
  )

  it("can't catch a wave", () => {
    const run = facing()
    shootAt(run, "wave")
    expect(typesOf(swing(run))).not.toContain("scoop")
  })

  it("fills up from foes as well, a few hits at a time", () => {
    const run = wield("ladle", HALL)
    let swings = 0
    while (run.hero.soup < run.stats.ladleful) {
      apart(run, 30)
      swing(run)
      swings += 1
    }
    expect(swings).toBeGreaterThan(1)
    expect(typesOf(swing(run))).toContain("serve")
    expect(run.hero.soup).toBeLessThan(run.stats.ladleful)
  })

  it("serves what little is in it if up is held, and that hits less hard", () => {
    const lostWith = (soup: number) => {
      const run = facing()
      run.hero.soup = soup
      play(run, { attack: true, up: true }, 1)
      playUntil(run, isFree, { up: true })
      expect(run.hero.soup).toBe(0)
      play(run, {}, 60)
      return lostBy(run)
    }
    expect(lostWith(1)).toBeGreaterThan(0)
    expect(lostWith(3)).toBeGreaterThan(1.5 * lostWith(1))
    expect(lostWith(0)).toBe(0)
  })

  it("is swung faster the emptier it is", () => {
    const stepsWith = (soup: number) => {
      const run = facing()
      run.hero.soup = soup
      const { step } = run
      swing(run)
      return run.step - step
    }
    expect(stepsWith(0)).toBeLessThan(stepsWith(2))
    expect(stepsWith(2)).toBeLessThan(stepsWith(3))
  })

  it("is as light in the blows that are a hero's own", () => {
    /** How long three blows in a row take, of which the third is the guard's own. */
    const stepsWith = (soup: number) =>
      [1, 2, 3].reduce(
        ({ run, steps }) => {
          run.hero.soup = soup
          const { step } = run
          swing(run)
          return { run, steps: [...steps, run.step - step] }
        },
        { run: facing(), steps: [] as number[] },
      ).steps
    const empty = stepsWith(0)
    stepsWith(3).forEach((steps, i) => expect(empty[i]).toBeLessThan(steps))
  })

  it("flies up to the foe that is nearest, and lands somewhere if there is none", () => {
    const run = wield("ladle", HALL)
    const foe = apart(run, 450)
    foe.y -= 2 * CELL
    run.hero.soup = run.stats.ladleful
    swing(run)
    for (let i = 0; i < 60; i += 1) {
      foe.y = run.hero.y - 2 * CELL
      play(run, {}, 1)
    }
    expect(lostBy(run)).toBeGreaterThan(0)

    // It doesn't fly out of an open door for ever.
    run.rooms[run.at].foes = []
    run.rooms[run.at].grid.forEach((_, row, grid) => {
      grid[row] = grid[row].map(() => "empty")
    })
    run.hero.soup = run.stats.ladleful
    play(run, { attack: true }, 1)
    playUntil(run, ({ shots }) => shots.length > 0)
    playUntil(run, ({ shots }) => shots.length === 0, {}, 300)
  })

  it("splashes those who stand around the one that is served", () => {
    const run = wield("ladle", HALL.replace("c......", "ccc...."))
    const { foes } = run.rooms[run.at]
    for (const [i, foe] of foes.entries()) {
      foe.x = run.hero.x + 450 + i * 60
      foe.health = 10_000
    }
    run.hero.soup = run.stats.ladleful
    swing(run)
    play(run, {}, 60)
    expect(foes.every(({ health }) => health < 10_000)).toBe(true)
    expect(foes[2].health).toBeGreaterThan(foes[0].health)
  })
})
