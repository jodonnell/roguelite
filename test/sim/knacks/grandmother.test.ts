import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import { MOST_BALLS, type Yarn } from "@/src/sim/heroes/knacks/yarn/yarn"
import { statsOf as weakStatsOf } from "@/src/sim/heirs"
import { statsOf } from "@/test/sim/grown"
import { type WeaponName, weapons } from "@/src/sim/weapons"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { comeInto, play, playUntil, runIn } from "../play"

const hall = (floor: string, above = "#................#") => `
##################
#................#
#................#
#................#
${above}
#................#
#................#
${floor}
##################
`
const FLOOR = 8 * CELL

const start = (floor: string, above?: string): Run => {
  const run = runIn(hall(floor, above), {
    heir: { name: "Wren", hero: "grandmother", quirk: "storyteller" },
    stats: heroes.grandmother.stats,
  })
  run.hero.safeSteps = 10_000
  // They do nothing by themselves.
  for (const foe of foesOf(run)) {
    foe.mood = "rest"
    foe.moodSteps = -10_000
    foe.health = 1000
  }
  return run
}
const foesOf = (run: Run) => run.rooms[run.at].foes
const yarnOf = (run: Run) => run.hero.knack as Yarn
const whatOf = (events: ReturnType<typeof play>) =>
  events.flatMap((event) => (event.type === "knack" ? [event.what] : []))
const apart = (a: { x: number }, b: { x: number }) => Math.abs(a.x - b.x)

/** Presses the button once, and lets go of it. */
const press = (run: Run, keys: Parameters<typeof play>[1]) => [
  ...play(run, keys, 1),
  ...play(run, {}, 1),
]
const isFree = ({ hero }: Run) => hero.move === "free"
const lunge = (run: Run) => [
  ...press(run, { attack: true }),
  ...playUntil(run, isFree),
]
const isCalm = (run: Run) => {
  const { needle, pull } = yarnOf(run)
  return !needle && !pull && run.freeze === 0
}
const useYarn = (run: Run, keys: Parameters<typeof play>[1] = {}) => [
  ...press(run, { spell: true, ...keys }),
  ...playUntil(run, isCalm),
]

/** Sews all foes onto her thread, in the order in which they stand there. */
const sewAll = (run: Run) => {
  for (const foe of foesOf(run)) {
    yarnOf(run).knots.push({
      foe: foe.id,
      x: foe.x,
      y: foe.y - foe.height / 2,
      wasX: foe.x,
      wasY: foe.y,
      length: 5 * CELL,
    })
    yarnOf(run).balls -= 1
  }
}

describe("the grandmother's needle", () => {
  it("sews on a foe from afar", () => {
    const run = start("#..@.....c.......#")
    const [foe] = foesOf(run)
    expect(whatOf(useYarn(run))).toContain("sew")
    expect(yarnOf(run).knots.map((knot) => knot.foe)).toEqual([foe.id])
    expect(yarnOf(run).balls).toBe(MOST_BALLS - 1)
  })

  it("sews on the boss by a claw", () => {
    const run = start("#..@...........c.#")
    const [foe] = foesOf(run)
    Object.assign(foe, { kind: "tollcrab", attack: "toll", health: 1500 })
    expect(whatOf(useYarn(run))).toContain("sew")
    expect(yarnOf(run).knots.map((knot) => knot.foe)).toEqual([foe.id])
  })

  it("comes back with its yarn if it meets nothing", () => {
    const run = start("#..@.............#")
    useYarn(run)
    expect(yarnOf(run)).toMatchObject({ balls: MOST_BALLS, knots: [] })
  })

  it("sticks in a wall, and a tug takes her there", () => {
    const run = start("#.........@......#")
    useYarn(run)
    expect(yarnOf(run).knots).toHaveLength(1)
    useYarn(run)
    expect(17 * CELL - run.hero.x).toBeLessThan(CELL)
    expect(yarnOf(run)).toMatchObject({ balls: MOST_BALLS, knots: [] })
  })

  it("takes her up onto a platform", () => {
    const run = start("#.....@..........#", "#....----........#")
    useYarn(run, { up: true })
    useYarn(run)
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(run.hero.y).toBe(4 * CELL)
  })

  it("lets her jump off on her way", () => {
    const run = start("#.........@......#")
    useYarn(run)
    press(run, { spell: true })
    playUntil(run, ({ hero }) => hero.move === "knack")
    play(run, {}, 4)
    const events = play(run, { jump: true }, 2)
    expect(events.map(({ type }) => type)).toContain("jump")
    expect(run.hero.move).toBe("free")
  })
})

