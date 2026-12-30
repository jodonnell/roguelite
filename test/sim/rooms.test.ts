import { describe, expect, it } from "vitest"
import { CELL, cellAt, ROOM_COLUMNS, ROOM_ROWS } from "@/src/sim/grid"
import { createHero, type Hero, stepHero } from "@/src/sim/hero"
import { heroes } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { rooms } from "@/src/sim/rooms"
import {
  gridWith,
  type Kind,
  type Plan,
  readPicture,
  type Side,
  SIDES,
} from "@/src/sim/rooms/template"
import type { Stats } from "@/src/sim/stats"

const templates = Object.entries(rooms)
const doorsOf = ({ doors }: Plan) => SIDES.filter((side) => doors[side])

/** The slowest hero has to get everywhere too. All jump equally high. */
const SLOW: Stats = {
  ...heroes.bellguard.stats,
  speed: Math.min(...Object.values(heroes).map(({ stats }) => stats.speed)),
}

type Spot = Readonly<{ x: number; y: number }>
type Trip = Readonly<{ doors: Side[]; stop: Spot | null }>

/** What a hero may try from where it stands: one jump or run, turning once. */
const TRIES = ([1, -1, 0] as const).flatMap((way) =>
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

const attempt = (plan: Plan, from: Spot, { way, after, turnAt, keys }: Try) => {
  const hero = createHero(from.x, from.y, SLOW)
  hero.isGrounded = true
  for (let step = 0; step < 90; step += 1) {
    const now = step < turnAt ? way : after
    const input: Input = {
      ...NO_INPUT,
      left: now < 0,
      right: now > 0,
      jump: keys.jump,
      down: keys.down && step < turnAt,
    }
    stepHero(hero, SLOW, input, plan.grid, [])
    const door = doorAt(hero)
    if (door) return { doors: [door], stop: null }
    if (touchesSpikes(hero, plan)) return { doors: [], stop: null }
    if (step > turnAt && hero.isGrounded) break
  }
  return {
    doors: [],
    stop: hero.isGrounded ? { x: hero.x, y: hero.y } : null,
  }
}

/** Which doors a hero gets to from a place, by the real movement. */
const createSearch = (plan: Plan) => {
  const trips = new Map<string, Trip[]>()
  const keyOf = ({ x, y }: Spot) => `${Math.round(x / 30)},${Math.round(y)}`
  const tripsFrom = (spot: Spot) => {
    const key = keyOf(spot)
    const known = trips.get(key)
    if (known) return known
    const found = TRIES.map((what) => attempt(plan, spot, what))
    trips.set(key, found)
    return found
  }
  return (from: Spot): Set<Side> => {
    const reached = new Set<Side>()
    const seen = new Set([keyOf(from)])
    const open = [from]
    for (let spot = open.pop(); spot; spot = open.pop()) {
      for (const { doors, stop } of tripsFrom(spot)) {
        for (const door of doors) reached.add(door)
        if (!stop || seen.has(keyOf(stop))) continue
        seen.add(keyOf(stop))
        open.push(stop)
      }
    }
    return reached
  }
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

describe.each(templates)("the room %s", (_, template) => {
  const plan = readPicture(template.picture)

  it("fills the screen", () => {
    expect(plan.grid).toHaveLength(ROOM_ROWS)
    for (const row of plan.grid) expect(row).toHaveLength(ROOM_COLUMNS)
  })

  it("has every door in reach of a basic jump, from every other door", () => {
    const search = createSearch(plan)
    const sides = doorsOf(plan)
    for (const side of sides) {
      const reached = search(standAt(plan, side))
      const others = sides.filter((other) => other !== side)
      expect([...reached], `from the ${side}`).toEqual(
        expect.arrayContaining(others),
      )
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

describe("the rooms together", () => {
  const plansOf = (kind: Kind) =>
    templates
      .filter(([, template]) => template.kind === kind)
      .map(([, template]) => readPicture(template.picture))
  const fits = (kind: Kind, sides: Side[]) =>
    plansOf(kind).some(({ doors }) => sides.every((side) => doors[side]))

  it("has a start and a hall for doors on all sides", () => {
    expect(fits("start", [...SIDES])).toBe(true)
    expect(fits("hall", [...SIDES])).toBe(true)
  })

  it("has a treasure room for a door on any side", () => {
    for (const side of SIDES) expect(fits("treasure", [side])).toBe(true)
  })

  it("has a boss room to walk into from the left and from the right", () => {
    expect(fits("boss", ["left"])).toBe(true)
    expect(fits("boss", ["right"])).toBe(true)
  })
})

describe("reading a room's picture", () => {
  const picture = `
#TT#
L..R
L.oR
##-#
##B#
`
  it("finds the doors, and what stands where", () => {
    const { doors, marks } = readPicture(picture)
    expect(doors.top).toEqual({
      left: CELL,
      right: 3 * CELL,
      top: 0,
      bottom: CELL,
    })
    expect(doors.left?.bottom).toBe(3 * CELL)
    expect(marks).toEqual([{ mark: "o", x: 2.5 * CELL, y: 3 * CELL }])
  })

  it("leaves open only the doors that lead somewhere", () => {
    const grid = gridWith(readPicture(picture), ["left"])
    expect(grid[1][0]).toBe("empty")
    expect(grid[1][3]).toBe("solid")
    expect(grid[0][1]).toBe("solid")
    expect(grid[4][2]).toBe("solid")
    // No hollow is left under the platforms over the door.
    expect(grid[3][2]).toBe("solid")
    expect(gridWith(readPicture(picture), ["bottom"])[3][2]).toBe("platform")
  })

  it("refuses a door that isn't at the edge", () => {
    expect(() => readPicture("####\n#.L#\n####")).toThrow(/door/)
  })
})
