import { describe, expect, it } from "vitest"
import { champions } from "@/src/sim/champions"
import { CELL } from "@/src/sim/grid"
import { dodges } from "../dodger"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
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
  it("comes down three times, and never turns meanwhile", () => {
    const { run, foe } = meet("buttress")
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    const ways: number[] = []
    while (foe.mood !== "rest") {
      if (isAt(foe, "strike")() && foe.moodSteps === 2) ways.push(foe.facing)
      play(run, {}, 1)
    }
    expect(ways).toEqual([foe.facing, foe.facing, foe.facing])
  })

  it("stays on its ledge", () => {
    const { run, foe } = meet("buttress", {
      aside: 6,
      picture: `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#...........@..................#
#.....###################......#
#..............................#
################################
`,
    })
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    const { y } = foe
    playUntil(run, () => foe.mood === "rest")
    expect(foe.y).toBe(y)
  })
})

describe("Matron Hush", () => {
  it("is out of breath after her sweep, and keeps her hands off the gold", () => {
    const { run, hero, foe } = meet("overdue")
    hero.safeSteps = 0
    untilTrick(run, foe)
    playUntil(run, () => foe.dazedSteps > 60, {}, 300)
    expect(foe.purse).toBe(0)
  })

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

  it("loses each spark from another candle, from its head to its tail", () => {
    const { run, foe } = meet("candleback")
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    const from: number[] = []
    playUntil(run, () => {
      const last = run.shots.at(-1)
      if (last && run.shots.length > from.length)
        from.push((last.x - foe.x) * foe.facing)
      return foe.mood === "rest"
    })
    expect(from).toHaveLength(5)
    expect(from).toEqual(from.toSorted((a, b) => b - a))
  })
})

describe("Madam Carillon", () => {
  it("drops three times, each time on whoever is there by then", () => {
    const { run, hero, foe } = meet("dingle", { above: 4 })
    untilTrick(run, foe)
    hero.safeSteps = 1e6
    const off: number[] = []
    for (let i = 0; i < 3; i += 1) {
      playUntil(run, isAt(foe, "strike"))
      off.push(Math.abs(foe.x - hero.x))
      playUntil(run, () => foe.mood !== "strike")
      expect(foe.y).toBe(hero.y)
      hero.x += 3 * CELL
    }
    expect(Math.max(...off)).toBeLessThan(foe.width / 2)
    expect(foe.mood).toBe("rest")
  })

  it("lies on the floor after the last", () => {
    const { run, hero, foe } = meet("dingle", { above: 4 })
    untilTrick(run, foe)
    hero.safeSteps = 1e6
    playUntil(run, () => foe.mood === "rest")
    play(run, {}, 60)
    expect(foe.y).toBe(hero.y)
  })
})

describe("Mother Gibbous", () => {
  it("hangs there worn out once it has swung back, and takes more of a blow", () => {
    const { run, foe } = meet("moonbob", {
      picture: GALLERY,
      aside: 3,
      above: 2,
    })
    const softness = champions.moonbob?.traits?.softness
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    expect(softness?.(foe)).toBe(1)
    playUntil(run, () => foe.mood === "rest", {}, 400)
    const { x, y } = foe
    play(run, {}, 140)
    expect(foe.mood).toBe("rest")
    expect(Math.hypot(foe.x - x, foe.y - y)).toBeLessThan(CELL / 2)
    expect(softness?.(foe)).toBeGreaterThan(1)
  })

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

describe("the floor after the trick of a champion", () => {
  /** What lies there for longer than this is in the way. */
  const SOON = 30

  it.each(HARMFUL)("is free again soon after that of the %s", (kind, place) => {
    const { run, foe } = meet(kind, place)
    const lies = new Map<object, number>()
    untilTrick(run, foe)
    run.hero.safeSteps = 1e6
    for (let i = 0; i < 400; i += 1) {
      // Each of its attacks is its trick.
      if (foe.reign && "strike" in (champions[kind]?.trick ?? {}))
        foe.reign.attacks = 1
      play(run, {}, 1)
      for (const shot of run.shots) {
        const isStill = shot.vx === 0 && shot.vy === 0
        lies.set(shot, isStill ? (lies.get(shot) ?? 0) + 1 : 0)
      }
    }
    expect(Math.max(0, ...lies.values())).toBeLessThanOrEqual(SOON)
  })
})

describe("Nanny Drip", () => {
  /** Where each of her drops comes down, with the hero going on like this. */
  const drops = (buttons: Parameters<typeof play>[1]) => {
    const { run, hero, foe } = meet("puddlewick", { aside: 9 })
    untilTrick(run, foe)
    playUntil(run, isAt(foe, "strike"))
    hero.safeSteps = 1e6
    const fell: { to: number; hero: number }[] = []
    playUntil(
      run,
      () => {
        for (const { type, x = 0 } of run.events as {
          type: string
          x?: number
        }[])
          if (type === "burst") fell.push({ to: x, hero: hero.x })
        return foe.mood === "rest" && run.shots.length === 0
      },
      buttons,
    )
    return fell
  }

  it("hits whoever stands still with each of her drops", () => {
    const fell = drops({})
    expect(fell.length).toBeGreaterThan(2)
    for (const { to, hero } of fell)
      expect(Math.abs(to - hero)).toBeLessThan(CELL / 2)
  })

  it("misses whoever keeps walking", () => {
    for (const { to, hero } of drops({ right: true }))
      expect(Math.abs(to - hero)).toBeGreaterThan(CELL)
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

  it("is thrown back by what it spits", () => {
    const { run, foe } = untilBall()
    const { x, facing } = foe
    playUntil(run, () => foe.mood === "rest")
    expect((foe.x - x) * facing).toBeLessThan(-CELL / 2)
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
