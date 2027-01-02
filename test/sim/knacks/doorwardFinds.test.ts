import { describe, expect, it } from "vitest"
import { type FindName, findNames, findOf } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { canTurnUp } from "@/src/sim/finds/spellbook"
import { isClear } from "@/src/sim/body"
import { createRoom } from "@/src/sim/room"
import { readPicture } from "@/src/sim/rooms/template"
import { enterRoom } from "@/src/sim/doors"
import type { DoorwardKnack } from "@/src/sim/heroes/knacks/door/door"
import { HATCH_HALF } from "@/src/sim/heroes/knacks/door/hatch"
import { SLAM_REACH } from "@/src/sim/heroes/knacks/door/slam"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import { draw, type Keeper, seedRandom } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"
import { foesOf, knacksIn } from "../look"
import { standIn } from "@/test/sim/standIn"

const HEALTH = 1000
const stateOf = (run: Run) => run.hero.knack as DoorwardKnack
const doorOf = (run: Run) => stateOf(run).door

/** Foes that only stand there, a door in the middle, and him far away at the wall. */
const away = (
  find: FindName | null,
  floor = "#.........@.c............#",
  above = `#${".".repeat(floor.length - 2)}#`,
) => {
  const wide = floor.length
  const air = `#${".".repeat(wide - 2)}#\n`
  const run = runIn(
    `\n${"#".repeat(wide)}\n${air.repeat(6)}${above}\n${air}${floor}\n${"#".repeat(wide)}\n`,
    {
      heir: { name: "Wren", hero: "doorward", quirk: "storyteller" },
      stats: { ...heroes.doorward.stats, doorDamage: 10 },
    },
  )
  if (find) giveFind(run, find)
  run.hero.safeSteps = 10_000
  for (const foe of foesOf(run)) {
    Object.assign(foe, { health: HEALTH, mood: "rest", moodSteps: -10_000 })
  }
  play(run, { spell: true }, 1)
  run.hero.x = 2 * CELL
  playUntil(run, ({ hero }) => hero.spellRest === 0)
  return run
}
const isDone = (run: Run) => !doorOf(run)?.slam && run.freeze === 0
const slam = (run: Run, holds = false) => [
  ...play(run, { attack: true }, 1),
  ...playUntil(run, isDone, { attack: holds }),
]
const burst = (run: Run) => {
  playUntil(run, ({ hero, freeze }) => hero.spellRest === 0 && freeze === 0)
  return play(run, { spell: true }, 1)
}
const putBeside = (run: Run, aside: number) => {
  const foe = standIn(foesOf(run)[0])
  foe.x = doorOf(run)!.x + aside
  return foe
}

const OWN = findNames.filter((name) => findOf(name).hero === "doorward")

describe("the finds of the doorward", () => {
  it("are offered to him, and to nobody else", () => {
    expect(OWN).toHaveLength(3)
    const own = away(null)
    const other = runIn("####\n#@.#\n####")
    for (const name of OWN) {
      expect(canTurnUp(own, name)).toBe(true)
      expect(canTurnUp(other, name)).toBe(false)
    }
  })

  it("are offered until he has one, as he has only one door", () => {
    const run = away(OWN[0])
    expect(OWN.some((name) => canTurnUp(run, name))).toBe(false)
  })

  it("do nothing for him who has none", () => {
    const run = away(null)
    const foe = putBeside(run, 60)
    slam(run)
    expect(foe.heldSteps).toBe(0)
    expect(foe.x).toBeGreaterThan(doorOf(run)!.x + 60)
  })
})

