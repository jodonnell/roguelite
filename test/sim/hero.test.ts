import { describe, expect, it } from "vitest"
import { CELL, type Cell, type Grid } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import { bellguard } from "@/src/sim/heroes/bellguard"
import {
  COYOTE_STEPS,
  createHero,
  type Hero,
  JUMP_WAIT_STEPS,
  stepHero,
} from "@/src/sim/hero"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { PLAIN_STATS, type Stats } from "@/src/sim/stats"

const CELLS: Record<string, Cell> = {
  ".": "empty",
  "#": "solid",
  "-": "platform",
}
const row = (cells: string) => [...cells].map((mark) => CELLS[mark])
const AIR = Array.from({ length: 12 }, () => row("..............."))
const FLOOR = AIR.length * CELL
/** A floor that ends in the middle, with nothing below. */
const ledge: Grid = [...AIR, row("########......."), row("...............")]
const LEDGE_X = 8 * CELL
const flat: Grid = [...AIR, row("###############")]

const start = (stats: Stats = bellguard.stats) => {
  const hero = createHero(4 * CELL, FLOOR, stats)
  hero.isGrounded = true
  return hero
}

const play = (
  hero: Hero,
  steps: number,
  held: Partial<Input> = {},
  { stats = bellguard.stats, grid = flat }: { stats?: Stats; grid?: Grid } = {},
) => {
  const path: { x: number; y: number }[] = []
  for (let i = 0; i < steps; i += 1) {
    stepHero(hero, stats, { ...NO_INPUT, ...held }, grid, [])
    path.push({ x: hero.x, y: hero.y })
  }
  return path
}
const highest = (path: { y: number }[]) =>
  FLOOR - Math.min(...path.map(({ y }) => y))

describe("running", () => {
  it("gets up to full speed quickly, and no faster", () => {
    const hero = start()
    play(hero, 12, { right: true })
    expect(hero.vx).toBe(bellguard.stats.speed)
    play(hero, 12, { right: true })
    expect(hero.vx).toBe(bellguard.stats.speed)
  })

  it("stops soon after the key is let go", () => {
    const hero = start()
    play(hero, 20, { right: true })
    play(hero, 12)
    expect(hero.vx).toBe(0)
  })

  it("faces the way it runs", () => {
    const hero = start()
    play(hero, 2, { left: true })
    expect(hero.facing).toBe(-1)
    expect(hero.x).toBeLessThan(4 * CELL)
  })
})

describe("jumping", () => {
  it("goes higher the longer the key is held, and lands again", () => {
    const tapped = start()
    const low = highest([
      ...play(tapped, 3, { jump: true }),
      ...play(tapped, 90),
    ])
    const held = start()
    const high = highest(play(held, 90, { jump: true }))
    expect(low).toBeGreaterThan(CELL / 2)
    expect(high).toBeGreaterThan(low * 1.5)
    expect(held.isGrounded).toBe(true)
  })

  it("jumps once for each press", () => {
    const hero = start()
    play(hero, 90, { jump: true })
    expect(highest(play(hero, 30, { jump: true }))).toBe(0)
  })

  it("still jumps just after running off a ledge, but not later", () => {
    const offLedge = () => {
      const hero = start()
      while (hero.isGrounded) play(hero, 1, { right: true }, { grid: ledge })
      expect(hero.x).toBeGreaterThan(LEDGE_X)
      return hero
    }
    const quick = offLedge()
    play(quick, 2, { right: true }, { grid: ledge })
    play(quick, 1, { right: true, jump: true }, { grid: ledge })
    expect(quick.vy).toBeLessThan(0)

    const late = offLedge()
    play(late, COYOTE_STEPS, { right: true }, { grid: ledge })
    play(late, 1, { right: true, jump: true }, { grid: ledge })
    expect(late.vy).toBeGreaterThan(0)
  })

  it("jumps on landing if the key was pressed just before", () => {
    const jumpsOnLanding = (stepsEarly: number) => {
      const fallSteps = () => {
        const hero = start()
        hero.y -= 3 * CELL
        hero.isGrounded = false
        play(hero, COYOTE_STEPS + 1)
        return hero
      }
      const probe = fallSteps()
      let steps = 0
      while (!probe.isGrounded) {
        play(probe, 1)
        steps += 1
      }
      const hero = fallSteps()
      play(hero, steps - stepsEarly)
      play(hero, stepsEarly + 2, { jump: true })
      return hero.vy < 0
    }
    expect(jumpsOnLanding(JUMP_WAIT_STEPS - 2)).toBe(true)
    expect(jumpsOnLanding(JUMP_WAIT_STEPS + 4)).toBe(false)
  })

  it("drops through a platform with down and jump", () => {
    const grid: Grid = [
      ...AIR.slice(0, 8),
      row("---------------"),
      ...AIR.slice(9),
      row("###############"),
    ]
    const hero = start()
    hero.y = 8 * CELL
    play(hero, 40, { down: true, jump: true }, { grid })
    expect(hero.y).toBe(FLOOR)
  })
})

describe("jumping in the air", () => {
  const jumpTwice = (stats: Stats) => {
    const hero = start(stats)
    const path = play(hero, 20, { jump: true }, { stats })
    path.push(...play(hero, 1, {}, { stats }))
    path.push(...play(hero, 90, { jump: true }, { stats }))
    return highest(path)
  }

  it("needs an upgrade", () => {
    expect(jumpTwice({ ...bellguard.stats, airJumps: 1 })).toBeGreaterThan(
      jumpTwice(bellguard.stats) + CELL,
    )
  })
})

describe("dashing", () => {
  // As whoever has no way to dash of its own.
  const { dashSpeed, dashSteps, dashRest, ownDash } = PLAIN_STATS
  const stats = { ...bellguard.stats, dashSpeed, dashSteps, dashRest, ownDash }

  it("needs no upgrade, whoever the hero is", () => {
    for (const { stats: own } of Object.values(heroes)) {
      const hero = start(own)
      play(hero, 1, { dash: true }, { stats: own })
      expect(hero.move).toBe("dash")
    }
  })

  it("goes far and level, the way the hero faces", () => {
    const hero = start(stats)
    hero.y -= 4 * CELL
    hero.isGrounded = false
    play(hero, 1, { dash: true }, { stats })
    const { y } = hero
    while (hero.move === "dash") play(hero, 1, {}, { stats })
    expect(hero.x).toBeGreaterThan(6 * CELL)
    expect(hero.y - y).toBeLessThan(CELL / 4)
  })

  it("can be done once in the air, and again after landing", () => {
    const hero = start(stats)
    hero.y -= 9 * CELL
    hero.isGrounded = false
    const dashes = () => {
      play(hero, 1, { dash: true }, { stats })
      const isDashing = hero.move === "dash"
      while (hero.move === "dash") play(hero, 1, {}, { stats })
      play(hero, 5, {}, { stats })
      return isDashing
    }
    expect(dashes()).toBe(true)
    expect(dashes()).toBe(false)
    play(hero, 60, {}, { stats })
    expect(dashes()).toBe(true)
  })
})
