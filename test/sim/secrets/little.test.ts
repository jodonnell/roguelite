import { describe, expect, it } from "vitest"
import { LAST_STEP, faceOf } from "@/src/sim/furniture/lostSteps"
import { LIFTS_STEPS } from "@/src/sim/furniture/lumpyMat"
import type { Piece } from "@/src/sim/furniture/piece"
import { bookAt, COMES_OUT, NEXT_STEPS } from "@/src/sim/furniture/pushyBooks"
import { BASKET } from "@/src/sim/furniture/restlessLid"
import { PRINT, READS_STEPS } from "@/src/sim/furniture/smallPrint"
import { birdAt } from "@/src/sim/furniture/stillBird"
import { CELL, cellAt } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { LITTLE_EACH, layLittle } from "@/src/sim/secrets/little/lay"
import {
  LITTLE_IN,
  LITTLE_NAMES,
  type LittleName,
} from "@/src/sim/secrets/little/names"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun, play } from "../play"
import { told } from "./hide"
import { goBeside, openHall, press, walkTo } from "./openHall"

const HEROES = Object.keys(heroes) as HeroName[]

/** One open hall with one of them in it. */
const hallWith = (kind: LittleName, hero: HeroName = "bellguard", seed = 1) => {
  const run = openHall(hero)
  run.gear.lying = []
  const keeper = { random: seed * 7919 }
  const at = layLittle({ run, keeper, rooms: [run.at] }, kind)
  const piece = run.rooms[run.at].pieces.find((one) => one.kind === kind)
  if (at === null || !piece) throw new Error(`There is no place for ${kind}`)
  return { run, piece }
}

const inside = ({ x }: Piece): 1 | -1 => (x > 32 * CELL ? -1 : 1)

/** Strikes something at this place until it has had enough. */
const strikeAt = (run: Run, piece: Piece, x: number, side: 1 | -1) => {
  const events = []
  for (let i = 0; i < 6 && !isOver(piece); i += 1) {
    // The lance of the warhorse is long, and has to be held further off.
    goBeside(run, x, side, [62, 110, 160][i % 3])
    events.push(...press(run, { attack: true }, 60))
  }
  return events
}
const ENDS = ["lifted", "lit", "open", "cut", "read", "done"]
const isOver = ({ state }: Piece) => ENDS.includes(state)

const jumpAndStrike = (run: Run, more: Partial<Input>) => [
  ...play(run, { jump: true }, 14),
  ...play(run, { jump: true, attack: true, ...more }, 3),
  ...play(run, {}, 70),
]

/** How each is answered, by the keys alone. */
const answers: Readonly<
  Record<LittleName, (run: Run, piece: Piece) => Run["events"]>
> = {
  lumpyMat(run, { x }) {
    walkTo(run, x)
    return play(run, { down: true }, LIFTS_STEPS + 5)
  },
  mothWick: (run, piece) => strikeAt(run, piece, piece.x, inside(piece)),
  lostSteps(run, piece) {
    walkTo(run, faceOf(piece) - piece.vx * 50)
    return Array.from({ length: 4 }, () => [
      ...play(run, piece.vx > 0 ? { right: true } : { left: true }, 1),
      ...press(run, { attack: true }, 60),
    ]).flat()
  },
  hungPurse(run, piece) {
    const events = []
    for (const [by, more] of [
      [0, { up: true }],
      [40, { up: true }],
      [62, {}],
      [110, {}],
    ] as const) {
      goBeside(run, piece.x, inside(piece), by)
      events.push(...jumpAndStrike(run, more))
      if (isOver(piece)) break
    }
    return events
  },
  stillBird(run, piece) {
    walkTo(run, piece.x)
    return strikeAt(run, piece, birdAt(piece, piece.length), inside(piece))
  },
  smallPrint(run, piece) {
    walkTo(run, piece.x + piece.vx * PRINT.note)
    return play(run, {}, READS_STEPS + 5)
  },
  pushyBooks(run, piece) {
    return COMES_OUT.flatMap((book) => {
      goBeside(run, bookAt(piece, book), 1)
      return press(run, { attack: true }, NEXT_STEPS + 50)
    })
  },
  restlessLid(run, piece) {
    const events = []
    walkTo(run, piece.x + inside(piece) * (BASKET.width / 2 + 40))
    for (let i = 0; i < 6 && !isOver(piece); i += 1) {
      // It steers for the middle of the lid, also in the air.
      for (let step = 0; step < 80; step += 1) {
        const off = piece.x - run.hero.x
        const keys = { right: off > 20, left: off < -20, jump: step < 24 }
        events.push(...play(run, keys, 1))
      }
    }
    return events
  },
}

describe("the little secrets", () => {
  for (const kind of LITTLE_NAMES) {
    it(`${kind} is found out by every hero with plain keys`, () => {
      for (const hero of HEROES) {
        const { run, piece } = hallWith(kind, hero)
        answers[kind](run, piece)
        expect(isOver(piece), `${kind} by ${hero}`).toBe(true)
        expect(run.hero.health).toBeGreaterThanOrEqual(run.stats.health - 6)
      }
    })

    it(`${kind} pays nothing twice, and nothing in a fight`, () => {
      const { run, piece } = hallWith(kind)
      answers[kind](run, piece)
      expect(told(answers[kind](run, piece), kind, "found")).toBe(false)
      const fight = hallWith(kind)
      const foe = createFoe("biter", 99, 2 * CELL, 3 * CELL)
      foe.heldSteps = 1e6
      fight.run.rooms[fight.run.at].foes.push(foe)
      fight.run.hero.safeSteps = 1e6
      answers[kind](fight.run, fight.piece)
      expect(isOver(fight.piece)).toBe(false)
    })
  }

  it("are in each part, in rooms of their own, and nobody meets one in the first castle", () => {
    const met = new Set<string>()
    let count = 0
    const SEEDS = 5
    for (const [part, names] of LITTLE_IN.entries()) {
      for (let seed = 1; seed <= SEEDS; seed += 1) {
        const run = newRun({ seed, part, last: LITTLE_IN.length - 1 })
        const here = run.rooms.flatMap(({ pieces }) =>
          pieces
            .map(({ kind }) => names.find((name) => name === kind))
            .filter((name) => name !== undefined),
        )
        for (const room of run.rooms) {
          const little = room.pieces.filter(({ kind }) =>
            (LITTLE_NAMES as readonly string[]).includes(kind),
          )
          expect(little.length).toBeLessThanOrEqual(1)
        }
        here.forEach((name) => met.add(name))
        count += here.length
      }
    }
    expect([...met].toSorted()).toEqual([...LITTLE_NAMES].toSorted())
    expect(count / (SEEDS * LITTLE_IN.length)).toBeGreaterThan(LITTLE_EACH - 1)
    const first = newRun({ gone: 0 })
    const kinds = first.rooms.flatMap(({ pieces }) => pieces.map((p) => p.kind))
    for (const name of LITTLE_NAMES) expect(kinds).not.toContain(name)
  })

  it("has footprints go into stone, and nowhere else", () => {
    const { run, piece } = hallWith("lostSteps")
    const column = Math.floor(piece.x / CELL) + piece.vx * LAST_STEP
    const { grid } = run.rooms[run.at]
    expect(cellAt(grid, column, piece.y / CELL - 1)).toBe("solid")
  })

  it("has two birds fly off, and the one of tin stay", () => {
    const { run, piece } = hallWith("stillBird")
    expect(piece.state).toBe("")
    walkTo(run, piece.x)
    expect(piece.state).toBe("alone")
  })
})
