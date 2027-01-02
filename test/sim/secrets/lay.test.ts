import { describe, expect, it } from "vitest"
import { secrets } from "@/src/sim/secrets"
import { oddments } from "@/src/sim/secrets/oddments"
import { CELL } from "@/src/sim/grid"
import { rooms } from "@/src/sim/rooms"
import {
  FEWEST,
  FIRST_COUNT,
  FIRST_ONES,
  LARGE,
  MOST,
  MOST_LARGE,
} from "@/src/sim/secrets/lay"
import { ODDMENT_NAMES, SECRET_NAMES } from "@/src/sim/secrets/names"
import {
  countPanes,
  isWhole,
  PANES_EACH,
  type Panes,
} from "@/src/sim/secrets/window"
import { FAMILY_STEPS } from "@/src/sim/secrets/family"
import { createFoe } from "@/src/sim/stepFoes"
import { homeOf } from "@/src/sim/folk/ajar"
import { hurtHero } from "@/src/sim/hurt"
import { drawRun, newRun, play, playUntil } from "../play"
import { allBut, castleWith, goTo, keepsakeOf, partOf, standAt } from "./hide"
import { isOddment, partsOf, pieceIn, solve } from "@/src/sim/secrets/secret"
import { askedOf } from "@/src/sim/stepFurniture"

const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1)
/** To look at only: whoever plays on in one needs a castle of its own. */
const RUNS = Array.from({ length: 150 }, (_, i) => newRun({ seed: i + 1 }))

