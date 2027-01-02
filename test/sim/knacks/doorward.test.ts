import { standIn } from "@/test/sim/standIn"
import { takeUp } from "../weapons/wield"
import { describe, expect, it } from "vitest"
import { isClear } from "@/src/sim/body"
import { enterRoom } from "@/src/sim/doors"
import type { DoorwardKnack } from "@/src/sim/heroes/knacks/door/door"
import { CREAK_STEPS, SLAM_REACH } from "@/src/sim/heroes/knacks/door/slam"
import { MOST_TURNS } from "@/src/sim/heroes/knacks/door/wind"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { statsOf } from "@/src/sim/heirs"
import { heroes } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import { launch, type ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { putMightIn } from "@/src/sim/strength"
import { upgrades } from "@/src/sim/upgrades"
import { play, playUntil, runIn } from "../play"
import { foesOf, isFree, knacksIn } from "../look"

const doorOf = (run: Run) => (run.hero.knack as DoorwardKnack).door

/** Foes that only stand there, and a hero with a door to set down. */
const facing = (
  floor = "#..@.c...........#",
  above = `#${".".repeat(16)}#`,
) => {
  const run = runIn(
    `
##################
#................#
${above}
#................#
#................#
${floor}
##################
`,
    {
      heir: { name: "Wren", hero: "doorward", quirk: "storyteller" },
      stats: { ...heroes.doorward.stats, doorDamage: 10 },
    },
  )
  run.hero.safeSteps = 10_000
  for (const foe of foesOf(run)) {
    foe.health = 1000
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  return run
}
const press = (run: Run) => {
  playUntil(run, ({ hero, freeze }) => hero.spellRest === 0 && freeze === 0)
  return play(run, { spell: true }, 1)
}
/** He turns his key in the air, and far away the door bangs. */
const slam = (run: Run) => [
  ...play(run, { attack: true }, 1),
  ...playUntil(run, () => doorOf(run)?.slam === null && run.freeze === 0),
]

describe("a door that is carried along", () => {
  it("is set down where its bearer is, and stays there", () => {
    const run = facing("#......@.........#")
    const { x, y } = run.hero
    expect(doorOf(run)).toBe(null)
    press(run)
    play(run, { right: true }, 30)
    expect(doorOf(run)).toMatchObject({ x, y })
    expect(run.hero.x).toBeGreaterThan(x)
  })

  it("hangs in the air if it is set down there", () => {
    const run = facing("#......@.........#")
    play(run, { jump: true }, 15)
    play(run, { jump: true, spell: true }, 1)
    const door = doorOf(run)
    expect(door?.y).toBeLessThan(run.hero.y + run.hero.height)
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(doorOf(run)).toEqual(door)
    expect(doorOf(run)?.y).toBeLessThan(run.hero.y)
  })

  it("leaves him nothing to strike with, but quick feet", () => {
    const run = facing()
    const { speed } = run.stats
    const [foe] = foesOf(run)
    press(run)
    play(run, { left: true }, 20)
    foe.x = run.hero.x + 60
    const { swings } = run.hero
    const { x } = run.hero
    play(run, { attack: true, right: true }, 1)
    play(run, { right: true }, 4)
    // He doesn't stand still for it either.
    expect(run.hero.x).toBeGreaterThan(x)
    expect(run.hero.swings).toBe(swings)
    expect(run.hero.move).toBe("free")
    expect(run.stats.speed).toBeGreaterThan(speed)
    playUntil(run, ({ hero }) => hero.spellRest === 0)
    press(run)
    expect(run.stats.speed).toBeCloseTo(speed)
  })

  describe("slams from afar", () => {
    /** The door stands in the middle, and he is far away at the wall. */
    const away = (floor?: string) => {
      const run = facing(floor ?? "#......@..c......#")
      press(run)
      run.hero.x = 2 * CELL
      return run
    }
    it("whoever is near it, to both sides and away from it", () => {
      const run = away("#......@..cc.....#")
      const door = doorOf(run)!
      const [left, right] = foesOf(run)
      left.x = door.x - 80
      right.x = door.x + 80
      slam(run)
      play(run, {}, 15)
      expect(left.health).toBeLessThan(1000)
      expect(right.health).toBeLessThan(1000)
      expect(left.x).toBeLessThan(door.x - 80)
      expect(right.x).toBeGreaterThan(door.x + 80)
    })

    it("and nobody who is not", () => {
      const run = away()
      const [foe] = foesOf(run)
      foe.x = doorOf(run)!.x + SLAM_REACH + foe.width
      slam(run)
      expect(foe.health).toBe(1000)
    })

    it("after it has creaked for a while, so that they can be led there", () => {
      const run = away()
      const [foe] = foesOf(run)
      foe.x = doorOf(run)!.x + 80
      expect(knacksIn(play(run, { attack: true }, 1))).toEqual(["creak"])
      const from = run.step
      playUntil(run, () => foe.health < 1000)
      expect(run.step - from).toBeGreaterThan(8)
    })

    it("much harder than he swings it, as one has to lead them there", () => {
      const lost = (strikes: (run: Run) => void) => {
        const run = facing("#..@.c...........#")
        run.stats.doorDamage = heroes.doorward.stats.doorDamage
        strikes(run)
        return 1000 - foesOf(run)[0].health
      }
      const swung = lost((run) => play(run, { attack: true }, 20))
      const slammed = lost((run) => {
        press(run)
        slam(run)
      })
      expect(swung).toBeGreaterThan(0)
      expect(slammed).toBeGreaterThan(1.5 * swung)
    })

    it("only when it is done with the last time", () => {
      const run = away()
      const heard = Array.from({ length: 50 }, (_, i) =>
        knacksIn(play(run, { attack: i % 2 === 0 }, 1)),
      ).flat()
      expect(heard.filter((what) => what === "slam").length).toBeLessThan(3)
    })

    it("in the air too", () => {
      const run = away()
      play(run, { jump: true }, 8)
      play(run, { jump: true, attack: true }, 1)
      expect(run.hero.move).toBe("free")
      expect(doorOf(run)?.slam).not.toBe(null)
    })

    it("or has it under his feet in the air, and comes down on it", () => {
      const run = away()
      const { speed } = heroes.doorward.stats
      const [foe] = foesOf(run)
      play(run, { jump: true }, 12)
      foe.x = run.hero.x
      const events = play(run, { down: true, attack: true }, 1)
      expect(run.hero.move).toBe("plunge")
      expect(knacksIn(events)).toContain("under")
      expect(doorOf(run)).toBe(null)
      expect(run.stats.speed).toBeCloseTo(speed)
      playUntil(run, () => foe.health < 1000)
      expect(foe.health).toBeLessThan(1000)
    })

    it("but on the ground he only slams it, whatever else he holds", () => {
      const run = away()
      play(run, { down: true, attack: true }, 1)
      expect(doorOf(run)?.slam).not.toBe(null)
    })

    it("but not once he has it in his hands again", () => {
      const run = away()
      const [foe] = foesOf(run)
      const { x } = doorOf(run)!
      playUntil(run, ({ hero }) => hero.spellRest === 0)
      play(run, { attack: true }, 1)
      const events = play(run, { spell: true }, 1)
      expect(knacksIn(events)).toContain("burst 0")
      foe.x = x + 80
      const { health } = foe
      expect(knacksIn(play(run, {}, 40))).not.toContain("slam")
      expect(foe.health).toBe(health)
    })
  })

  describe("comes when it is called, for as long as he holds the key", () => {
    /** The door stands far to the right, and he at the wall on the left. */
    const called = (floor = "#............@..c#", steps = 200) => {
      const run = facing(floor)
      press(run)
      run.hero.x = 2 * CELL
      const door = doorOf(run)!
      const before = door.x
      const events = play(run, { attack: true }, steps)
      return { run, door, before, events }
    }

    it("up to him, and stands there", () => {
      const { run, door, events } = called()
      expect(knacksIn(events)).toContain("come")
      expect(Math.abs(door.x - run.hero.x)).toBeLessThan(CELL)
      const { x } = door
      play(run, {}, 30)
      expect(door.x).toBe(x)
    })

    it("but only after it has slammed, and not at a mere tap", () => {
      const { door, before } = called(undefined, 3)
      expect(door.x).toBe(before)
      const { door: other, before: from } = called(undefined, CREAK_STEPS)
      expect(other.x).toBe(from)
    })

    it("and stops where it is once he lets go", () => {
      const { run, door, before } = called(undefined, CREAK_STEPS + 15)
      expect(door.x).toBeLessThan(before)
      play(run, {}, 2)
      const { x } = door
      expect(x).toBeGreaterThan(run.hero.x + CELL)
      play(run, {}, 30)
      expect(door.x).toBe(x)
    })

    it("over whoever is in its way, once, which winds it up", () => {
      const run = facing("#..c.........@...#")
      press(run)
      run.hero.x = 2 * CELL
      const [foe] = foesOf(run)
      foe.x = doorOf(run)!.x - SLAM_REACH - foe.width * 2
      const events = play(run, { attack: true }, 60)
      expect(events.filter(({ type }) => type === "foeHit")).toHaveLength(1)
      expect(doorOf(run)?.turns).toBe(1)
    })

    it("and whoever its open leaves brush against", () => {
      const run = facing("#..c.........@...#")
      press(run)
      const [foe] = foesOf(run)
      const door = doorOf(run)!
      // Just past the far end of its way, where only a leaf gets.
      run.hero.x = 6 * CELL
      foe.x = run.hero.x - 60 - foe.width / 2
      expect(door.x - foe.x).toBeGreaterThan(SLAM_REACH + foe.width)
      play(run, { attack: true }, 60)
      expect(foe.health).toBeLessThan(1000)
    })

    it("but doesn't hit those whom it has just slammed", () => {
      const run = facing("#..c.........@...#")
      press(run)
      run.hero.x = 2 * CELL
      const [foe] = foesOf(run)
      foe.x = doorOf(run)!.x - 60
      const events = play(run, { attack: true }, 60)
      expect(events.filter(({ type }) => type === "foeHit")).toHaveLength(1)
    })

    it("not while he is hurt", () => {
      const { run, door } = called(undefined, CREAK_STEPS + 12)
      run.hero.safeSteps = 0
      hurtHero(run, 1, 0)
      play(run, { attack: true }, 12)
      const { x } = door
      play(run, { attack: true }, 20)
      expect(door.x).toBe(x)
    })

    it("through walls, but never stops in one", () => {
      const run = facing("#......@..#......#")
      press(run)
      const { x } = run.hero
      run.hero.x = 15 * CELL
      const door = doorOf(run)!
      const inWall = () => Math.abs(door.x - 10.5 * CELL) < CELL / 2
      playUntil(run, inWall, { attack: true })
      play(run, {}, 30)
      expect(inWall()).toBe(false)
      expect(door.x).toBeGreaterThan(x)
      press(run)
      expect(
        isStoneAt(run.rooms[run.at].grid, run.hero.x, run.hero.y - 1),
      ).toBe(false)
    })

    it("and lets him out beside one, if he can't wait until it is through", () => {
      const run = facing("#......@..#......#")
      press(run)
      run.hero.x = 15 * CELL
      const door = doorOf(run)!
      const inWall = () => Math.abs(door.x - 10.5 * CELL) < CELL / 2
      playUntil(run, inWall, { attack: true })
      play(run, { attack: true, spell: true }, 1)
      expect(doorOf(run)).toBe(null)
      expect(isClear(run.hero, run.rooms[run.at].grid)).toBe(true)
    })
  })

  describe("slams back what is thrown at it", () => {
    const throwAt = (look: ShotLook, aside: number) => {
      const run = facing("#..c...@.........#")
      foesOf(run).forEach(standIn)
      press(run)
      const { x, y } = doorOf(run)!
      run.hero.x = 15 * CELL
      play(run, { attack: true }, CREAK_STEPS - 1)
      const shot = { look, size: 20, damage: 9, gravity: 0, vx: 1, vy: 0 }
      launch(run, { ...shot, x: x + aside, y: y - 60 })
      const events = play(run, {}, 3)
      return { run, events }
    }

    it("though it is beside it, and it is his then", () => {
      for (const look of ["blot", "honk", "seed"] as const) {
        const { run, events } = throwAt(look, -110)
        expect(run.shots.map(({ isFriendly }) => isFriendly)).toEqual([true])
        expect(knacksIn(events)).toContain("return")
      }
    })

    it("but not what is out of its reach", () => {
      const { run } = throwAt("blot", -SLAM_REACH - 60)
      expect(run.shots.map(({ isFriendly }) => !!isFriendly)).toEqual([false])
    })
  })

  it("weighs him down: he jumps higher and turns sooner without it", () => {
    const jump = (isSetDown: boolean) => {
      const run = facing(
        `${"#................#\n".repeat(4)}#......@.........#`,
      )
      if (isSetDown) press(run)
      const { y } = run.hero
      play(run, { jump: true, right: true }, 12)
      const speed = run.hero.vx
      play(run, { jump: true, left: true }, 4)
      const turned = speed - run.hero.vx
      playUntil(run, ({ hero }) => hero.vy >= 0, { jump: true })
      return { high: y - run.hero.y, turned }
    }
    expect(jump(true).high).toBeGreaterThan(jump(false).high)
    expect(jump(true).turned).toBeGreaterThan(jump(false).turned)
  })

  it("takes a part of what hits him as he swings it, and holds him up", () => {
    const lostBy = (isSetDown: boolean) => {
      const run = facing("#......@.........#")
      if (isSetDown) press(run)
      play(run, { attack: true }, 2)
      const { health } = run.hero
      run.hero.safeSteps = 0
      hurtHero(run, 10, run.hero.x + 1)
      return { lost: health - run.hero.health, move: run.hero.move }
    }
    expect(lostBy(false).lost).toBeLessThan(lostBy(true).lost)
    expect(lostBy(false).move).toBe("swing")
    expect(lostBy(true).move).toBe("hurt")
  })

  describe("lets its bearer out again", () => {
    it("wherever it stands, and is in his hands then", () => {
      const run = facing("#..@.............#")
      const { x, y } = run.hero
      press(run)
      play(run, { right: true }, 60)
      const events = press(run)
      expect(knacksIn(events)).toContain("burst 0")
      expect(run.hero).toMatchObject({ x, wasX: x })
      expect(run.hero.y).toBeLessThanOrEqual(y)
      expect(doorOf(run)).toBe(null)
    })

    it("and throws back what is near it, to both sides", () => {
      const run = facing("#......c.@.c.....#")
      const [left, right] = foesOf(run)
      const before = [left.x, right.x]
      press(run)
      press(run)
      play(run, {}, 30)
      expect(left.x).toBeLessThan(before[0])
      expect(right.x).toBeGreaterThan(before[1])
      expect(left.health).toBeLessThan(1000)
      expect(right.health).toBeLessThan(1000)
    })

    it("harder and wider for each slam that has hit", () => {
      const burst = (hits: number) => {
        const run = facing()
        const [foe] = foesOf(run)
        press(run)
        for (let i = 0; i < hits; i += 1) {
          foe.x = doorOf(run)!.x + 100
          slam(run)
        }
        expect(doorOf(run)?.turns).toBe(hits)
        foe.x = run.hero.x + 100
        const { health } = foe
        press(run)
        play(run, {}, 5)
        return health - foe.health
      }
      expect(burst(3)).toBeGreaterThan(burst(1))
      expect(burst(1)).toBeGreaterThan(burst(0))
    })

    it("and nothing hurts him as he does, if it was wound up", () => {
      const isSafe = (hits: number) => {
        const run = facing()
        const [foe] = foesOf(run)
        press(run)
        for (let i = 0; i < hits; i += 1) {
          foe.x = doorOf(run)!.x + 100
          slam(run)
        }
        run.hero.safeSteps = 0
        press(run)
        return run.hero.safeSteps > 0
      }
      expect(isSafe(1)).toBe(true)
      expect(isSafe(0)).toBe(false)
    })

    it("and it sticks for a while, so that nobody only goes in and out", () => {
      const run = facing("#......@.........#")
      const { length } = knacksIn(
        Array.from({ length: 120 }, (_, i) =>
          play(run, { spell: i % 2 === 0 }, 1),
        ).flat(),
      ).filter((what) => what.startsWith("burst"))
      expect(length).toBeLessThanOrEqual(2)
      expect(length).toBeGreaterThan(0)
    })

    it("through any ward, but only when it is wound up all the way", () => {
      const burstAt = (turns: number) => {
        const run = facing()
        const [foe] = foesOf(run)
        press(run)
        doorOf(run)!.turns = turns
        foe.x = run.hero.x + 100
        foe.isWarded = true
        press(run)
        return foe.health
      }
      expect(burstAt(MOST_TURNS - 1)).toBe(1000)
      expect(burstAt(MOST_TURNS)).toBeLessThan(1000)
    })

    it("but not while a blow throws him about", () => {
      const run = facing("#......@.........#")
      press(run)
      run.hero.safeSteps = 0
      hurtHero(run, 1, 0)
      playUntil(run, ({ freeze }) => freeze === 0)
      play(run, { spell: true }, 1)
      expect(doorOf(run)).not.toBe(null)
    })
  })

  it("stops what is thrown at it, but not what is on his side", () => {
    const run = facing("#......@.........#")
    press(run)
    const { x, y } = run.hero
    play(run, { left: true }, 20)
    const throwIt = (isFriendly: boolean) => {
      const at = { x: x + 200, y: y - 60, vx: -10, vy: 0 }
      const shot = { look: "blot", size: 20, damage: 9, gravity: 0 } as const
      launch(run, { ...shot, ...at, isFriendly })
      return play(run, {}, 25)
    }
    expect(knacksIn(throwIt(false))).toContain("knock")
    expect(run.shots).toHaveLength(0)
    expect(knacksIn(throwIt(true))).not.toContain("knock")
  })

  it("keeps out noise and draughts, which no blade stops", () => {
    for (const look of ["groan", "gust", "hoot", "wave"] as const) {
      const run = facing("#......@.........#")
      press(run)
      const { x, y } = doorOf(run)!
      run.hero.x = x - 3 * CELL
      const at = { x: x + 3 * CELL, y, vx: -10, vy: 0 }
      launch(run, { look, size: 30, damage: 5, gravity: 0, ...at })
      const events = play(run, {}, 40)
      expect(run.shots, look).toHaveLength(0)
      expect(knacksIn(events), look).toContain("knock")
    }
  })

  it("but not what is too heavy for a door", () => {
    const run = facing("#......@.........#")
    press(run)
    const { x, y } = doorOf(run)!
    const at = { x: x + 3 * CELL, y: y - 20, vx: -10, vy: 0 }
    launch(run, { look: "masonry", size: 30, damage: 5, gravity: 0, ...at })
    play(run, {}, 40)
    expect(run.shots[0]?.x).toBeLessThan(x)
  })

  it("tells of each turn, and when it is wound up all the way", () => {
    const run = facing()
    press(run)
    const heard: string[] = []
    for (let i = 0; i < MOST_TURNS + 1; i += 1) {
      foesOf(run)[0].x = doorOf(run)!.x + 100
      heard.push(...knacksIn(slam(run)))
    }
    expect(heard.filter((what) => what.startsWith("turn"))).toEqual(
      Array.from({ length: MOST_TURNS }, (_, i) => `turn ${i + 1}`),
    )
  })

  it("springs back by one turn when its bearer is hurt", () => {
    const run = facing()
    press(run)
    doorOf(run)!.turns = 2
    run.hero.safeSteps = 0
    hurtHero(run, 1, 0)
    playUntil(run, ({ freeze }) => freeze === 0)
    const events = play(run, {}, 1)
    expect(doorOf(run)?.turns).toBe(1)
    expect(knacksIn(events).join()).not.toContain("unwind 0")
  })

  it("comes along into the next room", () => {
    const run = facing()
    const { damage } = run.stats
    press(run)
    enterRoom(run, run.castle.boss, 0)
    expect(doorOf(run)).toBe(null)
    expect(run.stats.damage).toBe(damage)
  })

  describe("in his hands", () => {
    it("lets in whoever it is swung at, and out behind him", () => {
      const run = facing()
      const foe = standIn(foesOf(run)[0])
      foe.x = run.hero.x + 100
      const events = play(run, { attack: true }, 25)
      expect(knacksIn(events)).toContain("let in")
      expect(foe.x).toBeLessThan(run.hero.x)
      expect(foe.health).toBeLessThan(1000)
    })

    it("throws them at those who stand behind him", () => {
      const run = facing("#..c...@.c.......#")
      const [behind, ahead] = foesOf(run)
      ahead.x = run.hero.x + 100
      behind.x = run.hero.x - 230
      play(run, { attack: true }, 40)
      expect(ahead.health).toBeLessThan(1000)
      expect(behind.health).toBeLessThan(1000)
    })

    it("doesn't do so where there is a wall behind him", () => {
      const run = facing("#@.c.............#")
      const [foe] = foesOf(run)
      run.hero.x = CELL + run.hero.width / 2 + 1
      foe.x = run.hero.x + 100
      play(run, { attack: true }, 25)
      expect(foe.x).toBeGreaterThan(run.hero.x)
      expect(foe.health).toBeLessThan(1000)
    })

    it("nor where it would come out with its middle in a shelf of stone", () => {
      const run = facing("#......@.c.......#", "#..#####.........#")
      const [foe] = foesOf(run)
      Object.assign(foe, { width: 2 * CELL, height: 4 * CELL - 4 })
      foe.x = run.hero.x + 100
      play(run, { attack: true }, 25)
      expect(foe.x).toBeGreaterThan(run.hero.x)
      expect(foe.health).toBeLessThan(1000)
    })

    it("has no room for what is heavy", () => {
      const run = facing("#......@.X.......#")
      const [boss] = foesOf(run)
      boss.x = run.hero.x + 170
      play(run, { attack: true }, 25)
      expect(boss.x).toBeGreaterThan(run.hero.x)
    })

    it("lets shots through, which are his from then on", () => {
      const run = facing("#......@.........#")
      play(run, { attack: true }, run.stats.windup)
      const at = { x: run.hero.x + 90, y: run.hero.y - 60, vx: -8, vy: 0 }
      launch(run, { look: "blot", size: 20, damage: 9, gravity: 0, ...at })
      play(run, {}, 14)
      expect(run.shots.map(({ isFriendly }) => isFriendly)).toEqual([true])
      expect(run.shots[0].x).toBeLessThan(run.hero.x)
    })

    const hitFrom = (run: Run, aside: number) => {
      const { health } = run.hero
      run.hero.safeSteps = 0
      const foe = createFoe("candleback", 60, run.hero.x + aside, run.hero.y)
      hurtHero(run, 9, foe.x, { foe })
      return health - run.hero.health
    }

    it("keeps his back from harm, but not his front", () => {
      expect(hitFrom(facing("#......@.........#"), -50)).toBe(0)
      expect(hitFrom(facing("#......@.........#"), 50)).toBeGreaterThan(0)
    })

    it("doesn't keep his back while he swings it", () => {
      const run = facing("#......@.........#")
      play(run, { attack: true }, run.stats.windup)
      expect(run.hero.move).toBe("swing")
      expect(hitFrom(run, -50)).toBeGreaterThan(0)
    })

    it("doesn't keep it any more once it is set down", () => {
      const run = facing("#......@.........#")
      press(run)
      expect(hitFrom(run, -50)).toBeGreaterThan(0)
    })

    it("is a sledge for as long as he holds the key of a dash", () => {
      const wayFor = (steps: number) => {
        const run = facing("#@...............#")
        const { x } = run.hero
        play(run, { dash: true }, steps)
        play(run, {}, 60)
        expect(isFree(run)).toBe(true)
        return run.hero.x - x
      }
      expect(wayFor(40)).toBeGreaterThan(wayFor(2) * 1.8)
    })

    it("bowls over those in its way", () => {
      const run = facing("#@...c...........#")
      const [foe] = foesOf(run)
      const events = play(run, { dash: true }, 40)
      expect(knacksIn(events)).toContain("bowl")
      expect(foe.health).toBeLessThan(1000)
      expect(run.hero.x).toBeGreaterThan(5 * CELL)
    })

    it("stops at who is heavy", () => {
      const run = facing("#@.....X.........#")
      const [boss] = foesOf(run)
      const { x } = boss
      play(run, { dash: true }, 60)
      expect(run.hero.x).toBeLessThan(x)
      expect(run.hero.move).not.toBe("knack")
    })

    it("can be jumped off", () => {
      const run = facing("#@...............#")
      play(run, { dash: true }, 16)
      play(run, { dash: true, jump: true }, 3)
      expect(run.hero.isGrounded).toBe(false)
      expect(run.hero.move).toBe("free")
      expect(run.hero.vx).toBeGreaterThan(run.stats.speed)
    })
  })

  it("weighs him down, and he dashes twice without it", () => {
    const run = facing("#......@.........#")
    const { weight, dashes } = run.stats
    press(run)
    expect(run.stats.weight).toBeLessThan(weight)
    expect(run.stats.dashes).toBeGreaterThan(dashes)
  })

  describe("with another weapon", () => {
    const heir = {
      name: "Wren",
      hero: "doorward",
      quirk: "storyteller",
    } as const
    const own = statsOf(heir, {})
    const found = statsOf(heir, {}, { weapon: "clapper" })
    const take = (run: Run) => takeUp(run, "clapper")
    const start = () => {
      const run = facing("#......@.........#")
      Object.assign(run.stats, own)
      return run
    }

    it("leaves that as it is, and only makes him quicker", () => {
      const run = start()
      take(run)
      press(run)
      const { damage, push, reach, windup, active, recovery } = found
      const same = { damage, push, reach, windup, active, recovery }
      expect(run.stats).toMatchObject(same)
      expect(run.stats.speed).toBeGreaterThan(found.speed)
      press(run)
      expect(run.stats).toEqual(found)
    })

    it("still only calls it while he is out", () => {
      const run = start()
      take(run)
      press(run)
      const { swings } = run.hero
      const events = play(run, { attack: true }, 1)
      expect(knacksIn(events)).toContain("creak")
      expect(run.hero.swings).toBe(swings)
    })
  })

  it("is wound up once by all that it hits at once", () => {
    const run = facing("#..@.cc..........#")
    press(run)
    for (const foe of foesOf(run)) foe.x = doorOf(run)!.x + 80
    slam(run)
    expect(doorOf(run)?.turns).toBe(1)
  })

  it("slams harder with a whetstone", () => {
    const { stats } = facing()
    const { doorDamage } = stats
    upgrades.whetstone.change?.(stats, 1)
    putMightIn(stats)
    expect(stats.doorDamage).toBeGreaterThan(doorDamage)
  })
})
