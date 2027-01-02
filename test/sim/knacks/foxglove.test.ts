import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import { type FoxgloveKnack, SLAP_PART } from "@/src/sim/heroes/knacks/foxglove"
import { strengthOfLight } from "@/src/sim/heroes/knacks/garden/lantern"
import { launch } from "@/src/sim/shots"
import type { Input } from "@/src/sim/input"
import { setMood } from "@/src/sim/foes/foe"
import { boxesOf, createFoe } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { begin, inFight } from "@/test/sim/foes/duetStage"
import { play, playUntil, runIn } from "@/test/sim/play"
import { foesOf } from "../look"

const witchIn = (picture: string, stats?: Partial<Stats>): Run =>
  runIn(picture, {
    heir: { name: "Wren", hero: "foxglove", quirk: "storyteller" },
    stats: { ...heroes.foxglove.stats, ...stats },
  })

const gardenOf = ({ hero }: Run): FoxgloveKnack => {
  if (hero.knack?.of !== "foxglove") throw new Error("This is no witch")
  return hero.knack
}
const flowersOf = (run: Run) => gardenOf(run).flowers
const isRooted = (run: Run) => gardenOf(run).seeds.length === 0

/** A short press, with these held as well, until the seed has taken root. */
const plant = (run: Run, keys: Partial<Input> = {}) => {
  playUntil(run, () => gardenOf(run).rest === 0)
  play(run, { ...keys, spell: true }, 2)
  play(run, keys, 1)
  playUntil(run, isRooted)
}

/** The fireflies fly at a swing with what she has found, and here with nothing else. */
const SWINGS = { way: "fiddle", ownAttack: null } as const

