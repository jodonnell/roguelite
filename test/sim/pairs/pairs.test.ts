import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import type { FoeName } from "@/src/sim/foes"
import { hitBack } from "@/src/sim/chick"
import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { willBurn } from "@/src/sim/foes/puddlewick"
import { NO_HELP } from "@/src/sim/help"
import { hurtFoe } from "@/src/sim/hurt"
import { type PairName, pairs } from "@/src/sim/pairs"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { dodges } from "../dodger"
import { play, playUntil, runIn } from "../play"

const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............@...............#
################################
`

type Placed = readonly [kind: FoeName, aside: number, above: number]
const TEAMS: Readonly<Record<PairName, readonly [Placed, Placed]>> = {
  airMail: [
    ["biter", 8, 4],
    ["sloshpot", 6, 0],
  ],
  bellwether: [
    ["buttress", 6, 0],
    ["dingle", 9, 4],
  ],
  lightsOut: [
    ["lumbago", 5, 0],
    ["overdue", 9, 2],
  ],
  borrowedHead: [
    ["rodomontade", 6, 0],
    ["dingle", 8, 4],
  ],
  seedTime: [
    ["sockdolager", 7, 1],
    ["dandelord", 9, 3],
  ],
  pincers: [
    ["candleback", -5, 0],
    ["buttress", 5, 0],
  ],
  shownOut: [
    ["puddlewick", 4, 0],
    ["overdue", 7, 3],
  ],
  skittles: [
    ["crumbailiff", 8, 0],
    ["sloshpot", 6, 0],
  ],
  torch: [
    ["biter", 6, 5],
    ["candleback", 7, 0],
  ],
  doubles: [
    ["battledore", -6, 2],
    ["battledore", 6, 2],
  ],
  fitting: [
    ["tapewyrm", 8, 0],
    ["lonesole", 5, 4],
  ],
  hungHat: [
    ["skylurk", 7, 5],
    ["hatboa", 5, 0],
  ],
}
const names = Object.keys(pairs) as PairName[]

const foesOf = (run: Run) => run.rooms[run.at].foes

/** A hero with two foes, that are about to do something together. */
const meet = (
  name: PairName,
  others: readonly Placed[] = [],
  change: Partial<Run> = {},
) => {
  const run = Object.assign(runIn(HALL), change)
  const { hero } = run
  foesOf(run).push(
    ...[...TEAMS[name], ...others].map(([kind, aside, above], i) => {
      const x = hero.x + aside * CELL
      const foe = createFoe(kind, i + 1, x, hero.y - above * CELL)
      foe.moodSteps = 25
      return foe
    }),
  )
  const [lead, mate] = foesOf(run)
  for (const foe of [lead, mate]) {
    foe.facing = foe.x < hero.x ? 1 : -1
    foe.isGrounded = true
  }
  play(run, {}, 1)
  return { run, hero, lead, mate }
}

/**
 * What burns on the floor may burn on: one sees it, and it goes nowhere. And a racket may
 * be at it again with a chick of its own.
 */
const isAtRest = (run: Run) =>
  foesOf(run).every(({ bond, mood }) => !bond && mood !== "strike") &&
  run.shots.every(({ look }) => look === "puddle" || look === "chick")
/** Plays on until the two of them have struck. */
const untilStrike = (name: PairName) => {
  const met = meet(name)
  met.hero.safeSteps = 1e6
  let warned = 0
  playUntil(met.run, () => {
    if (met.lead.mood === "windup") warned += 1
    return met.lead.mood === "strike"
  })
  return { ...met, warned }
}

describe.each(names)("two foes at %s", (name) => {
  it("begin when they are at ease and stand right for it", () => {
    const { lead, mate } = meet(name)
    expect(lead.bond?.pair).toBe(name)
    expect(mate.bond?.pair).toBe(name)
  })

  it("warn for long", () => {
    expect(untilStrike(name).warned).toBeGreaterThan(STEPS_PER_SECOND * 0.7)
  })

  it("hurt a hero that stands still", () => {
    const { run, hero } = meet(name)
    playUntil(run, isAtRest)
    expect(hero.health).toBeLessThan(run.stats.health)
  })

  it("miss one that only runs and jumps, if it does so well", () => {
    const { run } = meet(name)
    expect(dodges(run, isAtRest)).toBe(true)
  })

  it("are stopped by a blow", () => {
    const { run, lead, mate, hero } = meet(name)
    hero.safeSteps = 1e6
    playUntil(run, () => lead.mood === "windup" && lead.moodSteps > 6)
    hurtFoe(run, mate, 1, mate.facing)
    // Its stun wears off while the hero feels the blow.
    playUntil(run, () => run.freeze === 0)
    play(run, {}, 1)
    expect([lead.bond, mate.bond]).toEqual([null, null])
    expect(lead.mood).toBe("idle")
  })

  it("don't do it again at once", () => {
    const { run, hero } = meet(name)
    hero.safeSteps = 1e6
    playUntil(run, () => foesOf(run).every(({ bond }) => !bond))
    let steps = 0
    playUntil(
      run,
      () => {
        steps += 1
        return foesOf(run).some(({ bond }) => bond) || steps > 200
      },
      {},
      1200,
    )
    expect(steps).toBeGreaterThan(200)
  })
})

describe("the first heirs of a family", () => {
  it("never meet two that do something together", () => {
    const { run } = meet("torch", [], { gone: 1 })
    expect(foesOf(run).some(({ bond }) => bond)).toBe(false)
  })
})

describe("a hero that has just come in", () => {
  it("has a moment to look about before two do something together", () => {
    const { run } = meet("torch")
    const [{ to, by }] = run.castle.rooms[run.at].exits
    enterRoom(run, to, by)
    expect(run.pairRest).toBeGreaterThan(STEPS_PER_SECOND)
  })
})

describe("a third foe", () => {
  it("doesn't strike at the same time as two together", () => {
    const { run, hero, lead } = meet("pincers", [["sloshpot", 9, 0]])
    hero.safeSteps = 1e6
    const [, , other] = foesOf(run)
    while (lead.bond) {
      play(run, {}, 1)
      if (lead.mood === "strike") expect(other.mood).not.toBe("strike")
    }
  })
})

describe("Air Mail", () => {
  it("doesn't pull the pot into a wall at which it was left behind", () => {
    const { run, hero, lead, mate } = meet("airMail")
    hero.safeSteps = 1e6
    playUntil(run, () => mate.bond?.beat === 0 && lead.bond?.beat === 1)
    const column = 10
    const row = 5
    // Stone under the book, with its edge right beside the pot.
    run.rooms[run.at].grid[row].fill("solid", 1, column)
    const edge = column * CELL + mate.width / 2
    Object.assign(mate, { x: edge, y: (row + 0.5) * CELL, vx: 0, vy: 0 })
    const y = mate.y - mate.height
    Object.assign(lead, { x: edge - 0.95 * CELL, y, vx: -6, vy: 0 })
    hero.x = 3 * CELL
    play(run, {}, 1)
    expect(mate.x).toBe(edge)
  })

  it("brings the pot down where the book hangs still", () => {
    const { run, hero, mate } = untilStrike("airMail")
    const { x } = mate
    hero.x += 6 * CELL
    const events = playUntil(run, () => mate.isGrounded && mate.dazedSteps > 0)
    expect(mate.x).toBeCloseTo(x)
    expect(mate.mood).toBe("rest")
    expect(events.map(({ type }) => type)).toContain("splash")
  })

  it("lets the pot fall on its head when the book is hit", () => {
    const { run, hero, lead, mate } = meet("airMail")
    hero.safeSteps = 1e6
    playUntil(run, () => mate.y < hero.y - CELL)
    hurtFoe(run, lead, 1, 1)
    playUntil(run, () => mate.isGrounded)
    expect(mate.mood).toBe("rest")
    expect(run.shots).toEqual([])
  })
})

describe("Pincers", () => {
  it("run into each other, if the hero is out of the way", () => {
    const { run, hero, lead, mate } = untilStrike("pincers")
    hero.y -= 6 * CELL
    const [first, second] = [lead.health, mate.health]
    const events = playUntil(run, () => lead.mood === "rest")
    expect(events.map(({ type }) => type)).toContain("crash")
    expect(lead.health).toBeLessThan(first)
    expect(mate.health).toBeLessThan(second)
  })

  it("hurt nobody who comes down on them once they are done", () => {
    const { run, hero, lead } = untilStrike("pincers")
    hero.y -= 6 * CELL
    playUntil(run, () => lead.mood === "rest")
    hero.safeSteps = 0
    Object.assign(hero, { x: lead.x, y: lead.y, vx: 0, vy: 0 })
    play(run, {}, 20)
    expect(hero.health).toBe(run.stats.health)
    playUntil(run, () => lead.mood === "idle")
    Object.assign(hero, { x: lead.x, y: lead.y })
    play(run, {}, 2)
    expect(hero.health).toBe(run.stats.health)
  })

  it("follow each other sooner the fuller the room is", () => {
    const restAmong = (others: readonly Placed[]) => {
      const { run, lead } = meet("torch", others)
      hurtFoe(run, lead, 1, 1)
      playUntil(run, () => run.pairRest > 0)
      return run.pairRest
    }
    const crowd = [-13, -12, -11, 11, 12, 13].map((aside): Placed => [
      "sloshpot",
      aside,
      0,
    ])
    expect(restAmong(crowd)).toBeLessThan(restAmong([]))
  })

  it.each(names)("take longer over %s when foes are slower", (name) => {
    const stepsOf = (pace: number) => {
      const { run, hero, lead } = meet(name)
      run.help = { ...NO_HELP, pace }
      hero.safeSteps = 1e6
      playUntil(run, () => lead.mood === "windup")
      let steps = 0
      playUntil(run, () => {
        steps += 1
        return lead.mood === "strike"
      })
      return steps
    }
    expect(stepsOf(0.5) / stepsOf(1)).toBeCloseTo(2, 0)
  })

  it.each(["bellwether", "torch"] as const)(
    "let no more fly at the hero in %s when they are slower",
    (name) => {
      const flownIn = (pace: number) => {
        const { run, hero, lead } = meet(name)
        run.help = { ...NO_HELP, pace }
        hero.safeSteps = 1e6
        const ids = new Set<unknown>()
        playUntil(run, () => lead.mood === "strike")
        playUntil(run, () => {
          for (const shot of run.shots) ids.add(shot)
          return lead.mood !== "strike"
        })
        return ids.size
      }
      expect(flownIn(1)).toBeGreaterThan(0)
      expect(flownIn(0.5)).toBe(flownIn(1))
    },
  )

  it("never fell each other", () => {
    const { run, lead, mate } = untilStrike("pincers")
    lead.health = 1
    mate.health = 1
    playUntil(run, () => lead.mood === "rest")
    expect(foesOf(run)).toHaveLength(2)
    expect(lead.health).toBe(1)
  })
})

describe.each(["lightsOut", "shownOut"] as const)("two at %s", (name) => {
  it("don't begin where nobody could jump over the ghost", () => {
    const { run, lead, mate } = meet(name, [], { pairRest: 3 })
    const { grid } = run.rooms[run.at]
    const floor = run.hero.y / CELL
    grid[floor - 5].fill("solid")
    mate.y = run.hero.y - CELL
    play(run, {}, 5)
    expect(run.pairRest).toBe(0)
    expect(lead.bond).toBeNull()
  })
})

describe("Lights Out", () => {
  /** Plays until it is dark, with a hero that stands right under the lamp. */
  const underTheLamp = () => {
    const met = meet("lightsOut")
    met.hero.x = met.lead.x
    playUntil(met.run, () => met.lead.mood === "strike")
    return met
  }

  it("has the ghost sweep through the one place where there is light", () => {
    const { run, hero, mate } = underTheLamp()
    play(run, {}, 3)
    expect(hero.health).toBe(run.stats.health)
    expect(mate.mood).toBe("windup")
    playUntil(run, () => isAtRest(run))
    expect(hero.health).toBeLessThan(run.stats.health)
  })

  it("leaves time between the dark and the sweep to see her, and to jump", () => {
    const { run, mate } = underTheLamp()
    let steps = 0
    playUntil(run, () => {
      steps += 1
      return mate.mood === "strike"
    })
    expect(steps).toBeGreaterThan(STEPS_PER_SECOND / 3)
    expect(dodges(run, isAtRest)).toBe(true)
  })

  it("does the ghost no harm, who can read in the dark", () => {
    const { run, mate } = underTheLamp()
    const { health } = mate
    play(run, {}, 3)
    expect(mate.health).toBe(health)
  })
})

describe("Shown Out", () => {
  it("comes from both sides", () => {
    const { hero, lead, mate } = untilStrike("shownOut")
    expect((lead.x - hero.x) * (mate.x - hero.x)).toBeLessThan(0)
    expect(mate.facing).toBe(Math.sign(hero.x - mate.x))
  })

  it("warns of just the wax that will burn, whatever the candle did before", () => {
    const { run, lead } = meet("shownOut")
    run.hero.safeSteps = 1e6
    lead.attack = "round"
    playUntil(run, () => lead.mood === "strike")
    const warned = willBurn(lead, run.rooms[run.at].grid).map(({ x }) => x)
    const burnt = new Set<number>()
    for (let i = 0; i < 60; i += 1) {
      play(run, {}, 1)
      for (const { look, x } of run.shots) if (look === "puddle") burnt.add(x)
    }
    expect(burnt.size).toBeGreaterThan(0)
    for (const x of burnt) expect(warned).toContain(x)
  })

  it("leaves room between the last of the wax and where she came from", () => {
    for (const away of [2, 2.5, 3, 3.5, 4, 5, 6]) {
      const run = runIn(HALL)
      const { hero } = run
      hero.safeSteps = 1e6
      const [lead, mate] = [
        createFoe("puddlewick", 1, hero.x + away * CELL, hero.y),
        createFoe("overdue", 2, hero.x + 7 * CELL, hero.y - 3 * CELL),
      ]
      foesOf(run).push(lead, mate)
      for (const foe of [lead, mate]) {
        Object.assign(foe, { moodSteps: 25, facing: -1, isGrounded: true })
      }
      play(run, {}, 1)
      if (!lead.bond) continue
      playUntil(run, () => lead.mood === "strike")
      const wax = willBurn(lead, run.rooms[run.at].grid).map(({ x }) => x)
      const free = Math.min(...wax) - mate.x
      expect(free, `${away} cells away`).toBeGreaterThan(2.5 * CELL)
    }
  })

  it("warns for longer than the candle does alone", () => {
    const alone = runIn(HALL)
    const candle = createFoe("puddlewick", 1, alone.hero.x + 240, alone.hero.y)
    foesOf(alone).push(candle)
    const count = (run: Run, foe: Foe) => {
      let steps = 0
      playUntil(run, () => {
        if (foe.mood === "windup") steps += 1
        return foe.mood === "strike"
      })
      return steps
    }
    expect(untilStrike("shownOut").warned).toBeGreaterThan(
      1.4 * count(alone, candle),
    )
  })

  it("is down on the floor with her before she sweeps", () => {
    const { lead, mate } = untilStrike("shownOut")
    expect(lead.y - mate.y).toBeLessThan(CELL / 4)
  })

  it("has the ghost singe herself in the wax, if she gets nobody", () => {
    const { run, hero, mate } = untilStrike("shownOut")
    hero.y -= 7 * CELL
    const { health } = mate
    playUntil(run, () => mate.mood === "rest")
    expect(mate.health).toBeLessThan(health)
    expect(mate.dazedSteps).toBeGreaterThan(STEPS_PER_SECOND)
  })
})

describe("Bellwether", () => {
  it("doesn't take a blow on the brow, but one from behind", () => {
    const { run, hero, lead } = untilStrike("bellwether")
    hero.x = lead.x + lead.facing * 3 * CELL
    const { health } = lead
    hurtFoe(run, lead, 5, lead.facing > 0 ? -1 : 1)
    expect(lead.health).toBe(health)
    hurtFoe(run, lead, 5, lead.facing)
    expect(lead.health).toBe(health - 5)
  })
})

describe("The Hung Hat", () => {
  const untilHung = () => {
    const met = meet("hungHat")
    met.hero.safeSteps = 1e6
    playUntil(met.run, () => met.mate.y < met.hero.y - 3 * CELL)
    return met
  }

  it("springs down at who never jumps, whom the boa alone goes over", () => {
    const { run, hero, mate } = meet("hungHat")
    // It is on the floor all the time, as nobody holds a key.
    playUntil(run, () => hero.health < run.stats.health)
    expect(mate.mood).toBe("strike")
  })

  it("misses who steps aside once it hangs still", () => {
    const { run, hero, lead } = meet("hungHat")
    playUntil(run, () => lead.bond?.beat === 2)
    playUntil(run, () => !lead.bond, { right: true })
    expect(hero.health).toBe(run.stats.health)
  })

  it("lies on the floor when it is over, and takes blows there", () => {
    const { run, hero, lead, mate } = untilHung()
    playUntil(run, () => !lead.bond)
    playUntil(run, () => mate.isGrounded)
    expect(mate.y).toBe(hero.y)
    expect(mate.mood).toBe("rest")
    const { health } = mate
    hurtFoe(run, mate, 5, 1)
    expect(mate.health).toBeLessThan(health)
  })

  it("drops its hat when the light is hit", () => {
    const { run, hero, lead, mate } = untilHung()
    hurtFoe(run, lead, 1, 1)
    playUntil(run, () => mate.isGrounded)
    expect(mate.y).toBe(hero.y)
    expect(mate.mood).toBe("rest")
  })
})

describe("Doubles", () => {
  const chicks = (run: Run) => run.shots.filter(({ look }) => look === "chick")

  it("has one chick, which goes to and fro over the hero", () => {
    const { run, hero, lead } = meet("doubles")
    hero.safeSteps = 1e6
    const ways: number[] = []
    playUntil(run, () => {
      expect(chicks(run).length).toBeLessThanOrEqual(1)
      const way = Math.sign(chicks(run)[0]?.vx ?? 0)
      if (way && lead.bond && way !== ways.at(-1)) ways.push(way)
      return !lead.bond
    })
    expect(ways.length).toBeGreaterThan(2)
  })

  it("comes by low and high in turn, so that one jumps and stands", () => {
    const { run, hero, lead } = meet("doubles")
    hero.safeSteps = 1e6
    const passes: string[] = []
    playUntil(run, () => {
      const [chick] = chicks(run)
      if (chick && lead.bond && Math.abs(chick.x - hero.x) < CELL / 2) {
        const isLow = chick.y > hero.y - hero.height
        const pass = isLow ? "low" : "high"
        if (passes.at(-1) !== pass) passes.push(pass)
      }
      return !lead.bond
    })
    expect(passes.slice(0, 3)).toEqual(["low", "high", "low"])
  })

  it("is lost by whoever gets the chick back from the hero", () => {
    const { run, hero, lead, mate } = meet("doubles")
    hero.safeSteps = 1e6
    playUntil(run, () => chicks(run).length > 0)
    const [health, other] = [lead.health, mate.health]
    hitBack(run, chicks(run)[0])
    playUntil(run, () => !lead.bond)
    expect(lead.health + mate.health).toBeLessThan(health + other)
  })
})

describe("The Fitting", () => {
  it("treads here and there along the tape, and not between", () => {
    const { run, hero, lead } = meet("fitting")
    hero.safeSteps = 1e6
    const trodden: number[] = []
    playUntil(run, () => {
      for (const event of run.events) {
        if (event.type === "antic" && event.what === "treads")
          trodden.push(event.x)
      }
      return !lead.bond
    })
    expect(trodden.length).toBeGreaterThan(1)
    const apart = trodden.slice(1).map((x, i) => Math.abs(x - trodden[i]))
    for (const far of apart) expect(far).toBeGreaterThan(3 * CELL)
  })

  it("comes to nothing when the tape is cut, and the boot falls", () => {
    const { run, hero, lead, mate } = untilStrike("fitting")
    playUntil(run, () => mate.y < hero.y - CELL)
    hurtFoe(run, lead, 1, 1)
    playUntil(run, () => mate.mood === "rest")
    expect(mate.y).toBe(hero.y)
  })
})

/** A gentle hill that rises to the right. */
const HILL = String.raw`
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.......................//######
#.....................//########
#...................//##########
#.................//############
#...............//##############
#.............//################
#.@.........//##################
################################
`

describe("on a hill", () => {
  it("two still charge from both sides, and crash into each other", () => {
    const run = runIn(HILL)
    const { hero } = run
    const { grid } = run.rooms[run.at]
    const foot = { x: hero.x, y: hero.y }
    const placeAt = (column: number) => {
      const x = column * CELL
      return { x, y: walkTo(grid, foot, x) ?? 0, isGrounded: true }
    }
    Object.assign(hero, placeAt(18), { safeSteps: 1e6 })
    foesOf(run).push(
      ...[13, 23].map((column, i) => ({
        ...createFoe(i ? "buttress" : "candleback", i + 1, 0, 0),
        ...placeAt(column),
        facing: i ? (-1 as const) : (1 as const),
        moodSteps: 25,
      })),
    )
    const events = playUntil(run, () =>
      foesOf(run).every(({ dazedSteps }) => dazedSteps > 0),
    )
    expect(events.some(({ type }) => type === "crash")).toBe(true)
  })
})

describe("with slower foes", () => {
  it.each(names)("%s still comes to its strike, and to an end", (name) => {
    const { run, hero, lead } = meet(name)
    run.help = { harm: 1, pace: 0.6 }
    hero.safeSteps = 1e6
    playUntil(run, () => lead.bond?.pair === name && lead.mood === "strike")
    playUntil(run, () => isAtRest(run))
  })
})

describe("a pot that stands in a pit", () => {
  it("isn't pulled into its wall by the book that fetches it", () => {
    const run = runIn(`
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#......@.......................#
##############...###############
##############...###############
################################
`)
    const { hero } = run
    const edge = 14 * CELL
    const pot = createFoe("sloshpot", 1, edge + 1.5 * CELL, hero.y + 2 * CELL)
    const book = createFoe("biter", 2, edge + 3 * CELL, hero.y - 3 * CELL)
    for (const foe of [pot, book]) {
      foe.moodSteps = 25
      foe.facing = -1
      foe.isGrounded = true
    }
    foesOf(run).push(book, pot)
    let wasCarried = false
    for (let i = 0; i < 400; i += 1) {
      hero.safeSteps = 5
      play(run, {}, 1)
      wasCarried ||= book.bond?.beat === 1
      if (pot.y > hero.y + 1) {
        expect(pot.x - pot.width / 2).toBeGreaterThanOrEqual(edge - 1)
      }
    }
    expect(wasCarried).toBe(true)
  })
})

describe("a pot that is bowled", () => {
  const bowled = () => {
    const met = untilStrike("skittles")
    play(met.run, {}, 6)
    return met
  }

  it("goes on past a hero who jumps, and sees stars at the wall", () => {
    const { run, mate } = bowled()
    const { x } = run.hero
    playUntil(run, () => mate.bond === null)
    expect(mate.x).toBeLessThan(x)
    expect(mate.dazedSteps).toBeGreaterThan(0)
  })

  it.each([1, 1000])("is paid back to the pie by a blow of %i", (damage) => {
    const { run, lead, mate } = bowled()
    const { health } = lead
    hurtFoe(run, mate, damage, 1)
    playUntil(run, () => lead.health < health)
    expect(lead.dazedSteps).toBeGreaterThan(0)
  })

  it("pays nobody back if the blow comes before it is thrown", () => {
    const { run, lead, mate, hero } = meet("skittles")
    hero.safeSteps = 1e6
    playUntil(run, () => lead.mood === "windup")
    hurtFoe(run, mate, 1, 1)
    play(run, {}, 30)
    expect(run.shots.filter(({ isFriendly }) => isFriendly)).toEqual([])
  })

  it("stays where there is no floor for it to roll on", () => {
    const { run, hero, lead, mate } = meet("skittles")
    Object.assign(run, { pairRest: 0 })
    for (const foe of [lead, mate]) {
      Object.assign(foe, { bond: null, attack: "", mood: "idle" })
      foe.moodSteps = 25
    }
    const { grid } = run.rooms[run.at]
    const between = Math.floor((hero.x + 3 * CELL) / CELL)
    for (const row of grid.slice(-1)) row[between] = "empty"
    expect(pairs.skittles.fits({ lead, mate }, run)).toBe(false)
  })
})

describe("Seed Time", () => {
  it("sends one wave after the other along with a wind", () => {
    const { run, hero, lead } = meet("seedTime")
    hero.safeSteps = 1e6
    playUntil(run, () => lead.mood === "strike")
    expect(Math.sign(lead.facing)).toBe(Math.sign(hero.x - lead.x))
    const waves = new Set<number>()
    playUntil(run, () => {
      for (const { look, age } of run.shots)
        if (look === "seed" && age <= 1) waves.add(run.step)
      return !lead.bond
    })
    expect(waves.size).toBeGreaterThan(1)
  })

  it("loses its seeds to the other side when it is hit", () => {
    const { run, hero, lead, mate } = meet("seedTime")
    hero.safeSteps = 1e6
    playUntil(run, () => lead.mood === "windup" && lead.moodSteps > 20)
    const way = lead.facing
    hurtFoe(run, lead, 1, lead.facing)
    playUntil(run, () => run.shots.length > 0)
    expect(run.shots.every(({ isFriendly }) => isFriendly)).toBe(true)
    expect(run.shots.every(({ vx }) => vx * way < 0)).toBe(true)
    expect(mate.mood).toBe("rest")
  })
})

describe("Borrowed Head", () => {
  it("strikes where the bell hangs, which keeps over the hero", () => {
    const { run, hero, lead, mate } = meet("borrowedHead")
    hero.safeSteps = 1e6
    playUntil(run, () => lead.mood === "windup")
    play(run, { left: true }, 20)
    playUntil(run, () => lead.bolt?.isSet === true)
    expect(Math.abs(mate.x - hero.x)).toBeLessThan(2 * CELL)
    const middle =
      ((lead.bolt?.box.left ?? 0) + (lead.bolt?.box.right ?? 0)) / 2
    expect(middle).toBeCloseTo(mate.x)
  })

  it("rings the bell out of its wits, but doesn't fell it", () => {
    const { run, hero, lead, mate } = untilStrike("borrowedHead")
    hero.x = 3 * CELL
    playUntil(run, () => !lead.bond)
    expect(foesOf(run)).toContain(mate)
    expect(mate.dazedSteps).toBeGreaterThan(0)
  })

  it("takes the rod itself when the bell is knocked away", () => {
    const { run, hero, lead, mate } = meet("borrowedHead")
    hero.safeSteps = 1e6
    playUntil(run, () => lead.mood === "windup" && lead.moodSteps > 10)
    const { health } = lead
    hurtFoe(run, mate, 1, 1)
    playUntil(run, () => run.freeze === 0)
    play(run, {}, 1)
    expect(lead.health).toBeLessThan(health)
  })
})