describe("the cellar hatch", () => {
  const highest = (find: FindName | null) => {
    const run = away(find)
    const foe = putBeside(run, 30)
    const floor = foe.y
    let top = foe.y
    play(run, { attack: true }, 1)
    for (let i = 0; i < 80; i += 1) {
      play(run, {}, 1)
      top = Math.min(top, foe.y)
    }
    return { run, foe, high: floor - top }
  }

  it("flings up whoever stands on it, and they come down hard", () => {
    const plain = highest(null)
    const flung = highest("cellarHatch")
    expect(flung.high).toBeGreaterThan(plain.high + 2 * CELL)
    playUntil(flung.run, () => flung.foe.isGrounded)
    play(flung.run, {}, 12)
    expect(flung.foe.health).toBeLessThan(plain.foe.health)
  })

  it("lies where he fits when he comes out of it again, and not half in a wall", () => {
    const run = away("cellarHatch")
    burst(run)
    playUntil(run, ({ hero, freeze }) => hero.spellRest === 0 && freeze === 0)
    run.rooms[run.at] = {
      ...run.rooms[run.at],
      ...createRoom(
        readPicture(
          "######\n#....#\n#....#\n#....#\n#....#\n##...#\n##...#\n######",
        ),
        [],
        0,
      ),
    }
    const { hero, stats } = run
    // His middle is just past the edge, and so there is less floor under that.
    Object.assign(hero, { x: 2 * CELL + 1, y: 4.5 * CELL, vx: 0, vy: 0 })
    Object.assign(hero, { move: "free", isGrounded: false, spellRest: 0 })
    hero.airJumps = stats.airJumps
    play(run, { spell: true }, 1)
    expect(doorOf(run)).not.toBeNull()
    hero.x = 4 * CELL
    burst(run)
    expect(doorOf(run)).toBeNull()
    expect(isClear({ ...hero }, run.rooms[run.at].grid)).toBe(true)
  })

  it("flings him up as well, higher than he jumps", () => {
    const jumps = away("cellarHatch", "#.........@..............#")
    const { y } = jumps.hero
    playUntil(jumps, ({ hero }) => hero.vy > 0, { jump: true })
    const jumped = y - jumps.hero.y

    const run = away("cellarHatch", "#.........@..............#")
    run.hero.x = doorOf(run)!.x
    let top = y
    play(run, { attack: true }, 1)
    for (let i = 0; i < 70; i += 1) {
      play(run, {}, 1)
      top = Math.min(top, run.hero.y)
    }
    expect(y - top).toBeGreaterThan(jumped)
  })

  it("only gets at who stands on it, and not at who is beside it", () => {
    const run = away("cellarHatch")
    const foe = putBeside(run, SLAM_REACH)
    slam(run)
    expect(foe.health).toBe(HEALTH)
  })

  it("claps shut on who is too heavy to be flung", () => {
    const run = away("cellarHatch", "#.........@..X.........#")
    const boss = putBeside(run, 0)
    play(run, { attack: true }, 1)
    playUntil(run, () => boss.health < HEALTH)
    const once = boss.health
    const events = play(run, {}, 30)
    expect(knacksIn(events)).toContain("clap")
    expect(boss.health).toBeLessThan(once)
  })

  it("doesn't clap on who has got away from it", () => {
    const run = away("cellarHatch", "#.........@..X.........#")
    const boss = putBeside(run, 0)
    play(run, { attack: true }, 1)
    playUntil(run, () => boss.health < HEALTH)
    boss.x += HATCH_HALF + boss.width
    expect(knacksIn(play(run, {}, 30))).not.toContain("clap")
  })

  it("shoots him up into whoever hangs over him, and unhurt", () => {
    const run = away("cellarHatch", "#.........@..X.........#")
    const boss = foesOf(run)[0]
    run.hero.x = doorOf(run)!.x
    // It hangs there, out of reach of the hatch itself.
    const hang = () =>
      Object.assign(boss, { x: run.hero.x, y: 9 * CELL - 190, vx: 0, vy: 0 })
    run.hero.safeSteps = 0
    play(run, { attack: true }, 1)
    const heard: string[] = []
    for (let i = 0; i < 40; i += 1) {
      hang()
      heard.push(...knacksIn(play(run, {}, 1)))
    }
    expect(heard).toContain("cork")
    expect(heard.filter((what) => what === "cork")).toHaveLength(1)
    expect(boss.health).toBeLessThan(HEALTH)
    expect(run.hero.move).not.toBe("hurt")
  })

  it("lies on the floor, also if it was set down in the air", () => {
    const run = away("cellarHatch", "#.........@..............#")
    const { y } = doorOf(run)!
    burst(run)
    play(run, {}, 5)
    playUntil(run, ({ hero }) => hero.isGrounded && hero.spellRest === 0)
    play(run, { jump: true }, 14)
    play(run, { spell: true }, 1)
    expect(run.hero.y).toBeLessThan(y)
    expect(doorOf(run)!.y).toBe(y)
  })

  it("lets him jump out of the floor", () => {
    const risesBy = (find: FindName | null) => {
      const run = away(find)
      burst(run)
      return -run.hero.vy
    }
    expect(risesBy("cellarHatch")).toBeGreaterThan(risesBy(null) * 2)
  })
})