const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..........--------............#
#..............................#
#..............................#
#..............@...............#
################################
`
const FLOOR = 12 * CELL
const ATTIC = String.raw`
################################
################################
#############//..\\#############
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............@...............#
################################
`

describe("a foxglove", () => {
  it("is thrown ahead, and takes root in the floor", () => {
    const run = witchIn(HALL)
    const { x } = run.hero
    plant(run)
    expect(flowersOf(run)).toMatchObject([{ y: FLOOR, upX: 0, upY: -1 }])
    expect(flowersOf(run)[0].x).toBeGreaterThan(x + 2 * CELL)
  })

  it("flies farther if she runs", () => {
    const thrown = (keys: Partial<Input>) => {
      const run = witchIn(HALL)
      play(run, keys, 12)
      const { x } = run.hero
      plant(run, keys)
      return flowersOf(run)[0].x - x
    }
    expect(thrown({ right: true })).toBeGreaterThan(thrown({}) + CELL)
  })

  it("grows at her feet if down is held", () => {
    const run = witchIn(HALL)
    const { x } = run.hero
    plant(run, { down: true })
    expect(flowersOf(run)).toMatchObject([{ x, y: FLOOR, upY: -1 }])
  })

  it("hangs under a ledge if up is held", () => {
    const run = witchIn(HALL)
    plant(run, { up: true })
    const [{ y, upY }] = flowersOf(run)
    expect(upY).toBe(1)
    expect(y).toBeGreaterThan(8 * CELL)
    expect(y).toBeLessThan(9 * CELL)
  })

  it("grows out of a wall", () => {
    const run = witchIn(HALL)
    run.hero.x = 29 * CELL
    plant(run)
    expect(flowersOf(run)).toMatchObject([{ x: 31 * CELL, upX: -1, upY: 0 }])
  })

  it("is one of three, and the first goes for a fourth", () => {
    const run = witchIn(HALL)
    for (const way of [{}, { down: true }, { up: true }]) plant(run, way)
    const ids = flowersOf(run).map(({ id }) => id)
    expect(ids).toHaveLength(3)
    play(run, { left: true }, 20)
    plant(run)
    const after = flowersOf(run).map(({ id }) => id)
    expect(after).toHaveLength(3)
    expect(after.slice(0, 2)).toEqual(ids.slice(1))
  })

  it("doesn't grow on spikes, and may be thrown again", () => {
    const run = witchIn(HALL.replace("@......", "@.^^^^^"))
    plant(run)
    expect(flowersOf(run)).toEqual([])
  })

  it("falls when the leaf that it stands on tears", () => {
    const run = witchIn(HALL.replace("--------", "~~~~~~~~"))
    Object.assign(run.hero, { x: 14 * CELL, y: 8 * CELL })
    plant(run, { down: true })
    expect(flowersOf(run)[0].y).toBe(8 * CELL)
    playUntil(run, () => flowersOf(run)[0]?.y === FLOOR)
  })
})

/** A hall with a row of foes in it, who do nothing at all. */
const withFoes = (floor: string, stats?: Partial<Stats>) => {
  const run = witchIn(
    HALL.replace("#..............@...............#", floor),
    stats,
  )
  run.hero.safeSteps = 100_000
  for (const foe of run.rooms[run.at].foes) {
    Object.assign(foe, { health: 1000, mood: "rest", moodSteps: -100_000 })
  }
  return run
}
const isHome = (run: Run) => gardenOf(run).swarm === null
/** Swings, and waits until the fireflies are back. */
const sendOut = (run: Run) => {
  play(run, { attack: true }, 1)
  const events = playUntil(run, (now) => !isHome(now))
  return [...events, ...playUntil(run, isHome)]
}
const stungIn = (events: ReturnType<typeof play>, foe: number) =>
  events.filter((event) => event.type === "foeHit" && event.foe === foe).length

const tells = (events: ReturnType<typeof play>, what: string) =>
  events.some((event) => event.type === "knack" && event.what === what)

describe("the fireflies", () => {
  const NEAR = "#..............@...c.....c.....#"

  it("stay in her lantern while she has no flower", () => {
    const run = withFoes(NEAR, SWINGS)
    const events = play(run, { attack: true }, 30)
    expect(tells(events, "send")).toBe(false)
    expect(isHome(run)).toBe(true)
  })

  it("fly to her flowers, however far, and through what is between", () => {
    const run = withFoes(NEAR, SWINGS)
    const [, far] = foesOf(run)
    const root = { x: 29 * CELL, y: FLOOR, upX: 0, upY: -1 }
    plant(run)
    Object.assign(flowersOf(run)[0], root)
    expect(stungIn(sendOut(run), far.id)).toBeGreaterThan(0)
  })

  it("sting twice as hard between two flowers", () => {
    const run = withFoes("#..@...........c...............#", SWINGS)
    const [foe] = foesOf(run)
    plant(run)
    plant(run, { up: true })
    const [first, second] = flowersOf(run)
    const root = { y: FLOOR, upX: 0, upY: -1 }
    Object.assign(first, { x: foe.x - 3 * CELL, ...root })
    Object.assign(second, { x: foe.x + 3 * CELL, ...root })
    const stings = sendOut(run).flatMap((event) =>
      event.type === "foeHit" ? [event.damage] : [],
    )
    const { fireflyDamage } = run.stats
    // Once from flower to flower, and once on the way home.
    expect(stings).toEqual([2 * fireflyDamage, fireflyDamage])
  })

  it("fly faster with that pollen, too", () => {
    const run = witchIn(HALL, SWINGS)
    plant(run)
    play(run, { attack: true }, 1)
    playUntil(run, () => !isHome(run))
    const swarm = () => gardenOf(run).swarm!
    const speed = () =>
      Math.hypot(swarm().x - swarm().wasX, swarm().y - swarm().wasY)
    playUntil(run, () => speed() > 0)
    const before = speed()
    // They have left the flower, and are not yet with her.
    playUntil(run, () => swarm().stops.length === 0)
    play(run, {}, 1)
    expect(speed()).toBeGreaterThan(before * 1.1)
  })

  it("go from flower to flower in the order she planted them", () => {
    const run = witchIn(HALL, SWINGS)
    plant(run)
    plant(run, { up: true })
    const [first, second] = flowersOf(run)
    play(run, { attack: true }, 1)
    playUntil(run, () => !isHome(run))
    const swarm = () => gardenOf(run).swarm!
    expect(swarm().stops).toEqual([first.id, second.id])
    playUntil(run, () => swarm().stops.length === 1)
    expect(Math.abs(swarm().x - first.x)).toBeLessThan(CELL)
  })

  it("aren't there for the next swing until they are back", () => {
    const run = withFoes(NEAR, SWINGS)
    plant(run)
    play(run, { attack: true }, 1)
    playUntil(run, () => !isHome(run))
    const { swarm } = gardenOf(run)
    playUntil(run, ({ hero }) => hero.move === "free")
    play(run, { attack: true }, 6)
    expect(gardenOf(run).swarm).toBe(swarm)
  })

  it("go out again without a rest if a swing meets them", () => {
    const restAfter = (keys: Partial<Input>) => {
      const run = witchIn(HALL, SWINGS)
      plant(run)
      play(run, { attack: true }, 1)
      playUntil(run, () => !isHome(run))
      const isNear = ({ hero }: Run) => {
        const { stops, x } = gardenOf(run).swarm!
        return stops.length === 0 && Math.abs(x - hero.x) < CELL
      }
      playUntil(run, isNear)
      play(run, keys, 1)
      playUntil(run, isHome)
      return gardenOf(run).swarmRest
    }
    expect(restAfter({})).toBeGreaterThan(0)
    expect(restAfter({ attack: true })).toBe(0)
  })

  it("break the jars on their way", () => {
    const run = witchIn(HALL.replace("@......", "@...o.."), SWINGS)
    plant(run, { right: true })
    expect(sendOut(run).some(({ type }) => type === "propHit")).toBe(true)
  })
})

describe("a flower that is open", () => {
  /** A witch with a flower at her feet and a foe that is `away` from it. */
  const withFlower = (floor: string, keys: Partial<Input> = { down: true }) => {
    const run = withFoes(floor, SWINGS)
    plant(run, keys)
    return { run, flower: () => flowersOf(run)[0] }
  }
  const HERE = "#..............@.....c.........#"

  it("opens when fireflies come to it that have stung something", () => {
    const { run, flower } = withFlower("#..............@..c............#", {})
    flower().x = foesOf(run)[0].x + 3 * CELL
    expect(flower().isOpen).toBe(false)
    sendOut(run)
    expect(flower().isOpen).toBe(true)
  })

  it("stays shut if they have stung nothing", () => {
    const { run, flower } = withFlower("#c.............@...............#")
    sendOut(run)
    expect(flower().isOpen).toBe(false)
  })

  /** Fells the second foe, which stands right before her. */
  const fellOne = (run: Run) => {
    const [, foe] = foesOf(run)
    Object.assign(foe, { health: 1, x: run.hero.x + run.stats.reach / 2 })
    play(run, { attack: true }, 1)
    playUntil(run, () => foesOf(run).length === 1)
    play(run, {}, 1)
    return foe
  }

  it("grows where a foe falls", () => {
    const run = withFoes("#c.............@..c............#", SWINGS)
    const { x } = fellOne(run)
    playUntil(run, isRooted)
    const [flower] = flowersOf(run)
    expect(flower).toMatchObject({ isOpen: true, y: FLOOR })
    expect(Math.abs(flower.x - x)).toBeLessThan(CELL)
  })

  it("is the nearest of three once a foe falls, as there is no room for more", () => {
    const { run } = withFlower("#c.............@..c............#")
    plant(run, { left: true })
    plant(run)
    const all = [...flowersOf(run)]
    const [near, far, farthest] = all
    Object.assign(near, { x: run.hero.x + 3 * CELL })
    Object.assign(far, { x: 3 * CELL })
    Object.assign(farthest, { x: 28 * CELL })
    fellOne(run)
    expect(all.map(({ isOpen }) => isOpen)).toEqual([true, false, false])
    expect(flowersOf(run)).toEqual(all)
    expect(isRooted(run)).toBe(true)
  })

  it("holds the first foe that comes by for a while, and shuts", () => {
    const { run, flower } = withFlower(HERE)
    const [foe] = foesOf(run)
    flower().isOpen = true
    foe.x = flower().x + CELL / 2
    foe.mood = "idle"
    expect(tells(play(run, {}, 2), "catch")).toBe(true)
    const { x } = foe
    foe.vx = 12
    play(run, {}, 30)
    expect(foe.x).toBe(x)
    playUntil(run, () => flower().foe === null)
    expect(flower().isOpen).toBe(false)
    expect(foe.stunSteps).toBeLessThan(5)
  })

  it("stays open if its catch falls while it holds it", () => {
    const { run, flower } = withFlower(HERE)
    // For a first heir, no Candleback that falls spills its candle.
    run.gone = 0
    const [foe] = foesOf(run)
    foe.x = flower().x
    flower().isOpen = true
    playUntil(run, () => flower().foe === foe.id)
    foe.health = 1
    playUntil(run, () => foesOf(run).length === 0, { attack: true })
    expect(flower()).toMatchObject({ isOpen: true, foe: null })
  })

  it("sends its fireflies through the claws of the tollcrab as well", () => {
    const { run, flower } = withFlower(HERE.replace("c", "."), {})
    const boss = createFoe("tollcrab", 90, 24 * CELL, FLOOR)
    boss.y = FLOOR
    Object.assign(boss, { mood: "rest", attack: "toll" })
    foesOf(run).push(boss)
    const [body, ...claws] = boxesOf(boss)
    const claw = claws.toSorted((a, b) => a.left - b.left)[0]
    expect(claw.left).toBeLessThan(body.left)
    // The flower stands where only the claw is.
    boss.x += flower().x - claw.left - 5
    const { health } = boss
    expect(run.hero.x).toBeLessThan(flower().x)
    playUntil(run, () => gardenOf(run).swarm !== null, { attack: true })
    playUntil(run, () => gardenOf(run).swarm === null)
    expect(boss.health).toBeLessThan(health)
  })

  it("can't hold what is too heavy", () => {
    const { run, flower } = withFlower(HERE.replace("c", "."))
    const boss = createFoe("tollcrab", 90, 24 * CELL, FLOOR)
    foesOf(run).push(boss)
    flower().isOpen = true
    boss.x = flower().x
    play(run, {}, 3)
    expect(flower()).toMatchObject({ isOpen: true, foe: null })
  })

  describe("under somebody too heavy to be held", () => {
    /** An open hand, and a lord right over it that is at this. */
    const underLord = (mood: "windup" | "strike" | "rest") => {
      const { run, flower } = withFlower(HERE.replace("c", "."), {})
      const lord = createFoe("tollcrab", 90, flower().x, flower().y)
      // It doesn't fall in from above any more.
      const { y } = flower()
      Object.assign(lord, { y, mood, attack: "scuttle", moodSteps: 1 })
      foesOf(run).push(lord)
      flower().isOpen = true
      const { health } = lord
      const events = play(run, {}, 1)
      return { run, flower, lord, events, lost: health - lord.health }
    }

    it("slaps whoever attacks through it, once in each attack", () => {
      const { run, lord, events, lost } = underLord("strike")
      expect(tells(events, "slap")).toBe(true)
      expect(lost).toBeGreaterThan(0)
      const { health } = lord
      play(run, {}, 3)
      expect(lord.health).toBe(health)
    })

    it("stays open for what is thrown after the slap, until the attack is over", () => {
      const { run, flower, lord } = underLord("strike")
      expect(flower()).toMatchObject({ isOpen: true, foe: null })
      const goOn = () => play(run, {}, run.freeze + 2)
      setMood(lord, "rest")
      goOn()
      expect(flower().isOpen).toBe(true)
      setMood(lord, "idle")
      goOn()
      expect(flower().isOpen).toBe(false)
    })

    it("slaps hard, through what guards it", () => {
      const { run, lost } = underLord("strike")
      expect(lost).toBeCloseTo(strengthOfLight(run, true, 1) * SLAP_PART)
    })

    it("stops who can be stopped in it", () => {
      const run = inFight(1, "foxglove")
      const bellows = begin(run, "huffkin", "barge", 24 * CELL)
      Object.assign(run.hero, { x: 3 * CELL, safeSteps: 1e6 })
      const { x, y } = bellows
      const place = { x: x - 4 * CELL, y, upX: 0, upY: -1 }
      const holds = { foe: null, holdSteps: 0, holdX: 0, holdY: 0 }
      const flower = { id: 1, steps: 9, isOpen: true, ...place, ...holds }
      gardenOf(run).flowers.push(flower)
      play(run, {}, 200, () => bellows.attack === "flat")
      expect([bellows.mood, bellows.attack]).toEqual(["rest", "flat"])
    })

    it("waits for the attack", () => {
      for (const mood of ["windup", "rest"] as const) {
        const { flower, lost } = underLord(mood)
        expect(lost).toBe(0)
        expect(flower().isOpen).toBe(true)
      }
    })
  })

  it("catches a shot, and shuts", () => {
    const run = witchIn(HALL, SWINGS)
    plant(run)
    const [flower] = flowersOf(run)
    flower.isOpen = true
    const { health } = run.hero
    const from = { x: flower.x + 4 * CELL, y: FLOOR - 30, vx: -12, vy: 0 }
    launch(run, { look: "wave", size: 40, damage: 9, gravity: 0, ...from })
    playUntil(run, () => run.shots.length === 0)
    expect(run.hero.health).toBe(health)
    expect(flower.isOpen).toBe(false)
  })

  it("lets go by what no hand could stop", () => {
    const run = witchIn(HALL, SWINGS)
    plant(run)
    const [flower] = flowersOf(run)
    flower.isOpen = true
    const from = { x: flower.x, y: FLOOR - 30, vx: 0, vy: 0 }
    launch(run, { look: "bell", size: 40, damage: 9, gravity: 0, ...from })
    play(run, {}, 3)
    expect(run.shots).toHaveLength(1)
    expect(flower.isOpen).toBe(true)
  })

  it("is opened by a seed that lands on it", () => {
    const { run, flower } = withFlower("#..............@...............#")
    const { id } = flower()
    plant(run, { down: true })
    expect(flowersOf(run)).toMatchObject([{ id, isOpen: true }])
  })
})

/** Holds the key until she has changed places, or for this long. */
const swap = (run: Run, keys: Partial<Input> = {}) => {
  const events = play(run, { ...keys, spell: true }, 30, () =>
    run.events.some((event) => event.type === "knack" && event.what === "swap"),
  )
  expect(tells(events, "swap")).toBe(true)
  return events
}

describe("a key that is held", () => {
  it("changes her place with that of a flower", () => {
    const run = witchIn(HALL)
    const { x } = run.hero
    plant(run)
    const [{ x: there }] = flowersOf(run)
    swap(run)
    expect(run.hero).toMatchObject({ x: there, y: FLOOR })
    playUntil(run, isRooted)
    expect(flowersOf(run)).toMatchObject([{ x, y: FLOOR }])
  })

  it("picks the flower that lies the way she looks, or that is held", () => {
    const swappedBy = (keys: Partial<Input>) => {
      const run = witchIn(HALL)
      plant(run)
      plant(run, { up: true })
      const { x } = run.hero
      const [ahead, above] = flowersOf(run)
      swap(run, keys)
      expect(run.hero.x === ahead.x || run.hero.x === x).toBe(true)
      return run.hero.y < FLOOR ? above.id : ahead.id
    }
    expect(swappedBy({})).toBe(1)
    expect(swappedBy({ up: true })).toBe(2)
  })

  it("leaves an open hand where she was, which catches who is after her", () => {
    const run = withFoes("#..............@...c...........#")
    plant(run)
    const { x } = run.hero
    const [{ isOpen }] = flowersOf(run)
    expect(isOpen).toBe(false)
    const [foe] = foesOf(run)
    swap(run)
    playUntil(run, isRooted)
    expect(flowersOf(run)).toMatchObject([{ x, isOpen: true }])
    foe.x = x
    play(run, {}, 2)
    expect(flowersOf(run)[0].foe).toBe(foe.id)
  })

  it("draws the fireflies after her, through what is between", () => {
    const run = withFoes("#..............@....c..........#")
    plant(run)
    const flower = flowersOf(run)[0]
    flower.x = foesOf(run)[0].x + 3 * CELL
    const events = [...swap(run), ...playUntil(run, isHome)]
    expect(stungIn(events, foesOf(run)[0].id)).toBe(1)
  })

  it("puts her clear of walls and floors, wherever the flower grows", () => {
    for (const root of [
      { x: 31 * CELL, y: 11.8 * CELL, upX: -1, upY: 0 },
      { x: CELL, y: 1.2 * CELL, upX: 1, upY: 0 },
      { x: 1.1 * CELL, y: CELL, upX: 0, upY: 1 },
      { x: 30.9 * CELL, y: FLOOR, upX: 0, upY: -1 },
    ]) {
      const run = witchIn(HALL)
      plant(run)
      Object.assign(flowersOf(run)[0], root)
      swap(run)
      const { left, right, top, bottom } = boxOf(run.hero)
      expect(left).toBeGreaterThanOrEqual(CELL)
      expect(right).toBeLessThanOrEqual(31 * CELL)
      expect(top).toBeGreaterThanOrEqual(CELL)
      expect(bottom).toBeLessThanOrEqual(FLOOR)
      expect(Math.hypot(run.hero.x - root.x, run.hero.y - root.y)).toBeLessThan(
        4 * CELL,
      )
    }
  })

  it("keeps her head out of a ceiling that slants beside the flower", () => {
    const run = witchIn(ATTIC)
    plant(run)
    const [flower] = flowersOf(run)
    for (let aside = 0; aside <= CELL; aside += 2) {
      Object.assign(flower, { x: 16 * CELL + aside, y: 2 * CELL, upY: 1 })
      gardenOf(run).flowers = [flower]
      playUntil(run, () => gardenOf(run).swapRest === 0)
      swap(run)
      const { grid } = run.rooms[run.at]
      const { left, right, top } = boxOf(run.hero)
      for (const x of [left, right]) {
        expect(isStoneAt(grid, x, top + 1)).toBe(false)
      }
    }
  })

  it("does nothing if there is no flower, and throws no seed late", () => {
    const run = witchIn(HALL)
    const { x } = run.hero
    play(run, { spell: true }, 30)
    expect(run.hero.x).toBe(x)
    // It was thrown at once: there was nothing to wait for.
    expect(flowersOf(run).length + gardenOf(run).seeds.length).toBe(1)
    play(run, {}, 30)
    expect(flowersOf(run)).toHaveLength(1)
  })
})

describe("her other moves", () => {
  it("bounces off a flower, higher than off a foe, and sends the fireflies", () => {
    const run = witchIn(HALL)
    plant(run)
    const [flower] = flowersOf(run)
    Object.assign(run.hero, { x: flower.x, y: FLOOR - 4 * CELL })
    run.hero.isGrounded = false
    playUntil(run, () => run.hero.vy < -run.stats.bounce, {
      down: true,
      attack: true,
    })
    expect(run.hero.move).toBe("free")
    expect(isHome(run)).toBe(false)
  })

  it("opens a flower that she dashes through", () => {
    const run = witchIn(HALL, { dashes: 1 })
    plant(run)
    playUntil(run, () => flowersOf(run)[0].isOpen, { dash: true }, 60)
  })
})
