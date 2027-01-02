import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { dodges } from "../dodger"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { sendHome } from "@/src/sim/stepFoes"
import { play, playUntil } from "../play"
import { foesOf, isAt, meet, untilTrick } from "./arena"

/** A moon has to hang in reach of its own ceiling. */
const GALLERY = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#...........@..................#
################################
`

/** Those whose trick does harm, and from where. */
const HARMFUL = [
  ["biter", { above: 2, aside: 4 }],
  ["buttress", {}],
  ["candleback", {}],
  ["crumbailiff", {}],
  ["dandelord", { above: 3 }],
  ["dingle", { above: 3, aside: 4 }],
  ["moonbob", { picture: GALLERY, aside: 3 }],
  ["omnibus", {}],
  ["overdue", {}],
  ["puddlewick", {}],
  ["slipsmith", {}],
  ["sloshpot", {}],
  ["tapewyrm", {}],
] as const

/** As it was made, and with the slowest foes that one can choose. */
const PACES = [1, 0.6]
const CASES = PACES.flatMap((pace) =>
  HARMFUL.map(([kind, place]) => ({ kind, place, pace })),
)

describe.each(CASES)("the trick of the $kind at $pace", (one) => {
  const { kind, place, pace } = one
  const begin = () => {
    const { run, foe } = meet(kind, place)
    run.help = { harm: 1, pace }
    untilTrick(run, foe)
    // What it has thrown may last longer than its rest.
    let isDone = false
    const isOver = () => {
      isDone ||= foe.mood === "rest"
      // It would begin anew before the last of that is gone.
      if (isDone) foe.heldSteps = 1e6
      return isDone && run.shots.length === 0
    }
    return { run, isOver }
  }

  it("hurts a hero that stands still", () => {
    const { run, isOver } = begin()
    playUntil(run, isOver)
    expect(run.hero.health).toBeLessThan(run.stats.health)
  })

  it("misses one that only runs and jumps, if it does so well", () => {
    const { run, isOver } = begin()
    expect(dodges(run, isOver)).toBe(true)
  })
})

describe("Sir Hardback", () => {
  it("snaps three times, and aims anew each time", () => {
    const { run, foe } = meet("biter", { above: 3 })
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    const aims: number[] = []
    for (let i = 0; i < 3; i += 1) {
      playUntil(run, isAt(foe, "strike"))
      aims.push(foe.aimX)
      playUntil(run, () => foe.mood !== "strike")
      // The hero is behind it by now.
      run.hero.x = foe.x - Math.sign(foe.aimX) * 4 * CELL
    }
    expect(foe.mood).toBe("rest")
    expect(aims.map(Math.sign)).toEqual(
      [aims[0], -aims[0], aims[0]].map(Math.sign),
    )
  })
})

describe("Old Cornerstone", () => {
  it("comes back from the wall", () => {
    const { run, foe } = meet("buttress")
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    const ways: number[] = []
    while (foe.mood !== "rest") {
      if (isAt(foe, "strike")() && foe.moodSteps === 2) ways.push(foe.facing)
      // No stone lies in its way.
      run.shots = []
      play(run, {}, 1)
    }
    expect(ways).toEqual([-1, 1, -1])
  })

  it("stops at a ledge, and turns there too", () => {
    const { run, foe } = meet("buttress", {
      aside: 3,
      picture: `