describe("the secrets of a castle", () => {
  it("are many, both large and small, and all of other kinds", () => {
    let few = 0
    for (const gone of [1, 30]) {
      for (const seed of SEEDS) {
        const { laid } = newRun({ seed, gone }).secrets
        // The smallest castles hardly ever have a place less than it takes.
        expect(laid.length).toBeGreaterThanOrEqual(FEWEST - 1)
        if (laid.length < FEWEST) few += 1
        expect(laid.length).toBeLessThanOrEqual(MOST)
        const kinds = laid.map(({ kind }) => kind)
        expect(new Set(kinds).size).toBe(kinds.length)
        const large = kinds.filter((kind) => LARGE.some((one) => one === kind))
        expect(large.length).toBeLessThanOrEqual(MOST_LARGE)
        expect(laid.some(({ kind }) => isOddment(kind))).toBe(true)
        expect(laid.some(({ kind }) => !isOddment(kind))).toBe(true)
      }
    }
    expect(few).toBeLessThanOrEqual(SEEDS.length / 10)
  })

  it("lie in rooms with a dare too, as that sleeps until somebody wakes it", () => {
    const isThere = SEEDS.some((seed) => {
      const { castle, secrets: hidden } = newRun({ seed, part: 1, gone: 9 })
      return hidden.laid.some(
        ({ room }) => castle.rooms[room].template === "paperVault",
      )
    })
    expect(isThere).toBe(true)
  })

  it("have rooms of their own while there are any", () => {
    let shared = 0
    for (const seed of SEEDS) {
      const { castle, secrets: hidden } = newRun({ seed })
      const { laid } = hidden
      const rooms = laid.flatMap(({ room, sign, way }) => [
        room,
        ...(sign ? [sign.room] : []),
        ...(way ? [way.to] : []),
      ])
      if (laid.length > FEWEST) expect(new Set(rooms).size).toBe(rooms.length)
      else if (new Set(rooms).size < rooms.length) shared += 1
      expect(rooms).not.toContain(castle.boss)
    }
    expect(shared).toBeLessThan(SEEDS.length / 2)
  })

  /** Of each kind of hall, how many there were, and how many without a secret. */
  const seen = new Map<string, { all: number; empty: number }>()

  // Each part builds castles for a second. What they have in common is judged below.
  it.each([0, 1, 2, 3, 4])("have halls to lie in: part %i", (part) => {
    for (let seed = part || 5; seed <= 300; seed += 5) {
      const run = newRun({ seed, part, gone: 12, known: {} })
      const { castle, secrets: hidden, finds } = run
      const used = new Set(
        hidden.laid.flatMap(({ room, sign, way }) => [
          room,
          sign?.room,
          way?.to,
        ]),
      )
      for (const [room, { template }] of castle.rooms.entries()) {
        const isEnd = [castle.start, castle.boss, castle.lodger].includes(room)
        const isLived =
          finds.seller?.room === room ||
          run.rooms[room].visitor ||
          run.folk.guests.some((guest) => guest.room === room)
        if (isEnd || isLived || rooms[template].kind !== "hall") continue
        const count = seen.get(template) ?? { all: 0, empty: 0 }
        count.all += 1
        if (!used.has(room)) count.empty += 1
        seen.set(template, count)
      }
    }
    expect(seen.size).toBeGreaterThan(0)
  })

  it("leave no kind of hall out, or one learns where not to look", () => {
    for (const [template, { all, empty }] of seen) {
      if (all < 10) continue
      expect(empty / all, template).toBeLessThan(0.6)
    }
  })

  it("leave a lodger alone", () => {
    for (const seed of SEEDS) {
      const run = newRun({ seed, candles: ["lodger"] })
      const taken = run.secrets.laid.map(({ room }) => room)
      expect(taken).not.toContain(run.castle.lodger)
    }
  })

  it("are all there now and then", () => {
    const kinds = new Set(
      RUNS.flatMap(({ secrets: { laid } }) => laid.map(({ kind }) => kind)),
    )
    expect([...kinds].sort()).toEqual(
      [...SECRET_NAMES, ...ODDMENT_NAMES].sort(),
    )
  })

  it("are the same for the same seed, and leave the rest as it is", () => {
    const [one, other] = [1, 2].map(() => drawRun({ seed: 3 }))
    expect(one.secrets).toEqual(other.secrets)
    const without = newRun({ seed: 3, panes: allBut("inTurn") })
    expect(without.random).toBe(one.random)
    expect(without.rooms.map(({ props }) => props).slice(0, 5)).toEqual(
      one.rooms.map(({ props }) => props).slice(0, 5),
    )
  })

  it("are first those whose panes are still missing", () => {
    for (const seed of SEEDS) {
      const { laid } = newRun({ seed, panes: allBut("inTurn") }).secrets
      if (laid.some(({ kind }) => kind === "inTurn"))
        expect(laid[0].kind).toBe("inTurn")
    }
  })

  it("don't show on the map: nothing leads to a room behind a room", () => {
    for (const seed of SEEDS) {
      const { castle } = newRun({ seed, panes: allBut("roomBehind") })
      const hidden = castle.rooms.findIndex(
        ({ template }) => rooms[template].kind === "hidden",
      )
      const leads = castle.rooms.flatMap(({ exits }) =>
        exits.map(({ to }) => to),
      )
      expect(leads).not.toContain(hidden)
      expect(castle.rooms[hidden]?.exits ?? []).toEqual([])
    }
  })

  it("open no way out of a room that shuts its gates", () => {
    const besieged = SEEDS.flatMap((seed) =>
      (["sealedDoor", "roomBehind"] as const).flatMap((kind) => {
        const run = newRun({ seed, panes: allBut(kind) })
        return run.secrets.laid.flatMap(({ room, way }) =>
          way ? [run.rooms[room], run.rooms[way.to]] : [],
        )
      }),
    )
    expect(besieged.length).toBeGreaterThan(0)
    expect(besieged.filter(({ siege }) => siege)).toEqual([])
  })

  it("keep clear of a lectern", () => {
    for (const seed of SEEDS) {
      const run = newRun({ seed })
      for (const laid of run.secrets.laid) {
        for (const { x, y } of run.rooms[laid.room].lecterns) {
          for (const part of partsOf(run, laid)) {
            if (part.y !== y) continue
            expect(Math.abs(part.x - x)).toBeGreaterThan(CELL)
          }
        }
      }
    }
  })

  it("are out of reach of every trap that isn't asleep", () => {
    let near = 0
    for (const [i, run] of RUNS.entries()) {
      for (const laid of run.secrets.laid) {
        const { room, parts, sign } = laid
        const all = [
          ...parts.map((id) => ({ room, id })),
          ...(sign ? [{ room: sign.room, id: sign.piece }] : []),
        ]
        for (const { room: at, id } of all) {
          const traps = run.rooms[at].traps.filter(({ isAsleep }) => !isAsleep)
          const piece = pieceIn(run, at, id)
          if (!piece || traps.length === 0) continue
          near += 1
          for (const { box } of traps) {
            const isIn =
              piece.x > box.left &&
              piece.x < box.right &&
              piece.y > box.top &&
              piece.y <= box.bottom
            expect(isIn, `${laid.kind}, seed ${i + 1}`).toBe(false)
          }
        }
      }
    }
    expect(near).toBeGreaterThan(0)
  })

  it("never glint, as what does is no secret", () => {
    for (const name of SECRET_NAMES) {
      const { run, laid } = castleWith(name)
      const all = [
        ...laid.parts.map((id) => ({ room: laid.room, id })),
        { room: laid.keptIn, id: laid.keepsake },
        ...(laid.sign ? [{ room: laid.sign.room, id: laid.sign.piece }] : []),
      ]
      for (const { room, id } of all) {
        run.at = room
        const piece = pieceIn(run, room, id)
        if (piece) expect(askedOf(piece, run)).toEqual([])
      }
    }
  })

  it("are first those whose line of the recipe is still missing", () => {
    const recipe = ODDMENT_NAMES.filter((name) => name !== "frontRow")
    const has = SEEDS.filter((seed) =>
      newRun({ seed, recipe }).secrets.laid.some(
        ({ kind }) => kind === "frontRow",
      ),
    )
    expect(has.length).toBeGreaterThan(SEEDS.length * 0.8)
  })

  it("are a few easy ones for the first heir, where nothing new is taught", () => {
    for (const seed of SEEDS) {
      const run = newRun({ seed, gone: 0 })
      const { laid } = run.secrets
      expect(laid).toHaveLength(FIRST_COUNT)
      for (const { kind, room } of laid) {
        expect(FIRST_ONES).toContain(kind)
        expect(room).not.toBe(run.castle.start)
        expect(room).not.toBe(run.castle.boss)
      }
    }
  })

  it("leave those who live in the castle alone", () => {
    let homes = 0
    for (const seed of SEEDS) {
      const run = newRun({ seed, known: {} })
      const lived = run.folk.guests.map(({ room }) => room)
      homes += lived.length
      for (const { room, sign, way } of run.secrets.laid) {
        expect(lived).not.toContain(room)
        expect(lived).not.toContain(sign?.room)
        expect(lived).not.toContain(way?.to)
      }
    }
    expect(homes).toBeGreaterThan(0)
  })

  it("keep clear of the wall that Ajar belongs in", () => {
    let near = 0
    for (let seed = 240; seed <= 310; seed += 1) {
      const run = newRun({ seed, known: {} })
      const ajar = run.folk.guests.find(({ name }) => name === "ajar")
      if (!ajar) continue
      const home = homeOf(ajar)
      for (const laid of run.secrets.laid) {
        if (laid.room !== home.room) continue
        near += 1
        for (const part of partsOf(run, laid)) {
          const isBeside =
            part.y === home.y && Math.abs(part.x - home.x) <= 2 * CELL
          expect(isBeside, `${laid.kind}, seed ${seed}`).toBe(false)
        }
      }
    }
    expect(near).toBeGreaterThan(0)
  })

  it("don't hide what lies there to be worn", () => {
    let near = 0
    for (const [i, run] of RUNS.entries()) {
      for (const laid of run.secrets.laid) {
        for (const { room, x, y } of run.gear.lying) {
          if (room !== laid.room) continue
          near += 1
          for (const part of partsOf(run, laid)) {
            const isBeside = part.y === y && Math.abs(part.x - x) <= CELL
            expect(isBeside, `${laid.kind}, seed ${i + 1}`).toBe(false)
          }
        }
      }
    }
    expect(near).toBeGreaterThan(0)
  })

  it("are never needed: no way on is walled up for them", () => {
    for (const seed of SEEDS) {
      const { castle } = newRun({ seed })
      const seen = new Set([castle.start])
      for (const room of seen) {
        for (const { to } of castle.rooms[room].exits) seen.add(to)
      }
      expect(seen.has(castle.boss)).toBe(true)
    }
  })

  it.each([...Object.entries(secrets), ...Object.entries(oddments)])(
    "say how one could know of %s",
    (_, { sign, answer }) => {
      expect(sign.length).toBeGreaterThan(20)
      expect(answer.length).toBeGreaterThan(20)
    },
  )
})

