import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { enterRoom } from "@/src/sim/doors"
import { CELL, hasSpikes } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { rooms, type RoomName } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import { isWaiting, type Loot, scatterGold, spillCake } from "@/src/sim/loot"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { PROPS } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import { comeInto, newRun, play, playUntil, runIn } from "./play"

const roomOf = (run: Run) => run.rooms[run.at]
const floor = (row: string, stats = {}) => {
  const run = runIn(
    `
################
#..............#
#..............#
#..............#
#..............#
${row}
################
`,
    { stats },
  )
  // What comes out of things goes by chance, which isn't to change with the castle.
  run.random = 1
  return run
}
const swingUntil = (run: Run, until: (run: Run) => boolean) => {
  for (let i = 0; i < 20 && !until(run); i += 1) {
    play(run, { attack: true }, 1)
    playUntil(run, ({ hero }) => hero.move === "free")
  }
  expect(until(run)).toBe(true)
}
/** All the gold of a room, once the hero has gone over it. */
const gather = (run: Run) => {
  const { hero } = run
  playUntil(run, () => {
    const [coin] = roomOf(run).loot
    if (coin && !coin.isTaken) hero.x = coin.x
    return !coin
  })
  return run.gold
}

describe("loot", () => {
  it("comes out of a jar that is struck, and is picked up nearby", () => {
    const run = floor("#......@.o.....#")
    swingUntil(run, () => roomOf(run).props.length === 0)
    expect(run.gold).toBe(0)
    expect(roomOf(run).loot.length).toBeGreaterThan(0)
    expect(gather(run)).toBeGreaterThan(0)
  })

  it("is more in a chest, which takes a few blows", () => {
    const jar = floor("#......@.o.....#")
    swingUntil(jar, () => roomOf(jar).props.length === 0)
    const chest = floor("#......@.$.....#")
    play(chest, { attack: true }, 1)
    playUntil(chest, ({ hero }) => hero.move === "free")
    expect(roomOf(chest).props).toHaveLength(1)
    swingUntil(chest, () => roomOf(chest).props.length === 0)
    expect(gather(chest)).toBeGreaterThan(gather(jar))
  })

  it("comes out of a foe that falls, and more with a greater gold share", () => {
    const goldWith = (goldShare: number) => {
      const run = floor("#..@.......c...#", { goldShare })
      const [foe] = roomOf(run).foes
      hurtFoe(run, foe, foe.health, 1)
      return gather(run)
    }
    expect(goldWith(1)).toBeGreaterThan(0)
    expect(goldWith(2)).toBeGreaterThan(goldWith(1) * 1.5)
  })

  it("lies where it fell while the hero is far away", () => {
    const run = floor("#@............c#")
    const [foe] = roomOf(run).foes
    hurtFoe(run, foe, foe.health, 1)
    play(run, {}, 200)
    expect(run.gold).toBe(0)
  })

  it("heals if it is a honey cake", () => {
    const run = floor("#......@.......#")
    run.hero.health = 10
    roomOf(run).loot.push({
      ...run.hero,
      look: "cake",
      value: 20,
      age: 0,
      isTaken: false,
      over: null,
    })
    playUntil(run, ({ hero }) => hero.health > 10)
  })

  it("stays there as a cake until somebody is hurt", () => {
    const run = floor("#......@.......#")
    spillCake(run, run.hero.x, run.hero.y - CELL)
    play(run, {}, 200)
    const [cake] = roomOf(run).loot
    expect(isWaiting(run, cake)).toBe(true)
    run.hero.health -= 1
    expect(isWaiting(run, cake)).toBe(false)
    playUntil(run, ({ hero }) => hero.health === run.stats.health)
    expect(roomOf(run).loot).toEqual([])
  })

  it("lets a plunge bounce off a jar", () => {
    const run = floor("#......@.......#")
    const jarRun = floor("#......o.......#")
    roomOf(run).props = roomOf(jarRun).props
    run.hero.y -= 200
    run.hero.isGrounded = false
    play(run, {}, 1)
    play(run, { down: true, attack: true }, 1)
    const events = playUntil(run, ({ hero }) => hero.move !== "plunge")
    expect(events.map(({ type }) => type)).toContain("bounce")
  })
})

