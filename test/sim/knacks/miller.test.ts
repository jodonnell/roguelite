import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import {
  CLOUD_STEPS,
  type Cloud,
  createCloud,
  HANDFULS,
  THIN_STEPS,
} from "@/src/sim/flour"
import type { Foe, Mood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import { type MillerKnack, windOf } from "@/src/sim/heroes/knacks/miller"
import type { Input } from "@/src/sim/input"
import type { Stats } from "@/src/sim/stats"
import { hurtHero } from "@/src/sim/hurt"
import { heftOf } from "@/src/sim/stone"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { comeInto, play, playUntil, runIn } from "@/test/sim/play"
import { foesOf } from "../look"
import { standIn } from "@/test/sim/standIn"

const hall = (floor: string) => `
########################
#......................#
#......................#
#......................#
#......................#
#......................#
#......................#
#......................#
${floor}
########################
`
const EMPTY = "#.....@................#"
/** Out of reach of the stone, and in the way of a handful. */
const AHEAD = "#.....@...c............#"

const start = (floor = EMPTY, stats: Partial<Stats> = {}) => {
  const run = runIn(hall(floor), {
    heir: { name: "Oda", hero: "miller", quirk: "storyteller" },
    stats: { ...heroes.miller.stats, ...stats },
  })
  return run
}
const knackOf = ({ hero }: Run): MillerKnack => {
  if (hero.knack?.of !== "miller") throw new Error("This is no miller")
  return hero.knack
}
const cloudsOf = (run: Run) => knackOf(run).clouds
const calm = (foe: Foe, mood: Mood = "rest") => {
  foe.mood = mood
  foe.moodSteps = -10_000
}

const isBoom = ({ events }: Run) =>
  events.some((event) => event.type === "knack" && event.what === "boom")
const press = (run: Run, keys: Partial<Input>) => {
  const events = play(run, keys, 1)
  return [...events, ...play(run, { ...keys, attack: false, spell: false }, 1)]
}
/** Throws a handful, and waits until it hangs still. */
const sow = (run: Run, keys: Partial<Input> = {}): Cloud => {
  press(run, { ...keys, spell: true })
  play(run, {}, 24)
  const cloud = cloudsOf(run).at(-1)
  if (!cloud) throw new Error("There is no flour")
  return cloud
}
/** The blow of his stone, for which he has to hold it back a little. */
const heave = (run: Run) => {
  play(run, { attack: true }, run.stats.windup)
  return play(run, {}, 1)
}
const light = (run: Run) => {
  for (const cloud of cloudsOf(run)) cloud.fuse ??= 8
}
const count = (run: Run, steps: number) => {
  let booms = 0
  for (let i = 0; i < steps; i += 1) {
    play(run, {}, 1)
    if (isBoom(run)) booms += 1
  }
  return booms
}

describe("a handful of flour", () => {
  it("hangs in the air ahead of him, and is gone after a while", () => {
    const run = start()
    const cloud = sow(run)
    expect(cloud.x).toBeGreaterThan(run.hero.x + CELL)
    const { x, y } = cloud
    play(run, {}, 60)
    expect(Math.hypot(cloud.x - x, cloud.y - y)).toBeLessThan(CELL / 2)
    play(run, {}, CLOUD_STEPS)
    expect(cloudsOf(run)).toEqual([])
  })

  it("goes up, down or on, as he throws and moves", () => {
    const still = start()
    const ahead = sow(still)
    const up = sow(start(), { up: true })
    const down = sow(start(), { down: true })
    expect(up.y).toBeLessThan(ahead.y - CELL)
    expect(Math.abs(down.x - still.hero.x)).toBeLessThan(CELL / 2)
    const running = start()
    play(running, { right: true }, 20)
    const from = running.hero.x
    const far = sow(running, { right: true })
    expect(far.x - from).toBeGreaterThan(ahead.x - still.hero.x + CELL / 3)
  })

  it("stays on this side of a wall", () => {
    const run = start()
    run.hero.x = 21 * CELL
    expect(sow(run).x).toBeLessThan(23 * CELL)
  })

  it("billows up from the ground, and doesn't sink into it", () => {
    const run = start()
    const cloud = sow(run, { down: true })
    play(run, {}, 20)
    expect(cloud.y + cloud.reach * 0.9).toBeLessThan(run.hero.y)
  })

  it("is all used up at some point, and blows and falls give more", () => {
    const run = start(AHEAD)
    const [foe] = foesOf(run)
    calm(foe)
    foe.health = 1000
    for (let i = 0; i < HANDFULS; i += 1) sow(run)
    expect(knackOf(run).handfuls).toBe(0)
    press(run, { spell: true })
    expect(cloudsOf(run)).toHaveLength(HANDFULS)
    knackOf(run).clouds = []
    foe.x = run.hero.x + 100
    for (let i = 0; i < 2; i += 1) {
      heave(run)
      playUntil(run, ({ hero }) => hero.move === "free")
      calm(foe)
      foe.x = run.hero.x + 100
    }
    expect(knackOf(run).handfuls).toBe(1)
    foe.health = 1
    press(run, { attack: true })
    playUntil(run, (now) => foesOf(now).length === 0)
    expect(knackOf(run).handfuls).toBeGreaterThan(1)
  })

  it("lies in a row where he throws it in a dash, for one handful", () => {
    const run = start(EMPTY, { dashes: 1 })
    press(run, { dash: true, right: true })
    press(run, { spell: true, right: true })
    playUntil(run, ({ hero }) => hero.move === "free")
    expect(cloudsOf(run).length).toBeGreaterThan(2)
    expect(knackOf(run).handfuls).toBe(HANDFULS - 1)
    const [first] = cloudsOf(run)
    first.fuse = 1
    playUntil(run, (now) => cloudsOf(now).length === 0, {}, 60)
  })
})

describe("what is in the flour", () => {
  /** How far a candleback charges in some time, with and without flour. */
  const walked = (hasFlour: boolean) => {
    const run = start("#.....@...c............#")
    const [foe] = foesOf(run)
    run.hero.safeSteps = 10_000
    calm(foe)
    const cloud = sow(run)
    if (!hasFlour) knackOf(run).clouds = []
    foe.x = cloud.x
    foe.lag = null
    calm(foe, "strike")
    let far = 0
    for (let i = 0; i < 16; i += 1) {
      play(run, {}, 1)
      far += Math.abs(foe.x - foe.wasX)
    }
    return far
  }

  it("is half as fast, if it is a foe", () => {
    const free = walked(false)
    expect(free).toBeGreaterThan(5)
    expect(walked(true) / free).toBeCloseTo(0.5, 1)
  })

  it("doesn't get into a wall that it is kept out of", () => {
    const run = start("#...................@..#")
    run.hero.safeSteps = 10_000
    const wall = 23 * CELL
    const [foe] = foesOf(start(AHEAD))
    foesOf(run).push(foe)
    calm(foe)
    knackOf(run).clouds.push(
      createCloud(1, { x: wall - CELL, y: foe.y - CELL, vx: 0, vy: 0 }),
    )
    for (let i = 0; i < 6; i += 1) {
      // As if it had grown there.
      if (!foe.lag) foe.x = wall
      play(run, {}, 1)
      expect(boxOf(foe).right).toBeLessThanOrEqual(wall)
    }
  })

  it("takes twice as long to strike", () => {
    const windup = (hasFlour: boolean) => {
      const run = start(AHEAD)
      const [foe] = foesOf(run)
      run.hero.safeSteps = 10_000
      if (hasFlour) sow(run)
      foe.mood = "windup"
      foe.moodSteps = 0
      const from = run.step
      playUntil(run, () => foe.mood === "strike")
      return run.step - from
    }
    expect(windup(true)).toBeGreaterThan(windup(false) * 1.8)
  })

  it("is half as fast, if it is a shot", () => {
    const flown = (hasFlour: boolean) => {
      const run = start()
      const cloud = sow(run)
      if (!hasFlour) knackOf(run).clouds = []
      const shot = { look: "blot", size: 20, damage: 1, gravity: 0 } as const
      const x = cloud.x + 50
      launch(run, { ...shot, x, y: cloud.y, vx: -4, vy: 0 })
      play(run, {}, 10)
      return x - run.shots[0].x
    }
    expect(flown(true)).toBeCloseTo(flown(false) / 2, 0)
  })

  it("is as fast as ever once the flour has thinned out", () => {
    const run = start(AHEAD)
    const [foe] = foesOf(run)
    run.hero.safeSteps = 10_000
    const cloud = sow(run)
    calm(foe)
    cloud.age = CLOUD_STEPS - THIN_STEPS
    foe.moodSteps = 0
    play(run, {}, 20)
    expect(foe.moodSteps).toBeGreaterThan(18)
  })
})

describe("a boom", () => {
  it("comes a moment after the stone has struck a spark in the flour", () => {
    const run = start()
    sow(run)
    play(run, { right: true }, 6)
    heave(run)
    playUntil(run, (now) => cloudsOf(now)[0].fuse !== null, {}, 30)
    const from = run.step
    playUntil(run, isBoom, {}, 40)
    expect(run.step - from).toBeGreaterThan(8)
    expect(cloudsOf(run)).toEqual([])
  })

  it("hurts foes and throws them away from its middle, but not him", () => {
    const run = start(AHEAD)
    const [foe] = foesOf(run)
    calm(foe)
    const cloud = sow(run)
    foe.x = cloud.x - 30
    const { health } = foe
    light(run)
    run.hero.x = cloud.x + 70
    playUntil(run, isBoom)
    expect(foe.health).toBeLessThan(health)
    expect(foe.vx).toBeLessThan(0)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("gets at a goat from behind, whichever way he stands", () => {
    const run = start("#.....@....g...........#")
    const [foe] = foesOf(run)
    calm(foe)
    foe.facing = -1
    const cloud = sow(run)
    foe.x = cloud.x - 40
    const { health } = foe
    light(run)
    playUntil(run, isBoom)
    expect(foe.health).toBeLessThan(health)
  })

  it("carries him higher than a jump, if he stands over it", () => {
    const highest = (go: (run: Run) => void) => {
      const run = start()
      const floor = run.hero.y
      go(run)
      let high = 0
      for (let i = 0; i < 90; i += 1) {
        play(run, { jump: true }, 1)
        high = Math.max(high, floor - run.hero.y)
      }
      return high
    }
    const jump = highest(() => {})
    const boom = highest((run) => {
      sow(run, { down: true })
      light(run)
      playUntil(run, isBoom)
    })
    expect(boom).toBeGreaterThan(jump * 1.3)
  })

  it("carries him to the side that he stands on", () => {
    const run = start()
    const cloud = sow(run)
    run.hero.x = cloud.x - 90
    light(run)
    playUntil(run, isBoom)
    play(run, {}, 1)
    expect(run.hero.vx).toBeLessThan(-5)
  })

  it("sets off the clouds that touch it, one after the other, and no others", () => {
    const run = start()
    const first = sow(run)
    const second = sow(run)
    second.x = first.x + first.reach * 1.8
    const third = sow(run)
    third.x = second.x + second.reach * 3
    first.fuse = 1
    expect(count(run, 60)).toBe(2)
    expect(cloudsOf(run)).toEqual([third])
  })

  it("doesn't get through a wall", () => {
    const run = start("#.....@....#c..........#")
    const [foe] = foesOf(run)
    calm(foe)
    const cloud = sow(run)
    Object.assign(cloud, { x: 10.7 * CELL, y: run.hero.y - 20 })
    const { health } = foe
    light(run)
    playUntil(run, isBoom)
    expect(foe.health).toBe(health)
  })

  it("comes of burning wax too", () => {
    const run = start()
    const cloud = sow(run)
    launch(run, {
      look: "puddle",
      size: 44,
      damage: 1,
      gravity: 0,
      x: cloud.x,
      y: run.hero.y,
      vx: 0,
      vy: 0,
    })
    playUntil(run, isBoom, {}, 60)
  })

  it("comes of a plunge into the flour, and brings him up again", () => {
    const run = start()
    sow(run, { down: true })
    play(run, { jump: true }, 18)
    play(run, { down: true, attack: true }, 1)
    playUntil(run, isBoom, {}, 90)
    expect(run.hero.vy).toBeLessThan(-15)
    expect(run.hero.move).toBe("free")
  })
})

describe("holding the key", () => {
  const held = (run: Run) => windOf(knackOf(run))
  const isTurning = ({ hero }: Run) => hero.move === "knack"

  it("shows for a while that the stone is about to turn, and then it does", () => {
    const run = start()
    playUntil(run, () => held(run) > 0, { spell: true })
    // The flour is thrown by then, as always.
    expect(cloudsOf(run)).toHaveLength(1)
    let warned = 0
    while (!isTurning(run)) {
      warned += 1
      const before = held(run)
      play(run, { spell: true }, 1)
      if (!isTurning(run)) expect(held(run)).toBeGreaterThanOrEqual(before)
    }
    expect(warned).toBeGreaterThan(15)
    expect(held(run)).toBe(0)
  })

  it("costs nothing if he lets go before that", () => {
    const [tapped, long] = [start(), start()]
    const keys = { right: true }
    play(tapped, { ...keys, spell: true }, 1)
    play(long, { ...keys, spell: true }, 1)
    let steps = 0
    while (held(long) < 0.9) {
      play(tapped, keys, 1)
      play(long, { ...keys, spell: true }, 1)
      steps += 1
    }
    expect(steps).toBeGreaterThan(0)
    play(tapped, keys, 30)
    play(long, keys, 30)
    expect(isTurning(long)).toBe(false)
    expect(held(long)).toBe(0)
    const { x, move, moveSteps, swings } = tapped.hero
    expect(long.hero).toMatchObject({ x, move, moveSteps, swings })
    expect(knackOf(long).handfuls).toBe(knackOf(tapped).handfuls)
  })

  it("begins anew after a hit", () => {
    const run = start()
    playUntil(run, () => held(run) > 0.9, { spell: true })
    hurtHero(run, 1, run.hero.x + 1)
    playUntil(run, ({ hero }) => hero.move === "free", { spell: true })
    expect(held(run)).toBeLessThan(0.1)
  })
})

describe("the turning stone", () => {
  const turn = (run: Run, steps: number, keys: Partial<Input> = {}) =>
    play(run, { ...keys, spell: true }, steps)
  const isTurning = ({ hero }: Run) => hero.move === "knack"
  /** Holds the key until it turns, and for so many steps more. */
  const begin = (run: Run, steps: number) => {
    playUntil(run, isTurning, { spell: true })
    return turn(run, steps)
  }

  it("goes on after a blow for as long as attack is held", () => {
    const run = start()
    begin(run, 60)
    expect(isTurning(run)).toBe(true)
    const tapped = start()
    press(tapped, { spell: true })
    play(tapped, {}, 60)
    expect(isTurning(tapped)).toBe(false)
  })

  it("hits all around him, and harder the longer it turns", () => {
    const run = start("#...c.@................#")
    const [foe] = foesOf(run)
    calm(foe)
    foe.health = 1000
    foe.x = run.hero.x - 100
    const hits: number[] = []
    for (let i = 0; i < 400; i += 1) {
      foe.x = run.hero.x - 100
      foe.y = run.hero.y
      for (const event of turn(run, 1)) {
        if (event.type === "foeHit") hits.push(event.damage)
      }
    }
    expect(hits.length).toBeGreaterThan(4)
    expect(hits.at(-1)).toBeGreaterThan(hits[0] * 1.5)
  })

  it("is harder to stop the longer it has turned", () => {
    const stopping = (steps: number) => {
      const run = start()
      begin(run, steps)
      const from = run.step
      playUntil(run, ({ hero }) => hero.move === "free")
      return run.step - from
    }
    expect(stopping(200)).toBeGreaterThan(stopping(10) * 1.6)
  })

  it("drags him along when he lets it go", () => {
    const run = start()
    begin(run, 200)
    const from = run.hero.x
    playUntil(run, ({ hero }) => hero.move === "free")
    expect(run.hero.x).toBeGreaterThan(from + 2 * CELL)
  })

  it("grinds flour", () => {
    const run = start()
    knackOf(run).handfuls = 0
    begin(run, 150)
    expect(knackOf(run).handfuls).toBeGreaterThan(0)
  })

  it("lets him jump, and throw flour", () => {
    const run = start()
    begin(run, 60)
    turn(run, 1, { jump: true })
    turn(run, 6)
    expect(run.hero.isGrounded).toBe(false)
    turn(run, 1, { attack: true })
    expect(cloudsOf(run)).toHaveLength(1)
    expect(isTurning(run)).toBe(true)
  })

  it("stops when he is hit, but not once it is heavy", () => {
    const hitAfter = (steps: number) => {
      // By a hit that is more than he can bear.
      const run = start("#.....@.....c..........#", { poise: 0 })
      const foe = standIn(foesOf(run)[0])
      calm(foe)
      begin(run, steps)
      foe.health = 1000
      foe.vx = 0
      foe.x = run.hero.x
      foe.y = run.hero.y
      const before = run.hero.health
      for (let i = 0; i < 40 && run.hero.health === before; i += 1) {
        Object.assign(foe, { x: run.hero.x, mood: "strike", moodSteps: 1 })
        turn(run, 1)
      }
      expect(run.hero.health).toBeLessThan(before)
      return isTurning(run)
    }
    expect(hitAfter(40)).toBe(false)
    expect(hitAfter(220)).toBe(true)
  })

  it("strikes sparks", () => {
    const run = start()
    sow(run, { down: true })
    begin(run, 60)
    expect(cloudsOf(run)).toEqual([])
  })

  it("weighs nothing before it turns, and all it can after a while", () => {
    const run = start()
    expect(heftOf(knackOf(run).turning)).toBe(0)
    begin(run, 400)
    expect(heftOf(knackOf(run).turning)).toBe(1)
  })
})

it("leaves its flour behind when he goes to another room", () => {
  const run = start()
  sow(run)
  comeInto(run, run.at === 0 ? 1 : 0)
  expect(cloudsOf(run)).toEqual([])
  expect(knackOf(run).handfuls).toBe(HANDFULS)
})

describe("the claws of the boss", () => {
  const WIDE = `
################################
${"#..............................#\n".repeat(10)}#.....@..............X.........#
################################
`
  const inHall = () => {
    const run = runIn(WIDE, {
      heir: { name: "Oda", hero: "miller", quirk: "storyteller" },
      stats: heroes.miller.stats,
    })
    const [boss] = foesOf(run)
    // It has come down already.
    boss.y = run.hero.y
    boss.safeSteps = 0
    calm(boss)
    const cloud = sow(run)
    cloud.vx = 0
    // The flour gets to a claw, but not to the bell.
    const left = Math.min(...boxesOf(boss).map((box) => box.left))
    boss.x += cloud.x + cloud.reach - left - 20
    return { run, boss }
  }

  it("are slowed by flour, and the boss with them", () => {
    const { run, boss } = inHall()
    const { moodSteps } = boss
    play(run, {}, 20)
    expect(boss.moodSteps - moodSteps).toBeLessThan(12)
  })

  it("are met by a boom", () => {
    const { run, boss } = inHall()
    const { health } = boss
    light(run)
    playUntil(run, isBoom)
    expect(boss.health).toBeLessThan(health)
  })
})
