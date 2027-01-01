import { cosOf, sinOf } from "@/src/sim/angles"
import type { HeroName } from "@/src/sim/heroes"

/*
 * How each hero cracks the window. What is drawn here is where it will cut, so it is what
 * tells one hero from the other.
 */

export type Point = readonly [x: number, y: number]
/** A crack runs along these points. */
export type Line = readonly Point[]

type Place = Readonly<{ x: number; y: number }>

/** Where a blow has landed, and by whom. */
type Landed = Readonly<{
  /** The middle of the foe, and the floor under it. */
  at: Place
  floor: number
  /** The middle of the hero. */
  from: Place
  way: 1 | -1
  /** Where the crack before this one has its end. */
  last: Place | null
  /** The middles of the cracks that are there, for what is laid side by side. */
  others: readonly Place[]
  /** A number that no other crack has, for how crooked it is. */
  seed: number
}>

type Shape = Readonly<{
  draw: (landed: Landed) => readonly Line[]
  /** What a break takes, as a part of a blow, and how hard it throws. */
  harm: number
  push: number
  /** How fast it throws up who is hit. */
  lift?: number
  /** For how long they see stars. */
  daze?: number
  /** So many steps there are at least from one crack to the next. */
  apart: number
}>

/** A number from -1 to 1 that only depends on these. */
const crooked = (seed: number, i: number) => {
  const wave = sinOf(seed * 127.1 + i * 311.7) * 43758.5453
  return (wave - Math.floor(wave)) * 2 - 1
}

/** From one place to another, not quite straight, as glass cracks. */
const jagged = (
  from: Place,
  to: Place,
  seed: number,
  by = 10,
  piece = 70,
): Line => {
  const long = Math.hypot(to.x - from.x, to.y - from.y) || 1
  const count = Math.max(1, Math.round(long / piece))
  const [aside, up] = [-(to.y - from.y) / long, (to.x - from.x) / long]
  return Array.from({ length: count + 1 }, (_, i) => {
    const off = i === 0 || i === count ? 0 : crooked(seed, i) * by
    const part = i / count
    return [
      from.x + (to.x - from.x) * part + aside * off,
      from.y + (to.y - from.y) * part + up * off,
    ]
  })
}

const around = (
  { x, y }: Place,
  reach: number,
  corners: number,
  turn = 0,
): Line =>
  Array.from({ length: corners + 1 }, (_, i) => {
    const angle = turn + (i / corners) * Math.PI * 2
    return [x + cosOf(angle) * reach, y + sinOf(angle) * reach]
  })

/** A crack that begins at the one before it, if that isn't too far. */
const joined = (last: Place | null, at: Place, within: number): Place | null =>
  last && Math.hypot(last.x - at.x, last.y - at.y) < within ? last : null

const CELL_REACH = 62
/** The six places around a cell of a comb. */
const besides = ({ x, y }: Place): Place[] =>
  Array.from({ length: 6 }, (_, i) => {
    const angle = ((i + 0.5) / 6) * Math.PI * 2
    const far = CELL_REACH * Math.sqrt(3)
    return { x: x + cosOf(angle) * far, y: y + sinOf(angle) * far }
  })

const DOOR = { wide: 64, high: 196 }