describe("a lunge of the grandmother's", () => {
  it("sews on what it hits, and only once", () => {
    const run = start("#..@..c..........#")
    lunge(run)
    lunge(run)
    expect(yarnOf(run).knots).toHaveLength(1)
  })

  it("sews a foe that is on the thread to the wall behind it", () => {
    const run = start("#............@.c.#")
    foesOf(run)[0].x = 16.2 * CELL
    lunge(run)
    foesOf(run)[0].x = 16.2 * CELL
    lunge(run)
    expect(yarnOf(run).knots.map(({ foe }) => foe)).toEqual([
      foesOf(run)[0].id,
      null,
    ])
  })

  it("is only a lunge once she is out of yarn", () => {
    const run = start("#..@..c..........#")
    yarnOf(run).balls = 0
    const { health } = foesOf(run)[0]
    lunge(run)
    expect(yarnOf(run).knots).toEqual([])
    expect(foesOf(run)[0].health).toBeLessThan(health)
  })
})

describe("foes on one thread", () => {
  it("share each blow", () => {
    const run = start("#..@..c......c...#")
    sewAll(run)
    const [near, far] = foesOf(run).map(({ health }) => health)
    lunge(run)
    const [nearLost, farLost] = foesOf(run).map(({ health }, i) =>
      i === 0 ? near - health : far - health,
    )
    expect(farLost).toBeGreaterThan(0)
    expect(farLost).toBeLessThan(nearLost)
  })

  it("fly together with a tug, and leave the yarn there", () => {
    const run = start("#..@..c......c...#")
    const [a, b] = foesOf(run)
    sewAll(run)
    const { health } = b
    const before = apart(a, b)
    expect(whatOf(useYarn(run))).toContain("meet")
    expect(apart(a, b)).toBeLessThan(before / 3)
    expect(b.health).toBeLessThan(health)
    expect(yarnOf(run).knots).toEqual([])
    expect(yarnOf(run).loose).toHaveLength(2)
  })

  it("are seen to be pulled before they fly", () => {
    const run = start("#..@..c......c...#")
    sewAll(run)
    const [{ x }] = foesOf(run)
    press(run, { spell: true })
    expect(yarnOf(run).pull).not.toBeNull()
    expect(foesOf(run)[0].x).toBe(x)
  })

  it("fly to a needle in a wall if there is one", () => {
    const run = start("#..@.....c.......#")
    const [foe] = foesOf(run)
    sewAll(run)
    const x = 16.8 * CELL
    const y = 6 * CELL
    const more = { wasX: x, wasY: y, length: 9999 }
    yarnOf(run).knots.push({ foe: null, x, y, ...more })
    useYarn(run)
    expect(x - foe.x).toBeLessThan(2 * CELL)
  })

  it("trip as one of them strikes further than the thread is long", () => {
    const run = start("#..@..c.....c....#")
    sewAll(run)
    const [still, striking] = foesOf(run)
    Object.assign(striking, { facing: 1, mood: "strike", moodSteps: 0 })
    const { health } = still
    const events = playUntil(run, () => yarnOf(run).knots.length === 0)
    expect(whatOf(events)).toContain("trip")
    expect(striking.mood).toBe("rest")
    expect(still.health).toBeLessThan(health)
  })

  it("trip another that runs across the thread", () => {
    const run = start("#..@.....c.......#")
    const [foe] = foesOf(run)
    const at = (x: number, y: number) => ({ x, y, wasX: x, wasY: y })
    yarnOf(run).knots = [
      { foe: null, ...at(12 * CELL, CELL), length: 9999 },
      { foe: null, ...at(12 * CELL, FLOOR), length: 9999 },
    ]
    Object.assign(foe, { facing: 1, mood: "strike", moodSteps: 0 })
    playUntil(run, () => foe.mood !== "strike")
    expect(foe.x).toBeLessThan(13 * CELL)
    expect(foe.stunSteps).toBeGreaterThan(0)
  })

  it("come all the way down with a plunge", () => {
    const run = start("#.....@..........#", "#..........b.....#")
    const [flier] = foesOf(run)
    sewAll(run)
    run.hero.y -= 2 * CELL
    run.hero.isGrounded = false
    play(run, { down: true, attack: true }, 1)
    playUntil(run, ({ hero }) => hero.hasSlammed)
    playUntil(run, () => flier.isGrounded || flier.y === FLOOR)
    expect(flier.y).toBe(FLOOR)
  })
})