describe("a room that the hero comes back to", () => {
  /** Goes to a room next door and back, by the first door there is. */
  const leaveAndReturn = (run: Run) => {
    const from = run.at
    const [{ door, to, by }] = run.castle.rooms[from].exits
    enterRoom(run, to, by)
    enterRoom(run, from, door)
  }
  /** A run that has just come into a room with foes and jars. */
  const visiting = () => {
    const run = newRun()
    const room = run.rooms.findIndex(
      ({ foes, props }) => foes.length > 1 && props.length > 1,
    )
    comeInto(run, room)
    return run
  }

  it("still lacks the foes that fell, and the jars that broke", () => {
    const run = visiting()
    const { foes, props } = roomOf(run)
    // Not one behind a shield, which would bear it.
    const first = foes.find(({ kind }) => kind !== "buttress") ?? foes[0]
    const others = foes.filter((foe) => foe !== first)
    hurtFoe(run, first, first.health, 1)
    roomOf(run).props = props.slice(1)
    leaveAndReturn(run)
    expect(roomOf(run).foes.map(({ id }) => id)).toEqual(
      others.map(({ id }) => id),
    )
    expect(roomOf(run).props).toHaveLength(props.length - 1)
  })

  it("has its other foes back in their places, and well again", () => {
    const run = visiting()
    const [foe] = roomOf(run).foes
    const { x, y, health } = foe
    play(run, {}, 60)
    foe.health -= 1
    foe.x += 50
    leaveAndReturn(run)
    expect(roomOf(run).foes[0]).toMatchObject({ x, y, health, mood: "idle" })
  })

  it("hops back up when it falls out of a door in the floor", () => {
    const run = runIn(`
################
#..............#
#..............#
#..............#
#..@...........#
########--######
########..######
`)
    const { grid } = roomOf(run)
    scatterGold(run, 9, 9 * CELL, 6.5 * CELL)
    playUntil(run, () => roomOf(run).loot.every((one) => one.isGrounded))
    for (const { y } of roomOf(run).loot) {
      expect(y).toBeLessThanOrEqual((grid.length - 2) * CELL)
    }
  })

  it("doesn't roll out of an open door, where nobody would find it", () => {
    const run = runIn(`
################
#..............#
L..............#
L..............#
L......@.......#
################
`)
    const room = roomOf(run)
    for (let i = 0; i < 40; i += 1) scatterGold(run, 1, CELL, run.hero.y)
    play(run, {}, 5 * STEPS_PER_SECOND)
    expect(room.loot.length + run.gold).toBe(40)
    for (const coin of room.loot) {
      expect(boxOf(coin).left).toBeGreaterThanOrEqual(0)
    }
  })

  it("doesn't fall out of a door in the floor either", () => {
    const run = runIn(`
################
#..............#
#..............#
#.@............#
#.........----.#
##########BBBB##
`)
    const room = roomOf(run)
    // Under the step, where only what rolls along the floor gets.
    for (let i = 0; i < 40; i += 1) {
      scatterGold(run, 1, 12 * CELL, 5 * CELL)
    }
    play(run, {}, 5 * STEPS_PER_SECOND)
    expect(room.loot.length + run.gold).toBe(40)
    for (const coin of room.loot) {
      expect(coin.y).toBeLessThanOrEqual(room.grid.length * CELL)
    }
  })
})

