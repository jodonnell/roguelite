import { describe, expect, it } from "vitest"
import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { enterRoom } from "@/src/sim/doors"
import { foes } from "@/src/sim/foes"
import { HOLD_STEPS, STARTS, WINDUP_STEPS } from "@/src/sim/foes/moonbob"
import { CELL, cellAt, SCREEN_WIDTH } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { createRoom } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { fitsAt, stepFoes } from "@/src/sim/stepFoes"
import { newRun, play, playUntil, runIn } from "../play"

const bobOf = (run: Run) => {
  const bob = run.rooms[run.at].foes.find(({ kind }) => kind === "moonbob")
  if (!bob) throw new Error("No moonbob here")
  return bob
}
const mood = (run: Run) => bobOf(run).mood

const ROOM = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#..............k.............#
#..@.........................#
##############################
`
/** Puts the hero so near that it wakes, on this side of it. */
const wake = (run: Run, way: number) => {
  run.hero.x = bobOf(run).homeX + way * 3 * CELL
  playUntil(run, () => mood(run) === "windup")
}

describe("the moonbob", () => {
  it("hangs only where nothing is in the way of its swing", () => {
    const { grid } = readPicture({ picture: ROOM })
    const y = 9 * CELL
    expect(fitsAt("moonbob", grid, 15.5 * CELL, y)).toBe(true)
    expect(fitsAt("moonbob", grid, 3.5 * CELL, y)).toBe(false)
    const pillar = grid.map((row) =>
      row.map((cell, column) => (column === 19 ? ("solid" as const) : cell)),
    )
    expect(fitsAt("moonbob", pillar, 15.5 * CELL, y)).toBe(false)
  })

  it("hangs nearly still while nobody is near", () => {
    const run = runIn(ROOM)
    const { homeX, homeY } = bobOf(run)
    for (let i = 0; i < 900; i += 1) {
      play(run, {}, 1)
      expect(mood(run)).toBe("idle")
      expect(Math.abs(bobOf(run).x - homeX)).toBeLessThan(CELL / 2)
      expect(Math.abs(bobOf(run).y - homeY)).toBeLessThan(CELL / 4)
    }
  })

  it("starts up first, and hangs still up there before it lets go", () => {
    const run = runIn(ROOM)
    wake(run, 1)
    const far = () => Math.abs(bobOf(run).x - bobOf(run).homeX)
    play(run, {}, STARTS - 1)
    expect(far()).toBeLessThan(CELL / 4)
    playUntil(run, () => bobOf(run).moodSteps === WINDUP_STEPS - HOLD_STEPS)
    const held = far()
    playUntil(run, () => mood(run) === "strike")
    expect(far()).toBeGreaterThan(held)
    expect(far() - held).toBeLessThan(CELL / 2)
  })

  it.each([1, -1])("draws back away from the hero (%i)", (way) => {
    const run = runIn(ROOM)
    wake(run, way)
    playUntil(run, () => mood(run) === "strike")
    expect((bobOf(run).x - bobOf(run).homeX) * way).toBeLessThan(-3 * CELL)
  })

  it("swings through to the other side and back, then hangs low", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 100_000
    wake(run, 1)
    playUntil(run, () => mood(run) === "strike")
    const { homeX, homeY } = bobOf(run)
    playUntil(run, () => bobOf(run).x > homeX + 3 * CELL)
    playUntil(run, () => mood(run) === "rest")
    expect(Math.abs(bobOf(run).x - homeX)).toBeLessThan(CELL)
    expect(Math.abs(bobOf(run).y - homeY)).toBeLessThan(CELL / 2)
  })

  it("always is as far from the point that it hangs from", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 100_000
    wake(run, 1)
    const { homeX, homeY } = bobOf(run)
    const long = () =>
      Math.hypot(
        bobOf(run).x - homeX,
        bobOf(run).y - bobOf(run).height / 2 - CELL,
      )
    for (let i = 0; i < 500; i += 1) {
      play(run, {}, 1)
      expect(long()).toBeCloseTo(homeY - bobOf(run).height / 2 - CELL)
    }
  })

  it("hits who stays in its way", () => {
    const run = runIn(ROOM)
    wake(run, 1)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
    expect(mood(run)).toBe("strike")
  })

  it("hurts nobody that touches it before it swings, or after", () => {
    const run = runIn(ROOM)
    const { hero, stats } = run
    const stayOnIt = (until: string) => {
      for (let i = 0; i < 900 && mood(run) !== until; i += 1) {
        const { x, y } = bobOf(run)
        Object.assign(hero, { x, y, vx: 0, vy: 0, safeSteps: 0 })
        play(run, {}, 1)
        if (mood(run) !== "strike") expect(hero.health).toBe(stats.health)
      }
      expect(mood(run)).toBe(until)
    }
    stayOnIt("strike")
    Object.assign(hero, { safeSteps: 100_000, health: stats.health })
    playUntil(run, () => mood(run) === "rest")
    stayOnIt("idle")
  })

  it("feels each blow, and none of them stops it", () => {
    const run = runIn(ROOM)
    const { health } = foes.moonbob
    run.hero.safeSteps = 100_000
    wake(run, 1)
    hurtFoe(run, bobOf(run), 5, 1)
    expect(bobOf(run).health).toBeLessThan(health)
    playUntil(run, () => mood(run) === "strike")
    const { health: left } = bobOf(run)
    hurtFoe(run, bobOf(run), 5, 1)
    expect(bobOf(run).health).toBeLessThan(left)
    expect(mood(run)).toBe("strike")
  })
})

const withBob = (Object.keys(rooms) as RoomName[]).filter((name) =>
  readPicture(rooms[name]).marks.some(({ mark }) => mark === foes.moonbob.mark),
)

describe.each(withBob)("the moonbob in the room %s", (name) => {
  const plan = readPicture(rooms[name])

  /** All the places that it swings through, to either side. */
  const places = (): Box[] => {
    const run = newRun()
    run.rooms[run.at] = createRoom(plan, plan.doors, 0)
    const bob = bobOf(run)
    run.rooms[run.at].foes = [bob]
    return [1, -1].flatMap((way) => {
      const found: Box[] = []
      for (let i = 0; i < 600; i += 1) {
        run.hero.x = bob.homeX + way * CELL
        run.hero.y = bob.homeY
        stepFoes(run)
        found.push(boxOf(bob))
      }
      return found
    })
  }

  it("has room for its arc", () => {
    for (const { left, right, top, bottom } of places()) {
      for (const x of [left + 1, right - 1]) {
        for (const y of [top + 1, bottom - 1]) {
          const cell = cellAt(
            plan.grid,
            Math.floor(x / CELL),
            Math.floor(y / CELL),
          )
          expect(cell).not.toBe("solid")
        }
      }
    }
  })

  it("swings past no door, and nobody that comes in or drops in", () => {
    const arc = places()
    plan.doors.forEach(({ side, box: door }, by) => {
      for (const x of [0, SCREEN_WIDTH - 1]) {
        const run = newRun()
        const room = run.castle.rooms.length - 1
        Object.assign(run.castle.rooms[room], { template: name })
        run.rooms[room] = createRoom(plan, plan.doors, 0)
        run.hero.x = x
        enterRoom(run, room, by)
        run.rooms[room].foes = []
        run.hero.vx = 0
        // From the top it drops until it stands.
        for (let i = 0; i < 60; i += 1) {
          const near = [boxOf(run.hero), door]
          const isMet = arc.some((box) => near.some((it) => overlaps(box, it)))
          expect(isMet, side).toBe(false)
          play(run, {}, 1)
        }
      }
    })
  })
})

describe("a moonbob that is stopped in its swing", () => {
  it("swings down to where it hangs, and doesn't jump there", () => {
    const run = runIn(`