describe("a flier that a plunge pulls down", () => {
  it("lands on a platform that is under it", () => {
    const run = start("#.....@..........#", "#..........b.....#")
    const { grid } = run.rooms[run.at]
    const row = 6
    for (let column = 9; column < 14; column += 1)
      grid[row][column] = "platform"
    const [flier] = foesOf(run)
    sewAll(run)
    run.hero.y -= 2 * CELL
    run.hero.isGrounded = false
    play(run, { down: true, attack: true }, 1)
    playUntil(run, ({ hero }) => hero.hasSlammed)
    play(run, {}, 30)
    expect(flier.y).toBeCloseTo(row * CELL)
  })
})

describe("a foe alone on the thread", () => {
  it("is fetched, dazed, with its yarn", () => {
    const run = start("#..@.....c.......#")
    const [foe] = foesOf(run)
    sewAll(run)
    const events = useYarn(run)
    expect(whatOf(events)).toContain("arrive")
    expect(apart(foe, run.hero)).toBeLessThan(
      heroes.grandmother.stats.reach + foe.width / 2,
    )
    expect(foe.stunSteps).toBeGreaterThan(0)
    expect(yarnOf(run).balls).toBe(MOST_BALLS)
  })

  it("stays where it is if it is heavy, and she flies to it", () => {
    const run = start("#..@.......c.....#")
    const [foe] = foesOf(run)
    Object.assign(foe, { kind: "tollcrab", attack: "toll", health: 1500 })
    sewAll(run)
    const { x, health } = foe
    useYarn(run)
    expect(foe.x).toBe(x)
    expect(foe.health).toBeLessThan(health)
    expect(run.hero.x).toBeGreaterThan(5 * CELL)
  })
})

describe("a foe on the thread that stands at her tip already", () => {
  const atTip = (floor: string) => {
    const run = start(floor)
    const [near] = foesOf(run)
    near.x = run.hero.x + heroes.grandmother.stats.reach * 0.8 + near.width / 2
    lunge(run)
    expect(yarnOf(run).knots.map(({ foe }) => foe)).toEqual([near.id])
    return run
  }

  it("needs no tug, so her needle goes on to the next", () => {
    const run = atTip("#..@..c.....c....#")
    const [near, far] = foesOf(run)
    expect(whatOf(useYarn(run))).toContain("throw")
    expect(yarnOf(run).knots.map(({ foe }) => foe)).toEqual([near.id, far.id])
    expect(whatOf(useYarn(run))).toContain("meet")
  })

  it("is tugged if there is nobody else", () => {
    const run = atTip("#..@..c..........#")
    expect(whatOf(useYarn(run))).toContain("tug")
  })

  it("is tugged if stone is before the next", () => {
    const run = atTip("#..@..c..#..c....#")
    expect(whatOf(useYarn(run))).toContain("tug")
  })

  it("is tugged if she has no yarn left", () => {
    const run = atTip("#..@..c.....c....#")
    yarnOf(run).balls = 0
    expect(whatOf(useYarn(run))).toContain("tug")
  })
})