describe("the revolving door", () => {
  it("pulls them in for as long as he holds the key", () => {
    const run = away("revolvingDoor")
    const foe = putBeside(run, 250)
    slam(run, true)
    expect(Math.abs(foe.x - doorOf(run)!.x)).toBeLessThan(SLAM_REACH)
    expect(foe.health).toBeLessThan(HEALTH)
  })

  it("hits again with each turn, but once if he lets go", () => {
    const lost = (holds: boolean) => {
      const run = away("revolvingDoor")
      const foe = putBeside(run, 60)
      slam(run, holds)
      return HEALTH - foe.health
    }
    expect(lost(true)).toBeGreaterThan(lost(false) * 2)
  })

  it("comes to a stop by itself, and has to be called anew", () => {
    const run = away("revolvingDoor")
    putBeside(run, 60)
    slam(run, true)
    expect(isDone(run)).toBe(true)
    expect(knacksIn(play(run, { attack: true }, 30))).not.toContain("creak")
  })

  it("stops when he is hurt", () => {
    const run = away("revolvingDoor")
    const foe = putBeside(run, 60)
    play(run, { attack: true }, 30)
    run.hero.safeSteps = 0
    hurtHero(run, 1, 0)
    playUntil(run, ({ freeze }) => freeze === 0)
    const { health } = foe
    play(run, { attack: true }, 60)
    expect(foe.health).toBe(health)
  })
})

describe("the spare room", () => {
  const locked = (floor?: string) => {
    const run = away("spareRoom", floor)
    const foe = putBeside(run, 80)
    slam(run)
    return { run, foe }
  }

  it("locks up whoever the door hits, out of reach of all", () => {
    const { run, foe } = locked()
    expect(foe.x).toBe(doorOf(run)!.x)
    expect(foe.heldSteps).toBeGreaterThan(0)
    const { health } = foe
    slam(run)
    expect(foe.health).toBe(health)
    expect(stateOf(run).kept).toHaveLength(1)
    // Nor does it wind up the door from within.
    expect(doorOf(run)!.turns).toBe(1)
  })

  it("flings them out when he comes out, into whoever is there", () => {
    const { run, foe } = locked("#.........@.c....c.......#")
    const other = foesOf(run)[1]
    other.x = doorOf(run)!.x + 300
    burst(run)
    play(run, {}, 25)
    expect(stateOf(run).kept).toHaveLength(0)
    expect(foe.heldSteps).toBe(0)
    expect(Math.abs(foe.x - run.hero.x)).toBeGreaterThan(100)
    expect(other.health).toBeLessThan(HEALTH)
  })

  it("flings two of them to either side", () => {
    const run = away("spareRoom", "#.........@.c.c..........#")
    const { x } = doorOf(run)!
    const [one, other] = foesOf(run)
    one.x = x - 80
    other.x = x + 80
    slam(run)
    burst(run)
    play(run, {}, 25)
    expect((one.x - x) * (other.x - x)).toBeLessThan(0)
  })

  it("doesn't hold them for ever, and rattles before", () => {
    const { run, foe } = locked()
    const events = playUntil(run, () => stateOf(run).kept.length === 0)
    expect(knacksIn(events)).toContain("rattle")
    expect(knacksIn(events)).toContain("break out")
    play(run, {}, 3)
    expect(foe.heldSteps + foe.safeSteps).toBe(0)
  })

  it("opens when he is hurt", () => {
    const { run } = locked()
    run.hero.safeSteps = 0
    hurtHero(run, 1, 0)
    expect(stateOf(run).kept).toHaveLength(0)
  })

  it("puts nobody in a shelf of stone over the door", () => {
    const run = away("spareRoom", undefined, "#.........#..............#")
    const foe = putBeside(run, 2 * CELL)
    Object.assign(foe, { width: 2 * CELL, height: 4 * CELL - 4 })
    const { grid } = run.rooms[run.at]
    expect(isClear(foe, grid)).toBe(true)
    slam(run)
    expect(stateOf(run).kept).toHaveLength(1)
    run.hero.safeSteps = 0
    hurtHero(run, 1, 0)
    expect(stateOf(run).kept).toHaveLength(0)
    expect(isClear(foe, grid)).toBe(true)
  })

  it("has no bed for who is heavy", () => {
    const run = away("spareRoom", "#.........@..X...........#")
    const [boss] = foesOf(run)
    boss.x = doorOf(run)!.x + 100
    slam(run)
    expect(boss.health).toBeLessThan(HEALTH)
    expect(stateOf(run).kept).toHaveLength(0)
  })

  it("keeps nobody once he has gone through a door", () => {
    const { run } = locked()
    enterRoom(run, run.castle.boss, 0)
    expect(stateOf(run).kept).toHaveLength(0)
  })
})

