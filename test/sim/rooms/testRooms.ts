import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { enterRoom } from "@/src/sim/doors"
import { createRoom } from "@/src/sim/room"
import { newRun } from "../play"
import { describe, expect, it } from "vitest"
import {
  CELL,
  cellAt,
  type Cell,
  type Grid,
  hasSpikes,
  ROOM_COLUMNS,
  ROOM_ROWS,
} from "@/src/sim/grid"
import { createHero, type Hero, stepHero } from "@/src/sim/hero"
import { heroes } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { propByMark } from "@/src/sim/props"
import { rooms } from "@/src/sim/rooms"
import {
  gridWith,
  type Kind,
  type Plan,
  readPicture,
  type RoomTemplate,
  type Side,
  SIDES,
} from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { foeByMark, kindOf } from "@/src/sim/stepFoes"
import { holdOnLedges } from "@/src/sim/stepFurniture"
import type { Stats } from "@/src/sim/stats"

const doorsOf = ({ doors }: Plan) => SIDES.filter((side) => doors[side])

/** The slowest hero has to get everywhere too. All jump equally high. */
const SLOW: Stats = {
  ...heroes.bellguard.stats,
  speed: Math.min(...Object.values(heroes).map(({ stats }) => stats.speed)),
}

type Spot = Readonly<{ x: number; y: number }>
type Trip = Readonly<{ doors: Side[]; stop: Spot | null }>
/** What a search went through: where it stood, and what led where. */
type Found = Readonly<{
  reached: ReadonlySet<Side>
  spots: readonly Spot[]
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

const doorAt = (hero: Hero): Side | null => {
  const middle = hero.y - hero.height / 2
  if (hero.x < 0) return "left"
  if (hero.x > ROOM_COLUMNS * CELL) return "right"
  if (middle < 0) return "top"
  if (middle > ROOM_ROWS * CELL) return "bottom"
  return null
}

const touchesSpikes = (hero: Hero, plan: Plan) =>
  [-1, 0, 1].some(
    (part) =>
      cellAt(
        plan.grid,
        Math.floor((hero.x + (part * hero.width) / 2.2) / CELL),
        Math.floor((hero.y - 1) / CELL),
      ) === "spikes",
  )

/** A run in this room, with its furniture at rest: it may hold the hero. */
const restingIn = (plan: Plan, furniture: RoomTemplate["furniture"]): Run => {
  const run = newRun()
  run.rooms[run.at] = createRoom(plan, SIDES, 0, furniture)
  return run
}
const NO_RIDE = { x: 0, y: 0 }

const attempt = (
  run: Run,
  plan: Plan,
  from: Spot,
  { way, after, turnAt, keys }: Try,
  avoidsSpikes: boolean,
): Trip => {
  const hero = createHero(from.x, from.y, SLOW)
  hero.isGrounded = true
  run.hero = hero
  for (let step = 0; step < 90; step += 1) {
    const now = step < turnAt ? way : after
    const input: Input = {
      ...NO_INPUT,
      left: now < 0,
      right: now > 0,
      jump: keys.jump,
      down: keys.down && step < turnAt,
    }
    const wasGrounded = hero.isGrounded
    stepHero(hero, SLOW, input, plan.grid, [])
    holdOnLedges(run, wasGrounded, NO_RIDE)
    const door = doorAt(hero)
    if (door) return { doors: [door], stop: null }
    if (avoidsSpikes && touchesSpikes(hero, plan))
      return { doors: [], stop: null }
    if (step > turnAt && hero.isGrounded) break
  }
  return {
    doors: [],
    stop: hero.isGrounded ? { x: hero.x, y: hero.y } : null,
  }
}

/** Which doors a hero gets to from a place, by the real movement. */
const createSearch = (
  plan: Plan,
  furniture: RoomTemplate["furniture"],
  avoidsSpikes = true,
) => {
  const run = restingIn(plan, furniture)
  const trips = new Map<string, Trip[]>()
  const keyOf = ({ x, y }: Spot) => `${Math.round(x / 30)},${Math.round(y)}`
  const tripsFrom = (spot: Spot) => {
    const key = keyOf(spot)
    const known = trips.get(key)
    if (known) return known
    const found = TRIES.map((what) =>
      attempt(run, plan, spot, what, avoidsSpikes),
    )
    trips.set(key, found)
    return found
  }
  return (from: Spot): Found => {
    const reached = new Set<Side>()
    const seen = new Set([keyOf(from)])
    const open = [from]
    const spots: Spot[] = []
    for (let spot = open.pop(); spot; spot = open.pop()) {
      spots.push(spot)
      for (const { doors, stop } of tripsFrom(spot)) {
        for (const door of doors) reached.add(door)
        if (!stop || seen.has(keyOf(stop))) continue
        seen.add(keyOf(stop))
        open.push(stop)
      }
    }
    return { reached, spots }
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
const standAt = (plan: Plan, side: Side): Spot => {
  const door = plan.doors[side]
  if (!door) throw new Error(`No door at the ${side}`)
  const middle = (door.left + door.right) / 2
  if (side === "left") return { x: door.right + CELL, y: door.bottom }
  if (side === "right") return { x: door.left - CELL, y: door.bottom }
  if (side === "bottom") return { x: middle, y: door.top - CELL }
  const hero = createHero(middle, door.bottom + CELL, SLOW)
  while (!hero.isGrounded) stepHero(hero, SLOW, NO_INPUT, plan.grid, [])
  return { x: hero.x, y: hero.y }
}

/** A hero that has just come in by a door, at the one end of it and the other. */
const entrances = (name: string, plan: Plan, side: Side) =>
  [0, ROOM_COLUMNS * CELL].map((x) => {
    const run = newRun()
    const room = run.castle.rooms.length - 1
    Object.assign(run.castle.rooms[room], { template: name })
    run.rooms[room] = createRoom(plan, doorsOf(plan), 0)
    run.hero.x = x
    enterRoom(run, room, side)
    return { hero: run.hero, foes: run.rooms[room].foes }
  })

/**
 * Tests all rooms of these kinds. It takes a while, so the halls have a file of
 * their own, and the two run at once.
 */
export const testRooms = (isKind: (kind: Kind) => boolean) => {
  const templates = Object.entries(rooms).filter(([, { kind }]) => isKind(kind))
  describe.each(templates)("the room %s", (name, template) => {
    const plan = readPicture(template.picture)
    // A search takes a while, so those that would find the same are one.
    const has = (cell: Cell) => plan.grid.some((cells) => cells.includes(cell))
    const bare = withoutLeaves(plan)
    const { furniture }: RoomTemplate = template
    const search = createSearch(plan, furniture)
    const bareSearch = has("leaf") ? createSearch(bare, furniture) : search
    const inSpikes = has("spikes")
      ? createSearch(bare, furniture, false)
      : bareSearch

    it("fills the screen", () => {
      expect(plan.grid).toHaveLength(ROOM_ROWS)
      for (const row of plan.grid) expect(row).toHaveLength(ROOM_COLUMNS)
    })

    it.each([
      ["with", search],
      ["without", bareSearch],
    ])("has every door in reach of a basic jump %s its leaves", (_, now) => {
      const sides = doorsOf(plan)
      for (const side of sides) {
        const { reached } = now(standAt(plan, side))
        const others = sides.filter((other) => other !== side)
        expect([...reached], `from the ${side}`).toEqual(
          expect.arrayContaining(others),
        )
      }
    })

    it("has every jar and chest in reach", () => {
      const [side] = doorsOf(plan)
      const { spots } = search(standAt(plan, side))
      for (const { mark, x, y } of plan.marks) {
        if (!propByMark(mark)) continue
        const isNear = spots.some(
          (spot) =>
            spot.y === y && Math.abs(spot.x - x) < heroes.miller.stats.reach,
        )
        expect(isNear, `${mark} at ${x / CELL}, ${y / CELL}`).toBe(true)
      }
    })

    it("has a way out of every place that a hero can fall into", () => {
      const [side] = doorsOf(bare)
      for (const spot of inSpikes(standAt(bare, side)).spots) {
        const { reached } = inSpikes(spot)
        const { x, y } = spot
        expect(reached.size, `from ${x / CELL}, ${y / CELL}`).toBeGreaterThan(0)
      }
    })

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

    it("has no foe at a door that a hero comes in by", () => {
      for (const side of doorsOf(plan)) {
        for (const { hero, foes } of entrances(name, plan, side)) {
          const { left, right, top, bottom } = boxOf(hero)
          const near: Box = {
            left: left - CELL,
            right: right + CELL,
            top,
            bottom,
          }
          for (const foe of foes) {
            const where = `${foe.kind} at the ${side}, ${foe.x / CELL}`
            expect(overlaps(near, boxOf(foe)), where).toBe(false)
          }
        }
      }
    })

    it("has no spikes where a hero comes in", () => {
      for (const side of doorsOf(plan)) {
        for (const { hero } of entrances(name, plan, side)) {
          const { left, right } = boxOf(hero)
          const isPricked = hasSpikes(plan.grid, left, right, hero.y - 1)
          expect(isPricked, side).toBe(false)
        }
      }
    })

    it("has one opening at most on each side, three cells high", () => {
      for (const side of ["left", "right"] as const) {
        const door = plan.doors[side]
        if (door) expect(door.bottom - door.top, side).toBe(3 * CELL)
      }
    })

    it("is closed all round when its doors are walled up", () => {
      const grid = gridWith(plan, [])
      const edge = [
        ...grid[0],
        ...grid[ROOM_ROWS - 1],
        ...grid.flatMap((row) => [row[0], row[ROOM_COLUMNS - 1]]),
      ]
      expect(new Set(edge)).toEqual(new Set(["solid"]))
    })
  })
}