it("comes to the hero if it falls out of a door in the floor", () => {
  const run = runIn(`
################
#..............#
#..............#
#..............#
#...........@..#
####BB##########
`)
  const { grid, loot } = roomOf(run)
  for (let i = 0; i < 20; i += 1) scatterGold(run, 1, 5 * CELL, 3 * CELL)
  for (let i = 0; i < 5 * STEPS_PER_SECOND; i += 1) {
    play(run, {}, 1)
    for (const { y } of loot) expect(y).toBeLessThanOrEqual(grid.length * CELL)
  }
  expect(run.gold).toBeGreaterThan(0)
  expect(roomOf(run).loot.length + run.gold).toBe(20)
})

it("comes out of the middle of a jar, and not into a low ceiling", () => {
  const run = runIn(`
################
#..............#
#..............#
#.@....#########
#......#..o....#
################
`)
  const room = roomOf(run)
  const [jar] = room.props
  spillCake(run, jar.x, jar.y - PROPS[jar.kind].height / 2)
  const [cake] = room.loot
  expect(boxOf(cake).top).toBeGreaterThan(jar.y - CELL)
  expect(boxOf(cake).bottom).toBeLessThan(jar.y)
})

describe("what falls on spikes", () => {
  const isOnSpikes = (run: Run, loot: Loot) => {
    const { left, right, bottom } = boxOf(loot)
    return hasSpikes(roomOf(run).grid, left, right, bottom - 1)
  }
  const lies = ({ over, isGrounded, vy }: Loot) =>
    !over && isGrounded && vy === 0
  const settle = (run: Run) =>
    playUntil(run, () => roomOf(run).loot.every(lies))

  it("bounces to the nearest floor beside them", () => {
    const run = runIn(`
################################
#..............................#
#..............................#
#..............................#
#..@...........................#
#######^^^^^^^^^^^^^^^^^########
################################
`)
    spillCake(run, 22.5 * CELL, 3 * CELL)
    const [cake] = roomOf(run).loot
    cake.vx = 0
    playUntil(run, () => cake.over !== null)
    settle(run)
    expect(isOnSpikes(run, cake)).toBe(false)
    expect(cake.x).toBeGreaterThan(24 * CELL)
    expect(cake.y).toBe(5 * CELL)
  })

  it("comes to the hero out of a pit that is too deep to hop out of", () => {
    const run = runIn(`
################################
#..............................#
#..............................#
#..@...........................#
############........############
############........############
############........############
############........############
############........############
############........############
############^^^^^^^^############
################################
`)
    run.hero.health = 10
    spillCake(run, 16 * CELL, 5 * CELL)
    playUntil(run, () => roomOf(run).loot.length === 0)
    expect(run.hero.health).toBeGreaterThan(10)
  })

  it("comes to the hero if there is no floor for it", () => {
    const run = runIn(`
################################
#..............................#
#..............................#
#..............................#
#..@...........................#
#^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^#
################################
`)
    run.hero.safeSteps = 10_000
    run.hero.health = 10
    spillCake(run, 16 * CELL, 3 * CELL)
    playUntil(run, () => roomOf(run).loot.length === 0)
    expect(run.hero.health).toBeGreaterThan(10)
  })

  const spiky = (Object.keys(rooms) as RoomName[]).filter((name) =>
    rooms[name].picture.includes("^"),
  )
  it.each(spiky)("lies nowhere on spikes in %s", (name) => {
    const { marks, grid } = readPicture(rooms[name])
    const run = runIn(rooms[name].picture)
    const { foes } = roomOf(run)
    // It stands where the first foe did, who stood on a floor that can be reached.
    Object.assign(run.hero, { x: marks[0].x, y: marks[0].y, safeSteps: 10_000 })
    foes.length = 0
    grid.forEach((row, y) =>
      row.forEach((cell, x) => {
        if (cell === "spikes") {
          scatterGold(run, 1, (x + 0.5) * CELL, (y + 0.5) * CELL)
        }
      }),
    )
    const { length } = roomOf(run).loot
    expect(length).toBeGreaterThan(0)
    settle(run)
    expect(roomOf(run).loot.filter((one) => isOnSpikes(run, one))).toEqual([])
    expect(roomOf(run).loot.length + run.gold).toBe(length)
  })
})