describe("a pane of the great window", () => {
  const take = (panes: Panes) => {
    const { run, laid } = castleWith("mothShelf")
    run.panes = panes
    goTo(run, laid.room)
    solve(run, laid)
    const keepsake = keepsakeOf(run, laid)
    const events = playUntil(run, () => {
      const { hero } = run
      standAt(run, keepsake.x, keepsake.y + hero.height / 2)
      return keepsake.state === "taken"
    })
    return { run, events, part: partOf(run, laid) }
  }
  const whatsIn = (events: ReturnType<typeof take>["events"]) =>
    events.flatMap((event) => (event.type === "secret" ? [event.what] : []))

  it("is there from then on", () => {
    const { run, events } = take({})
    expect(run.panes).toEqual({ mothShelf: 1 })
    expect(whatsIn(events)).toContain("pane")
  })

  it("is gold when the family has it already", () => {
    const { run, events } = take({ mothShelf: PANES_EACH })
    expect(countPanes(run.panes)).toBe(PANES_EACH)
    expect(whatsIn(events)).toContain("again")
    const isGold = () => run.gold > 0 || run.rooms[run.at].loot.length > 0
    expect(isGold()).toBe(true)
  })

  it("may be the last one", () => {
    const { run, events } = take({ ...allBut("mothShelf"), mothShelf: 1 })
    expect(isWhole(run.panes)).toBe(true)
    expect(whatsIn(events)).toContain("whole")
  })
})

describe("the family", () => {
  const fall = (panes: Panes) => {
    const run = newRun({ panes })
    const { hero } = run
    const foe = createFoe("omnibus", 500, hero.x + 300, hero.y)
    foe.health = 1000
    run.rooms[run.at].foes = [foe]
    hero.safeSteps = 0
    hero.health = 1
    hurtHero(run, 50, hero.x + 10)
    return { run, foe }
  }

  it("doesn't come before the window is whole", () => {
    const { run } = fall(allBut("inTurn"))
    play(run, {}, 60)
    expect(run.ending).toBe("fallen")
  })

  it("comes when an heir falls, and strikes the foes", () => {
    const { run, foe } = fall(allBut(null))
    play(run, {}, 60)
    expect(run.ending).toBeNull()
    expect(run.hero.health).toBeGreaterThan(1)
    play(run, {}, FAMILY_STEPS)
    expect(foe.health).toBeLessThan(1000)
  })

  it("comes only once", () => {
    const { run } = fall(allBut(null))
    play(run, {}, FAMILY_STEPS + 60)
    run.hero.safeSteps = 0
    run.hero.health = 1
    hurtHero(run, 50, run.hero.x + 10)
    play(run, {}, 60)
    expect(run.ending).toBe("fallen")
  })
})
