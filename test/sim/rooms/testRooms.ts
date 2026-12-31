import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { doorPassed, enterRoom } from "@/src/sim/doors"
import { createRoom } from "@/src/sim/room"
import { newRun } from "../play"
import { describe, expect, it } from "vitest"
import {
  CELL,
  cellAt,
  type Cell,
  type Grid,
  hasSpikes,
  isSlope,
  isStoneAt,
  SCREEN_COLUMNS,
  SCREEN_ROWS,
  SCREEN_WIDTH,
} from "@/src/sim/grid"
import { COYOTE_STEPS, createHero, type Hero, stepHero } from "@/src/sim/hero"
import { heroes } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { propByMark } from "@/src/sim/props"
import { rooms } from "@/src/sim/rooms"
import {
  gridWith,
  type Plan,
  readPicture,
  type RoomTemplate,
  trapsOf,
  isSameScreen,
  screenAt,
} from "@/src/sim/rooms/template"
import { floorsIn } from "@/src/sim/siege"
import { foeByMark, kindOf } from "@/src/sim/stepFoes"
import { createTraps, trapKind } from "@/src/sim/stepTraps"
import { stepFurniture, strikeFurniture } from "@/src/sim/stepFurniture"
import { offerWeapon } from "@/src/sim/stands"
import type { Ledge } from "@/src/sim/furniture/piece"
import type { Stats } from "@/src/sim/stats"
import { ledgesOf, posesOf, rideTo } from "./poses"

/** A room with all of its doors open. The panes of its traps are all there. */
const openPlan = (template: RoomTemplate): Plan => {
  const plan = readPicture(template)
  const grid = gridWith(plan, plan.doors)
  const laid = grid.map((cells) => [...cells])
  createTraps(trapsOf(template), laid)
  // They come back by themselves, so they aren't left out as other leaves are.
  const cells = grid.map((row, at) =>
    row.map((cell, i) =>
      cell !== laid[at][i] && laid[at][i] === "leaf" ? "platform" : cell,
    ),
  )
  return { ...plan, grid: cells }
}
/** The room in each state that one of its traps can be in, with the others at rest. */
const statesOf = (template: RoomTemplate): Plan[] => {
  const plan = openPlan(template)
  return createTraps(
    trapsOf(template),
    plan.grid.map((cells) => [...cells]),
  )
    .flatMap((trap) => trapKind(trap.kind).states?.(trap) ?? [])
    .map((lay) => {
      const grid = plan.grid.map((cells) => [...cells])
      lay(grid)
      return { ...plan, grid }
    })
}
/** The numbers of its doors, and what a failure is to say of one. */
const doorsOf = ({ doors }: Plan) => doors.map((_, door) => door)
const nameOf = ({ doors }: Plan, door: number) => {
  const { side, screen } = doors[door]
  return `${side} of screen ${screen.column}, ${screen.row}`
}

/** The slowest hero has to get everywhere too. All jump equally high. */
const SLOW: Stats = {
  ...heroes.bellguard.stats,
  speed: Math.min(...Object.values(heroes).map(({ stats }) => stats.speed)),
}

type Spot = Readonly<{ x: number; y: number }>
type Trip = Readonly<{ doors: number[]; stop: Spot | null }>
/** What a search went through: where it stood, and what led where. */
type Found = Readonly<{
  reached: ReadonlySet<number>
  spots: readonly Spot[]
  /** The spots from which no door is reached. */
  lost: readonly Spot[]
}>

/** What a hero may try from where it stands: one jump or run, turning once. */
const TRIES = ([1, -1, 0] as const)
  .flatMap((way) =>
    ([way, 0, -way] as const).flatMap((after) =>
      [4, 14, 26].flatMap((turnAt) =>
        [
          { jump: true, down: false },
          { jump: false, down: false },
          { jump: true, down: true },
        ].map((keys) => ({ way, after, turnAt, keys })),
      ),
    ),
  )
  .filter(
    // Without a turn, a jump is the same whenever it would turn.
    ({ way, after, turnAt, keys }) =>
      way !== after || (keys.jump ? turnAt === 4 : way !== 0),
  )
type Try = (typeof TRIES)[number]

/** A fall through a room of three screens takes about half of this. */
const LONGEST_TRY = 300