describe("yarn", () => {
  const withLoose = (floor: string) => {
    const run = start(floor)
    sewAll(run)
    run.hero.safeSteps = 0
    hurtHero(run, 1, 0)
    playUntil(run, isFree)
    return run
  }

  it("tears when she is hurt", () => {
    const run = withLoose("#..@..........c..#")
    expect(yarnOf(run)).toMatchObject({ balls: MOST_BALLS - 1, knots: [] })
    expect(yarnOf(run).loose).toHaveLength(1)
  })

  it("is wound up again by walking over it", () => {
    const run = withLoose("#..@..........c..#")
    foesOf(run).length = 0
    const events = playUntil(
      run,
      () => yarnOf(run).loose.length === 0,
      { right: true },
      150,
    )
    expect(whatOf(events)).toContain("wind")
    expect(yarnOf(run).balls).toBe(MOST_BALLS)
  })

  it("comes by itself in the end, and at once when she has none and calls", () => {
    const stepsUntilHome = (balls: number) => {
      const run = withLoose("#..@..........c..#")
      foesOf(run).length = 0
      yarnOf(run).balls = balls
      const { step } = run
      press(run, { spell: true })
      playUntil(run, () => yarnOf(run).loose.length === 0)
      return run.step - step
    }
    expect(stepsUntilHome(0)).toBeLessThan(stepsUntilHome(1))
  })

  it("comes back when a foe on the thread falls", () => {
    const run = start("#..@..c......c...#")
    sewAll(run)
    foesOf(run)[0].health = 1
    lunge(run)
    expect(yarnOf(run).balls).toBe(MOST_BALLS - 1)
  })

  it("is all there again in the next room", () => {
    const run = start("#..@.............#")
    yarnOf(run).balls = 0
    comeInto(run, (run.at + 1) % run.rooms.length)
    expect(yarnOf(run).balls).toBe(MOST_BALLS)
  })
})

describe("with a weapon that she has found", () => {
  const armed = (weapon: WeaponName, floor: string) => {
    const run = start(floor)
    run.weapon = weapon
    run.stats = statsOf(run.heir, run.levels, { weapon })
    return run
  }

  it.each(Object.keys(weapons) as WeaponName[])(
    "sews on what the %s hits",
    (weapon) => {
      const run = armed(weapon, "#..@..c..........#")
      const [foe] = foesOf(run)
      const atTip = () => {
        const far = run.stats.isThrown ? 80 : run.stats.reach * 0.85
        foe.x = run.hero.x + far + foe.width / 2
      }
      for (let i = 0; i < 6; i += 1) {
        atTip()
        press(run, { attack: true })
        playUntil(run, () => isFree(run) && !run.hero.thrown)
      }
      expect(yarnOf(run).knots.map((knot) => knot.foe)).toContain(foe.id)
    },
  )

  it("sews on what she comes down on", () => {
    const run = armed("steeple", "#..@c............#")
    const [foe] = foesOf(run)
    foe.x = run.hero.x
    run.hero.y -= 3 * CELL
    run.hero.isGrounded = false
    play(run, { attack: true }, 1)
    playUntil(run, () => foe.health < 1000)
    expect(yarnOf(run).knots.map((knot) => knot.foe)).toEqual([foe.id])
  })

  it("pulls as hard as ever, however light the weapon is", () => {
    const lost = (weapon: WeaponName | null) => {
      const run = start("#..@..c.....c....#")
      Object.assign(run, {
        weapon,
        stats: weakStatsOf(run.heir, {}, { weapon }),
      })
      sewAll(run)
      const [foe] = foesOf(run)
      const { health } = foe
      useYarn(run)
      return health - foe.health
    }
    expect(lost("woodpecker")).toBe(lost(null))
  })

  it("isn't taken along by a weapon that is on its way", () => {
    const run = armed("pretzel", "#..@.....c.......#")
    const [foe] = foesOf(run)
    Object.assign(foe, { mood: "strike", moodSteps: 0, facing: 1 })
    const { x } = run.hero
    press(run, { attack: true })
    const events = play(run, {}, 30)
    expect(whatOf(events)).not.toContain("riposte")
    expect(apart(run.hero, { x })).toBeLessThan(CELL)
  })
})