####################
#..................#
#..................#
#..................#
#..................#
#..................#
#.........k........#
#..................#
#@.................#
####################
`)
    run.hero.safeSteps = 10_000
    const [foe] = run.rooms[run.at].foes
    foe.mood = "windup"
    play(run, {}, 45)
    const aside = Math.abs(foe.x - foe.homeX)
    expect(aside).toBeGreaterThan(100)
    foe.mood = "rest"
    foe.moodSteps = 0
    play(run, {}, 1)
    expect(Math.abs(foe.x - foe.homeX)).toBeGreaterThan(aside / 2)
    play(run, {}, 100)
    expect(Math.abs(foe.x - foe.homeX)).toBeLessThan(CELL / 4)
  })
})

describe("a moonbob in the place of another foe", () => {
  const fits = (picture: string) => {
    const run = runIn(picture)
    const { homeX, homeY } = bobOf(run)
    return fitsAt("moonbob", run.rooms[run.at].grid, homeX, homeY)
  }

  it("hangs where its whole swing is free", () => {
    expect(fits(ROOM)).toBe(true)
  })

  it("hangs nowhere where it would swing into the stone", () => {
    expect(fits(ROOM.replaceAll("#....", "#####"))).toBe(true)
    expect(fits(ROOM.replaceAll("#..........", "###########"))).toBe(false)
  })
})
