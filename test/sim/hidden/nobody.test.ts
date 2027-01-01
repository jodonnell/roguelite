import { describe, expect, it } from "vitest"
import type { Direction } from "@/src/sim/body"
import { nobodyIn } from "@/src/sim/foes/nobodyMind"
import { createLore, type Lore } from "@/src/sim/hidden/lore"
import { arrive } from "@/src/sim/hidden/goIn"
import { BED_PART, partOf, UNDER_BED, WORN } from "@/src/sim/hidden/nobody"
import { lampOf } from "@/src/sim/hidden/leadLamp"
import { createLegacy, learnedIn } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import type { Piece } from "@/src/sim/furniture/piece"
import { fellFoe } from "../deeds/fell"
import { newRun, play, playUntil } from "../play"
import { goTo, standAt } from "../secrets/hide"

const LEAD = ["leftBehind", "leadBed"]
const leadIn = (run: Run) =>
  run.rooms.flatMap(({ pieces }, room) =>
    pieces
      .filter(({ kind }) => LEAD.includes(kind))
      .map((piece) => ({ piece, room })),
  )

/** A castle of this part, with its thing of lead, and the hero in that room. */
const before = (part: number, lore: Partial<Lore> = {}) => {
  for (let seed = 1; seed < 40; seed += 1) {
    const known = { ...createLore(), hasWon: true, ...lore }
    const run = newRun({ seed, part, lore: known })
    const [found] = leadIn(run)
    if (!found) continue
    goTo(run, found.room)
    return { run, ...found }
  }
  throw new Error("There is nothing of lead")
}

const strike = (run: Run, x: number, y: number, way: Direction) => {
  standAt(run, x - way * 56, y)
  run.hero.facing = way
  play(run, {}, 24)
  return play(run, { attack: true }, 24)
}
/** From where it hangs to the thing. */
const swing = (run: Run, piece: Piece, way: Direction = -1) =>
  strike(run, lampOf(piece).x, piece.y, way)
const words = (events: Run["events"]) =>
  events.flatMap((one) => (one.type === "furniture" ? [one.what] : []))

describe("things that are only lead", () => {
  it("are one in each of their parts, for every family but the first ringer", () => {
    const parts = [...WORN.map(partOf), BED_PART]
    expect(new Set(parts).size).toBe(4)
    for (const part of parts) {
      const seeds = [1, 2, 3, 4, 5, 6]
      const runs = seeds.map((seed) =>
        newRun({ seed, part, lore: createLore() }),
      )
      const counts = runs.map((run) => leadIn(run).length)
      expect(Math.max(...counts)).toBe(1)
      expect(counts.filter((count) => count === 1).length).toBeGreaterThan(4)
    }
    expect(leadIn(newRun({ gone: 0, lore: createLore() }))).toEqual([])
  })

  it("have a lamp that nobody can light before the family has won", () => {
    const { run, piece } = before(0, { hasWon: false })
    expect(words(swing(run, piece))).toContain("cold")
    play(run, {}, 60)
    expect(piece.turn).toBe(0)
  })

  it("have one that burns for all who come after a win", () => {
    const run = newRun({ lore: createLore() })
    const legacy = createLegacy(1)
    expect(learnedIn(legacy, run).lore.hasWon).toBe(false)
    run.ending = "won"
    const won = learnedIn(legacy, run)
    expect(won.lore.hasWon).toBe(true)
    const next = newRun({ lore: won.lore })
    next.ending = "fallen"
    expect(learnedIn(won, next).lore.hasWon).toBe(true)
  })

  it("are glass for a while, once the lamp is struck over to them", () => {
    const { run, piece } = before(0)
    swing(run, piece, 1)
    play(run, {}, 60)
    expect(piece.turn).toBe(0)
    swing(run, piece)
    playUntil(run, () => piece.turn === 1)
    playUntil(run, () => piece.turn === 0)
  })

  it.each(WORN)(
    "give the family the %s, if struck while they are lit",
    (one) => {
      const { run, piece } = before(partOf(one))
      strike(run, piece.x, piece.y, 1)
      expect(run.hidden.lore?.worn).toEqual([])
      swing(run, piece)
      playUntil(run, () => piece.turn === 1)
      expect(words(strike(run, piece.x, piece.y, 1))).toContain("taken")
      expect(run.hidden.lore?.worn).toEqual([one])
    },
  )

  it("aren't there any more for those who have them", () => {
    const lore = { ...createLore(), worn: [WORN[0]] }
    const run = newRun({ part: partOf(WORN[0]), lore })
    expect(leadIn(run)).toEqual([])
  })
})

describe("the bed of lead", () => {
  const kneel = (lore: Partial<Lore>, isLit = true) => {
    const { run, piece } = before(BED_PART, lore)
    if (isLit) {
      swing(run, piece)
      playUntil(run, () => piece.turn === 1)
    }
    standAt(run, piece.x, piece.y)
    return { run, events: play(run, { down: true }, 120) }
  }

  it("has nobody under it, as long as he has nothing to wear", () => {
    const { run, events } = kneel({ worn: [WORN[0]] })
    expect(words(events).filter((word) => word === "empty")).toHaveLength(1)
    expect(nobodyIn(run)).toBeUndefined()
  })

  it("is there for all who have dressed him, also where the map is full", () => {
    const lore = { ...createLore(), worn: [...WORN] }
    for (const seed of [4, 69, 134, 151]) {
      const run = newRun({ seed, part: BED_PART, gone: 30, lore })
      const way = run.hidden.ways.find(({ kind }) => kind === UNDER_BED)
      expect(leadIn(run), `${seed}`).toHaveLength(1)
      if (!way) throw new Error("It leads nowhere")
      // It shares no place on the map with another.
      const places = run.castle.rooms.flatMap(({ column, row }, room) =>
        run.rooms[room].screens.map(
          (one) => `${column + one.column},${row + one.row}`,
        ),
      )
      expect(new Set(places).size).toBe(places.length)
      arrive(run, way)
      expect(nobodyIn(run)).toBeDefined()
    }
  })

  it("is no bed at all without a light", () => {
    const { run, events } = kneel({ worn: [...WORN] }, false)
    expect(words(events)).not.toContain("empty")
    expect(nobodyIn(run)).toBeUndefined()
  })

  it("leads to him, and out again once he is beaten", () => {
    const { run } = kneel({ worn: [...WORN] })
    const him = nobodyIn(run)
    if (!him) throw new Error("He isn't there")
    const host = run.castle.rooms[run.at].exits[0].to
    const [door] = run.rooms[run.at].doors
    const toDoor = { [door.side]: true }
    play(run, toDoor, 1)
    fellFoe(run, him)
    expect(run.deeds.done).toContain("nobodyDidIt")
    playUntil(run, () => run.freeze === 0)
    standAt(run, (door.box.left + door.box.right) / 2, door.box.bottom)
    play(run, toDoor, 60, ({ at }) => at === host)
    expect(run.at).toBe(host)
    expect(run.ending).toBeNull()
  })
})