export const shapes: Readonly<Record<HeroName, Shape>> = {
  /** A ring, as a toll spreads, with a flaw in it. */
  bellguard: {
    draw: ({ at, seed }) => {
      const reach = 74 + (seed % 3) * 34
      const turn = crooked(seed, 1)
      const out = (far: number): Place => ({
        x: at.x + cosOf(turn) * far,
        y: at.y + sinOf(turn) * far,
      })
      const ring = around(at, reach, 12, turn).map(([x, y], i): Point => {
        // Its last corner is its first.
        const part = 1 + crooked(seed, 5 + (i % 12)) * 0.09
        return [at.x + (x - at.x) * part, at.y + (y - at.y) * part]
      })
      return [ring, jagged(out(0), out(reach + 46), seed)]
    },
    harm: 0.8,
    push: 1.2,
    apart: 8,
  },
  /** One long straight thread, through her and far beyond the tip. */
  grandmother: {
    draw: ({ at, from, way, seed }) => [
      jagged(
        { x: from.x - way * 190, y: at.y },
        { x: at.x + way * 330, y: at.y },
        seed,
        3,
        160,
      ),
    ],
    harm: 0.9,
    push: 0.5,
    apart: 10,
  },
  /** All of the floor gives way, and what stands on it goes up. */
  miller: {
    draw: ({ at, floor, seed }) => {
      const foot = { x: at.x, y: floor - 8 }
      const rays = [-1, -0.45, 0.45, 1].map((part, i) =>
        jagged(
          foot,
          { x: at.x + part * 250, y: floor - 8 - (1 - Math.abs(part)) * 210 },
          seed + i,
          16,
        ),
      )
      return rays
    },
    harm: 0.75,
    push: 0.5,
    lift: 17,
    apart: 10,
  },
  /** A stem from where she stands, with a flower at its end. */
  foxglove: {
    draw: ({ at, from, seed }) => {
      const petals = Array.from({ length: 5 }, (_, i) => {
        const angle = (i / 5) * Math.PI * 2 + crooked(seed, 2)
        const middle = {
          x: at.x + cosOf(angle) * 44,
          y: at.y + sinOf(angle) * 44,
        }
        return around(middle, 26, 6, angle)
      })
      return [jagged(from, at, seed, 20, 90), ...petals]
    },
    harm: 1,
    push: 0.6,
    apart: 12,
  },
  /** A track, from each that it has trampled to the next. */
  warhorse: {
    draw: ({ at, floor, last, way, seed }) => {
      const here = { x: at.x + way * 60, y: floor - 24 }
      const back = joined(last, here, 900) ?? {
        x: at.x - way * 220,
        y: floor - 24,
      }
      const shoe = around(here, 46, 8).slice(0, 7)
      return [jagged(back, here, seed, 20, 60), shoe]
    },
    harm: 0.9,
    push: 1.8,
    apart: 8,
  },
  /** Tiny ones, each of which begins where the last has ended. */
  magpie: {
    draw: ({ at, last, seed }) => {
      const here = {
        x: at.x + crooked(seed, 3) * 46,
        y: at.y + crooked(seed, 4) * 46,
      }
      const back = joined(last, here, 620) ?? { x: at.x - 50, y: at.y + 50 }
      return [jagged(back, here, seed, 7, 50)]
    },
    harm: 0.7,
    push: 0.3,
    apart: 16,
  },
  /** One cell after the other, until there is a comb. */
  beekeeper: {
    draw: ({ at, from, others, seed }) => {
      const far = (one: Place) => Math.hypot(one.x - at.x, one.y - at.y)
      const isFree = (one: Place) =>
        others.every(({ x, y }) => Math.hypot(one.x - x, one.y - y) > 60)
      const near = others.filter((one) => far(one) < 260).flatMap(besides)
      const [cell = at] = near.filter(isFree).sort((a, b) => far(a) - far(b))
      const comb = around(cell, CELL_REACH, 6)
      // The first of them hangs on a thread of honey from her dipper.
      return near.length > 0 ? [comb] : [comb, jagged(from, cell, seed, 12)]
    },
    harm: 0.7,
    push: 0.3,
    daze: 30,
    apart: 22,
  },
  /** A door that nobody has to open. It falls on them. */
  doorward: {
    draw: ({ at, floor, way, last }) => {
      const x = at.x + way * 20
      const foot = { x, y: floor - 4 }
      const back = joined(last, foot, 800) ?? { x: x - way * 230, y: floor - 4 }
      const [left, right] = [x - DOOR.wide, x + DOOR.wide]
      const top = floor - DOOR.high
      return [
        [
          [left, floor - 4],
          [left, top],
          [right, top],
          [right, floor - 4],
          [left, floor - 4],
        ],
        // A long sill, from the door before it.
        [
          [back.x, back.y],
          [x, floor - 4],
        ],
      ]
    },
    harm: 0.9,
    push: 0.9,
    daze: 70,
    apart: 10,
  },
  /** A cast of the line: up from the boat, over their heads and down. */
  angler: {
    draw: ({ at, from, way, seed }) => {
      const end = { x: at.x + way * 210, y: at.y + 40 }
      const line = Array.from({ length: 9 }, (_, i): Point => {
        const part = i / 8
        return [
          from.x + (end.x - from.x) * part,
          from.y +
            (end.y - from.y) * part -
            sinOf(part * Math.PI) * 130 +
            crooked(seed, i) * 5,
        ]
      })
      return [line, jagged({ x: at.x, y: at.y - 110 }, at, seed, 6, 50)]
    },
    harm: 1,
    push: 0.4,
    lift: 15,
    apart: 12,
  },
}