################################
#..............................#
#..............................#
#..............................#
#...........@..................#
#.....##############...........#
#..............................#
################################
`,
    })
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    const { y } = foe
    // It may have tripped over a stone of its own by then.
    playUntil(run, () => foe.mood === "rest")
    expect(foe.y).toBe(y)
  })
})

describe("Matron Hush", () => {
  it("comes from behind", () => {
    const { run, hero, foe } = meet("overdue")
    untilTrick(run, foe)
    const side = Math.sign(foe.x - hero.x)
    playUntil(run, isAt(foe, "strike"))
    expect(Math.sign(foe.x - hero.x)).toBe(-side)
    expect(foe.facing).toBe(side)
  })

  it("can be seen there for long before it strikes, and can't touch meanwhile", () => {
    const { run, hero, foe } = meet("overdue")
    untilTrick(run, foe)
    const { x } = foe
    playUntil(run, () => Math.abs(foe.x - x) > CELL)
    let seen = 0
    for (; foe.mood === "windup"; seen += 1) play(run, {}, 1)
    expect(seen).toBeGreaterThan(40)
    expect(hero.health).toBe(run.stats.health)
  })

  it("stays out of the walls", () => {
    const { run, hero, foe } = meet("overdue")
    hero.x = 2 * CELL
    foe.x = 7 * CELL
    untilTrick(run, foe)
    playUntil(run, isAt(foe, "strike"))
    expect(foe.x - foe.width / 2).toBeGreaterThanOrEqual(CELL)
  })
})

describe("Page One", () => {
  it("copies itself, and the room isn't clear until the copies fall", () => {
    const { run, foe } = meet("leaflet")
    untilTrick(run, foe)
    playUntil(run, isAt(foe, "rest"))
    expect(foesOf(run)).toHaveLength(3)
    expect(run.rooms[run.at].lostFoes).toBe(3)
    expect(foesOf(run).filter(({ reign }) => reign)).toEqual([foe])
    const ids = foesOf(run).map(({ id }) => id)
    expect(new Set(ids).size).toBe(3)
  })

  it("is worth gold, but none of its copies is, also when one comes back", () => {
    const { run, foe } = meet("leaflet")
    const room = run.rooms[run.at]
    untilTrick(run, foe)
    playUntil(run, isAt(foe, "rest"))
    room.foes = sendHome(room.foes)
    for (const page of room.foes.filter(({ reign }) => !reign)) {
      hurtFoe(run, page, 1, 1)
    }
    expect(room.foes).toHaveLength(1)
    expect(room.loot).toEqual([])
    hurtFoe(run, room.foes[0], 999, 1)
    expect(room.loot).not.toEqual([])
  })

  it("doesn't fill the room with them", () => {
    const { run } = meet("leaflet")
    run.hero.safeSteps = 1e6
    play(run, {}, 4000)
    expect(foesOf(run).length).toBeLessThanOrEqual(5)
  })
})

/** Where all that it throws comes down. */
const burstsUntilRest = (run: Run, foe: Foe) =>
  playUntil(run, () => foe.mood === "rest" && run.shots.length === 0)
    .filter(({ type }) => type === "burst")
    .map(({ x }) => x)

const looks = (run: Run) => run.shots.map(({ look }) => look)

describe("Many Returns", () => {
  it("throws its sparks further and further out, all the way it looks", () => {
    const { run, foe } = meet("candleback")
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    const { x, facing } = foe
    const fell = burstsUntilRest(run, foe).map((at) => (at - x) * facing)
    expect(fell).toHaveLength(5)
    expect(fell).toEqual(fell.toSorted((a, b) => a - b))
    expect(fell[0]).toBeGreaterThan(foe.width)
  })
})

describe("Madam Carillon", () => {
  it("sends the second star through the gaps of the first", () => {
    const { run, foe } = meet("dingle", { above: 2 })
    untilTrick(run, foe)
    const waysOf = () =>
      run.shots.map(({ vx, vy }) => Math.round(Math.atan2(vy, vx) * 100))
    playUntil(run, () => run.shots.length > 0)
    const first = waysOf()
    playUntil(run, () => run.shots.length > first.length)
    const second = waysOf().slice(first.length)
    expect(second.filter((way) => first.includes(way))).toEqual([])
  })

  it("lets a swing burst its notes", () => {
    const { run, hero, foe } = meet("dingle", { above: 2 })
    untilTrick(run, foe)
    playUntil(run, () => run.shots.length > 0)
    const [shot] = run.shots
    Object.assign(shot, { x: hero.x + hero.facing * CELL, y: hero.y - CELL })
    Object.assign(shot, { vx: 0, vy: 0 })
    play(run, { attack: true }, 10)
    expect(run.shots).not.toContain(shot)
  })
})

describe("Mother Gibbous", () => {
  it("sheds stars on the side to which it has swung, and nowhere else", () => {
    const options = { picture: GALLERY, aside: 2 }
    const { run, foe } = meet("moonbob", options)
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    const { homeX, facing } = foe
    const fell = burstsUntilRest(run, foe).map((at) => (at - homeX) * facing)
    expect(fell).toHaveLength(3)
    expect(Math.min(...fell)).toBeGreaterThan(0)
  })
})

describe("The Complete Works", () => {
  it("blows a gust each way when it lands, which ends with the floor", () => {
    const { run, hero, foe } = meet("omnibus", {
      picture: `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............@...............#