describe("a door that stands in the wrong place", () => {
  const shove = (from: number) => {
    const run = away(null, "#.........@..............#")
    const door = doorOf(run)!
    const { x } = door
    run.hero.x = x + from
    run.hero.facing = 1
    play(run, { dash: true, right: true }, 1)
    play(run, { right: true }, 50)
    return { run, moved: doorOf(run)!.x - x }
  }

  it("is shoved along by him who dashes into it", () => {
    expect(shove(-90).moved).toBeGreaterThan(2 * CELL)
  })

  it("but stays if he only dashes away from it", () => {
    expect(shove(0).moved).toBe(0)
  })

  it("and is never shoved into a wall", () => {
    const run = away(null, "#....@...#")
    const door = doorOf(run)!
    run.hero.x = door.x - 90
    run.hero.facing = 1
    play(run, { dash: true, right: true }, 1)
    play(run, { right: true }, 50)
    expect(doorOf(run)!.x).toBeLessThan(9 * CELL)
    burst(run)
    play(run, {}, 30)
    expect(run.hero.x).toBeLessThan(9 * CELL)
  })

  it("nor over an edge", () => {
    const run = away(null, "#.........@..............#")
    const door = doorOf(run)!
    const { grid } = run.rooms[run.at]
    const column = Math.floor(door.x / CELL) + 2
    const under = grid[grid.length - 1] as unknown[]
    for (let i = column; i < column + 6; i += 1) under[i] = "empty"
    run.hero.x = door.x - 90
    run.hero.facing = 1
    play(run, { dash: true, right: true }, 1)
    play(run, {}, 30)
    expect(doorOf(run)!.x).toBeLessThan(column * CELL)
  })
})

describe.each(OWN)("with %s", (find) => {
  it("a wild fight leaves nobody in a wall, or locked up for good", () => {
    const run = away(find, "#..c.c....@.c..c....c....#")
    const keeper: Keeper = { random: seedRandom(11) }
    const { grid } = run.rooms[run.at]
    for (const foe of foesOf(run)) foe.moodSteps = 0
    let [attack, spell] = [false, false]
    let used = 0
    for (let i = 0; i < 2500; i += 1) {
      if (draw(keeper, 25) === 0) attack = !attack
      if (draw(keeper, 30) === 0) spell = !spell
      const isRight = Math.floor(i / 90) % 2 === 0
      const dash = draw(keeper, 30) === 0
      const jump = draw(keeper, 20) === 0
      const keys = { attack, spell, dash, jump, right: isRight, left: !isRight }
      const events = play(run, keys, 1)
      if (i % 400 === 399) {
        run.hero.safeSteps = 0
        hurtHero(run, 1, 0)
        run.hero.safeSteps = 10_000
      }
      used += knacksIn(events).filter((what) =>
        /^(slam|spin)$/.test(what),
      ).length
      for (const { x, y, height } of foesOf(run)) {
        expect(isStoneAt(grid, x, y - height / 2)).toBe(false)
      }
    }
    expect(used).toBeGreaterThan(5)
    play(run, {}, 500)
    expect(stateOf(run).kept).toHaveLength(0)
    expect(stateOf(run).flung).toHaveLength(0)
    expect(foesOf(run).every(({ heldSteps }) => heldSteps === 0)).toBe(true)
  })
})