const touchesSpikes = (hero: Hero, plan: Plan) =>
  [-1, 0, 1].some(
    (part) =>
      cellAt(
        plan.grid,
        Math.floor((hero.x + (part * hero.width) / 2.2) / CELL),
        Math.floor((hero.y - 1) / CELL),
      ) === "spikes",
  )

/**
 * What can be stood on of the furniture of a room: once for each way in which that can
 * be at rest.
 */
const restingIn = (
  plan: Plan,
  furniture: RoomTemplate["furniture"],
): (readonly Ledge[])[] =>
  posesOf(Object.values(furniture ?? {})).map((pose) => {
    const run = newRun()
    run.rooms[run.at] = createRoom(plan, plan.doors, 0, furniture)
    run.rooms[run.at].pieces.forEach(pose)
    return ledgesOf(run)
  })

/** So long after a blow, all furniture is at rest again. */
const SETTLED = 20 * 60
/** The room, and the same of its furniture, after all there is to be struck was struck. */
const struckIn = (plan: Plan, furniture: RoomTemplate["furniture"]) => {
  const run = newRun()
  run.rooms[run.at] = createRoom(plan, plan.doors, 0, furniture)
  run.hero.x = -SCREEN_WIDTH
  const [right, bottom] = [plan.grid[0].length * CELL, plan.grid.length * CELL]
  strikeFurniture(run, { left: 0, right, top: 0, bottom }, [])
  for (let step = 0; step < SETTLED; step += 1) stepFurniture(run)
  const { grid, pieces } = run.rooms[run.at]
  const poses = posesOf(Object.values(furniture ?? {})).map((pose) => {
    pieces.forEach(pose)
    return ledgesOf(run)
  })
  return { now: { ...plan, grid }, poses }
}

/** Holds a hero that has come down on one of them, as the rules do. */
const holdOn = (ledges: readonly Ledge[], hero: Hero) => {
  if (hero.vy < 0 || ledges.length === 0) return
  const { left, right } = boxOf(hero)
  for (const ledge of ledges) {
    if (hero.wasY > ledge.y + 0.5 || hero.y < ledge.y) continue
    if (right <= ledge.left || left >= ledge.right) continue
    hero.y = ledge.y
    hero.vy = 0
    hero.isGrounded = true
    hero.coyote = COYOTE_STEPS
  }
}

const attempt = (
  ledges: readonly Ledge[],
  plan: Plan,
  from: Spot,
  { way, after, turnAt, keys }: Try,
  avoidsSpikes: boolean,
): Trip => {
  const hero = createHero(from.x, from.y, SLOW)
  hero.isGrounded = true
  for (let step = 0; step < LONGEST_TRY; step += 1) {
    const now = step < turnAt ? way : after
    const input: Input = {
      ...NO_INPUT,
      left: now < 0,
      right: now > 0,
      jump: keys.jump,
      down: keys.down && step < turnAt,
    }
    stepHero(hero, SLOW, input, plan.grid, [])
    holdOn(ledges, hero)
    const door = doorPassed(plan.doors, hero)
    if (door >= 0) return { doors: [door], stop: null }
    if (avoidsSpikes && touchesSpikes(hero, plan))
      return { doors: [], stop: null }
    if (step > turnAt && hero.isGrounded) break
  }
  return {
    doors: [],
    stop: hero.isGrounded ? { x: hero.x, y: hero.y } : null,
  }
}

/**
 * Which doors a hero gets to from a place, by the real movement. With more than one
 * pose of the furniture, it may also ride that from one to another.
 */