#......################........#
#..............................#
################################
`,
    })
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    playUntil(run, () => looks(run).includes("gust"))
    expect(run.shots.map(({ vx }) => Math.sign(vx)).sort()).toEqual([-1, 1])
    const { y } = foe
    const ends = [7 * CELL, 23 * CELL]
    playUntil(run, () => {
      for (const shot of run.shots) {
        expect(shot.y).toBe(y)
        expect(shot.x).toBeGreaterThan(ends[0] - CELL / 2)
        expect(shot.x).toBeLessThan(ends[1] + CELL / 2)
      }
      return run.shots.length === 0
    })
    expect(hero.isGrounded).toBe(true)
  })
})

describe("Nanny Drip", () => {
  it("has wax flare up where its drops come down, and then no more", () => {
    const { run, foe } = meet("puddlewick")
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    const flares = new Set<Shot>()
    playUntil(run, () => {
      for (const shot of run.shots) if (shot.look === "puddle") flares.add(shot)
      return flares.size === 3
    })
    for (const { y } of flares) expect(y).toBe(foe.y)
    playUntil(run, () => run.shots.length === 0, {}, STEPS_PER_SECOND)
  })

  it("burns nothing with a drop that is cut", () => {
    const { run, hero, foe } = meet("puddlewick")
    untilTrick(run, foe)
    playUntil(run, () => looks(run).includes("drop"))
    const [shot] = run.shots
    Object.assign(shot, { x: hero.x + hero.facing * CELL, y: hero.y - CELL })
    run.shots = [shot]
    play(run, { attack: true }, 10)
    expect(looks(run)).not.toContain("puddle")
    expect(run.shots).not.toContain(shot)
  })
})

describe("Count Bottomless", () => {
  const untilBall = () => {
    const met = meet("sloshpot", { aside: 6 })
    untilTrick(met.run, met.foe)
    playUntil(met.run, () => looks(met.run).includes("ball"))
    return { ...met, ball: met.run.shots[0] }
  }

  it("spits a ball that bounces along the floor", () => {
    const { run } = untilBall()
    run.hero.safeSteps = 1e6
    let bounces = 0
    playUntil(run, () => {
      bounces += run.events.filter(({ type }) => type === "bounced").length
      return run.shots.length === 0
    })
    expect(bounces).toBeGreaterThan(2)
  })

  it("gets it back, if the hero hits it", () => {
    const { run, hero, foe, ball } = untilBall()
    hero.facing = 1
    playUntil(run, () => ball.x - hero.x < 2.3 * CELL)
    const { health } = foe
    const events = playUntil(run, () => ball.isFriendly, { attack: true }, 20)
    expect(events.map(({ type }) => type)).toContain("sentBack")
    playUntil(run, () => foe.health < health, {}, 60)
    expect(health - foe.health).toBeGreaterThan(run.stats.damage)
    expect(hero.health).toBe(run.stats.health)
  })
})