const createSearch = (
  plan: Plan,
  poses: readonly (readonly Ledge[])[],
  avoidsSpikes = true,
) => {
  const trips = new Map<string, Trip[]>()
  // On a slope each place has a height of its own.
  const keyOf = ({ x, y }: Spot) =>
    `${Math.round(x / 30)},${y % CELL === 0 ? y : Math.round(y / CELL) + 0.5}`
  const tripsFrom = (spot: Spot) => {
    const key = keyOf(spot)
    const known = trips.get(key)
    if (known) return known
    const found = poses.flatMap((ledges) => [
      ...TRIES.map((what) => attempt(ledges, plan, spot, what, avoidsSpikes)),
      ...poses.map((to) => ({ doors: [], stop: rideTo(ledges, to, spot) })),
    ])
    trips.set(key, found)
    return found
  }
  return (from: Spot): Found => {
    const reached = new Set<number>()
    const seen = new Set([keyOf(from)])
    const open = [from]
    const spots: Spot[] = []
    /** From where each spot was reached, and the spots with a way out. */
    const before = new Map<string, string[]>()
    const out: string[] = []
    for (let spot = open.pop(); spot; spot = open.pop()) {
      spots.push(spot)
      const key = keyOf(spot)
      for (const { doors, stop } of tripsFrom(spot)) {
        for (const door of doors) reached.add(door)
        if (doors.length > 0) out.push(key)
        if (!stop) continue
        const to = keyOf(stop)
        const known = before.get(to)
        if (known) known.push(key)
        else before.set(to, [key])
        if (seen.has(to)) continue
        seen.add(to)
        open.push(stop)
      }
    }
    const isOut = new Set(out)
    for (let key = out.pop(); key; key = out.pop()) {
      for (const from of before.get(key) ?? []) {
        if (isOut.has(from)) continue
        isOut.add(from)
        out.push(from)
      }
    }
    const lost = spots.filter((spot) => !isOut.has(keyOf(spot)))
    return { reached, spots, lost }
  }
}

/** The room as it is while all of its leaves are gone. */
const withoutLeaves = (plan: Plan): Plan => {
  const grid: Grid = plan.grid.map((cells) =>
    cells.map((cell) => (cell === "leaf" ? "empty" : cell)),
  )
  return { ...plan, grid }
}

/** Where the hero comes to stand after coming in by a door. */
const standAt = (plan: Plan, by: number): Spot => {
  const { side, box: door } = plan.doors[by]
  const middle = (door.left + door.right) / 2
  if (side === "left") return { x: door.right + CELL, y: door.bottom }
  if (side === "right") return { x: door.left - CELL, y: door.bottom }
  if (side === "bottom") return { x: middle, y: door.top - CELL }
  const hero = createHero(middle, door.bottom + CELL, SLOW)
  while (!hero.isGrounded) stepHero(hero, SLOW, NO_INPUT, plan.grid, [])
  return { x: hero.x, y: hero.y }
}

/** A hero that has just come in by a door, at the one end of it and the other. */
const entrances = (name: string, plan: Plan, by: number) =>
  [0, SCREEN_WIDTH - 1].map((x) => {
    const run = newRun()
    const room = run.castle.rooms.length - 1
    Object.assign(run.castle.rooms[room], { template: name })
    run.rooms[room] = createRoom(plan, plan.doors, 0)
    run.hero.x = x
    enterRoom(run, room, by)
    return { hero: run.hero, foes: run.rooms[room].foes }
  })

/** A large room takes a few seconds to go through, and more on a busy computer. */
const SLOW_TEST = { timeout: 60_000 }

/** A room takes a while, so each of this many files tests its share of them. */
const FILES = 4

/** Tests the rooms that are for this file, from 0 on. The files run at once. */
export const testRooms = (file: number) => {
  const templates = Object.entries(rooms).filter((_, i) => i % FILES === file)
  describe.each(templates)("the room %s", SLOW_TEST, (name, template) => {
    const plan = openPlan(template)
    // A search takes a while, so those that would find the same are one.
    const has = (cell: Cell) => plan.grid.some((cells) => cells.includes(cell))
    const bare = withoutLeaves(plan)
    const { furniture, kind }: RoomTemplate = template
    // Those of the first castle are only left by what they teach, which has a test
    // of its own: see `firstCastle.test.ts`.
    const isLesson = kind === "first"
    const poses = restingIn(plan, furniture)
    const [atRest, ...others] = poses
    const search = createSearch(plan, [atRest])
    const bareSearch = has("leaf") ? createSearch(bare, [atRest]) : search
    const playing = others.length ? createSearch(plan, poses) : search
    const inSpikes = has("spikes")
      ? createSearch(bare, poses, false)
      : others.length
        ? createSearch(bare, poses)
        : bareSearch

    it("fills whole screens, three each way at most", () => {
      const rows = template.picture.trim().split("\n")
      const down = rows.length / SCREEN_ROWS
      const across = rows[0].length / SCREEN_COLUMNS
      expect([1, 2, 3]).toContain(down)
      expect([1, 2, 3]).toContain(across)
      for (const row of rows) expect(row).toHaveLength(rows[0].length)
      // What isn't there is a whole screen too.
      const isThere = (column: number, row: number) =>
        plan.screens.some((one) =>
          isSameScreen(one, screenAt(column * CELL, row * CELL)),
        )
      rows.forEach((marks, row) =>
        [...marks].forEach((mark, column) =>
          expect(mark !== "%", `${column}, ${row}`).toBe(isThere(column, row)),
        ),
      )
    })

    it("lets a hero into all of its screens", () => {
      const { spots } = search(standAt(plan, 0))
      for (const screen of plan.screens) {
        const isIn = spots.some(({ x, y }) =>
          isSameScreen(screenAt(x, y - CELL), screen),
        )
        expect(isIn, `${screen.column}, ${screen.row}`).toBe(true)
      }
    })

    it.skipIf(isLesson).each([
      { how: "with its leaves", now: search },
      { how: "without its leaves", now: bareSearch },
      ...others.map((pose) => ({
        how: "after somebody played with it",
        now: createSearch(bare, [pose]),
      })),
    ])("has every door in reach of a basic jump $how", ({ now }) => {
      const doors = doorsOf(plan)
      for (const door of doors) {
        const { reached } = now(standAt(plan, door))
        const others = doors.filter((other) => other !== door)
        expect([...reached], `from the ${nameOf(plan, door)}`).toEqual(
          expect.arrayContaining(others),
        )
      }
    })

    it("has every door in reach whatever its traps are doing", () => {
      for (const state of statesOf(template)) {
        const doors = doorsOf(state)
        const now = createSearch(state, restingIn(state, furniture))
        for (const door of doors) {
          const { reached } = now(standAt(state, door))
          const others = doors.filter((other) => other !== door)
          expect([...reached], `from the ${nameOf(state, door)}`).toEqual(
            expect.arrayContaining(others),
          )
        }
      }
    })

    const expectPropsInReach = (spots: readonly Spot[]) => {
      for (const { mark, x, y } of plan.marks) {
        if (!propByMark(mark)) continue
        const isNear = spots.some(
          (spot) =>
            spot.y === y && Math.abs(spot.x - x) < heroes.miller.stats.reach,
        )
        expect(isNear, `${mark} at ${x / CELL}, ${y / CELL}`).toBe(true)
      }
    }
    it.skipIf(isLesson)("has every jar and chest in reach", () => {
      expectPropsInReach(playing(standAt(plan, 0)).spots)
    })

    it.runIf(furniture && !isLesson)(
      "has them in reach after all in it was struck",
      () => {
        const { now, poses: left } = struckIn(plan, furniture)
        const after = createSearch(now, left)
        expectPropsInReach(after(standAt(now, 0)).spots)
      },
    )

    it.skipIf(isLesson)(
      "has every floor in reach on which foes of a later wave may stand",
      () => {
        const [side] = doorsOf(plan)
        const { spots } = playing(standAt(plan, side))
        const homes = plan.marks.filter(({ mark }) => foeByMark(mark))
        const floors = floorsIn(
          plan.grid,
          plan.doors.map(({ box }) => box),
          homes,
        )
        const lost = floors.filter(
          ({ x, y }) =>
            !spots.some(
              (spot) => spot.y === y && Math.abs(spot.x - x) < CELL * 2,
            ),
        )
        expect(lost.map(({ x, y }) => `${x / CELL}, ${y / CELL}`)).toEqual([])
      },
    )

    it.skipIf(isLesson)("has every weapon that it offers in reach", () => {
      const { spots } = playing(standAt(plan, 0))
      const run = newRun()
      const room = createRoom(plan, plan.doors, 0)
      run.rooms[run.at] = room
      room.grid.forEach((cells, row) =>
        cells.forEach((cell, column) => {
          if (cell !== "solid" && cell !== "platform") return
          room.stands = []
          run.unfound = ["ladle"]
          const wanted = { x: (column + 0.5) * CELL, y: row * CELL }
          offerWeapon(run, run.at, wanted)
          for (const { x, y } of room.stands) {
            const isNear = spots.some(
              (spot) => Math.abs(spot.y - y) < 1 && Math.abs(spot.x - x) < CELL,
            )
            expect(isNear, `at ${x / CELL}, ${y / CELL}`).toBe(true)
          }
        }),
      )
    })

    it.skipIf(isLesson)(
      "has a way out of every place that a hero can fall into",
      () => {
        const { lost } = inSpikes(standAt(bare, 0))
        const places = lost.map(({ x, y }) => `${x / CELL}, ${y / CELL}`)
        expect(places).toEqual([])
      },
    )

    it("has ground under all that stands in it, and not a leaf", () => {
      for (const { mark, x, y } of plan.marks) {
        const foe = foeByMark(mark)
        if (foe && kindOf(foe).flies) continue
        // Furniture may hang.
        if (/\d/.test(mark)) continue
        const below = cellAt(plan.grid, Math.floor(x / CELL), y / CELL)
        expect(["solid", "platform"], `under ${mark}`).toContain(below)
      }
    })

    it("has stone under its slopes, so that nobody gets into them from below", () => {
      plan.grid.forEach((cells, row) =>
        cells.forEach((cell, column) => {
          if (!isSlope(cell)) return
          const below = cellAt(plan.grid, column, row + 1)
          expect(below, `under ${column}, ${row}`).toBe("solid")
        }),
      )
    })

    it("has no foe that stands in a wall", () => {
      const { grid, foes } = createRoom(plan, [], 0)
      for (const foe of foes) {
        const { left, right, top, bottom } = boxOf(foe)
        const y = (top + bottom) / 2
        const isIn = [left, right].some((x) => isStoneAt(grid, x, y))
        expect(isIn, `${foe.kind} at ${foe.x / CELL}`).toBe(false)
      }
    })

    it("has no foe at a door that a hero comes in by", () => {
      for (const door of doorsOf(plan)) {
        for (const { hero, foes } of entrances(name, plan, door)) {
          const { left, right, top, bottom } = boxOf(hero)
          const near: Box = {
            left: left - CELL,
            right: right + CELL,
            top,
            bottom,
          }
          for (const foe of foes) {
            const where = `${foe.kind} at the ${nameOf(plan, door)}, ${foe.x / CELL}`
            expect(overlaps(near, boxOf(foe)), where).toBe(false)
          }
        }
      }
    })

    it("has no spikes where a hero comes in", () => {
      for (const door of doorsOf(plan)) {
        for (const { hero } of entrances(name, plan, door)) {
          const { left, right } = boxOf(hero)
          const isPricked = hasSpikes(plan.grid, left, right, hero.y - 1)
          expect(isPricked, nameOf(plan, door)).toBe(false)
        }
      }
    })

    it("has one door at most at each side of a screen, all of it open", () => {
      plan.doors.forEach(({ box: { left, right, top, bottom } }, door) => {
        for (let y = top; y < bottom; y += CELL) {
          for (let x = left; x < right; x += CELL) {
            const isShut = isStoneAt(plan.grid, x + CELL / 2, y + CELL / 2)
            expect(isShut, `${nameOf(plan, door)} at ${x / CELL}`).toBe(false)
          }
        }
      })
    })

    it("has side doors that are three cells high", () => {
      plan.doors.forEach(({ side, box }, door) => {
        if (side === "top" || side === "bottom") return
        expect(box.bottom - box.top, nameOf(plan, door)).toBe(3 * CELL)
      })
    })

    it("is closed all round when its doors are walled up", () => {
      const { grid } = createRoom(readPicture(template), [], 0)
      for (const { column, row } of plan.screens) {
        const isPart = (right: number, down: number) =>
          plan.screens.some((one) =>
            isSameScreen(one, { column: column + right, row: row + down }),
          )
        const cells = grid
          .slice(row * SCREEN_ROWS, (row + 1) * SCREEN_ROWS)
          .map((line) =>
            line.slice(column * SCREEN_COLUMNS, (column + 1) * SCREEN_COLUMNS),
          )
        const edge = [
          ...(isPart(0, -1) ? [] : cells[0]),
          ...(isPart(0, 1) ? [] : cells[SCREEN_ROWS - 1]),
          ...(isPart(-1, 0) ? [] : cells.map((line) => line[0])),
          ...(isPart(1, 0)
            ? []
            : cells.map((line) => line[SCREEN_COLUMNS - 1])),
        ]
        expect(edge.every((cell) => cell === "solid")).toBe(true)
      }
    })
  })
}
