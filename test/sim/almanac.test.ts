import { describe, expect, it } from "vitest"
import { almanacFor, type Custom, sinceOf, type Sort } from "@/src/sim/almanac"
import { ATTRACTIONS } from "@/src/sim/attractions"
import { type FoeName, foes } from "@/src/sim/foes"
import { drawHeirs, type Heir, statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type QuirkName, quirks } from "@/src/sim/quirks"
import { seedRandom } from "@/src/sim/random"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { startRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { type WeaponName, weapons } from "@/src/sim/weapons"

const CUSTOMS: readonly Custom[] = [...ATTRACTIONS, "finds", "pairs"]
/** The heirs for whom something opens. */
const TEN = 10
const HEIR: Heir = { name: "Wren", hero: "bellguard", quirk: "storyteller" }
const SEEDS = Array.from({ length: 25 }, (_, seed) => seed)

const runOf = (gone: number, seed: number) =>
  startRun({
    random: seedRandom(seed),
    heir: HEIR,
    stats: statsOf(HEIR, {}),
    color: 0,
    gone,
  })
const runsOf = (gone: number) => SEEDS.map((seed) => runOf(gone, seed))
/** From the second on, castles are never the same twice. */
const later = Array.from({ length: TEN - 1 }, (_, i) => i + 1)

const names: { readonly [One in Sort]?: readonly string[] } = {
  hero: Object.keys(heroes),
  quirk: Object.keys(quirks),
  foe: Object.keys(foes),
  weapon: Object.keys(weapons),
  room: Object.keys(rooms),
}
const all = (Object.keys(names) as Sort[]).flatMap((sort) =>
  (names[sort] ?? []).map((name) => ({ sort, name })),
)

/** All that one meets in a castle, or has to be told of when it isn't open. */
const foesIn = ({ rooms: built }: Run) => [
  ...new Set(
    built.flatMap(({ foes: here, siege }) => [
      ...here.map(({ kind }) => kind),
      ...(siege?.waves.flat() ?? []),
    ]),
  ),
]
const templatesIn = ({ castle }: Run) =>
  castle.rooms.map(({ template }) => template)
const weaponsIn = ({ rooms: built }: Run) =>
  built.flatMap(({ stands }) => stands.flatMap(({ weapon }) => weapon ?? []))

describe("the almanac", () => {
  it("opens everything by the tenth heir", () => {
    for (const { sort, name } of all) {
      expect(sinceOf(sort, name as never), name).toBeLessThan(TEN)
    }
  })

  it("has at most one new system for each heir", () => {
    for (let gone = 0; gone < TEN; gone += 1) {
      const fresh = CUSTOMS.filter((name) => sinceOf("custom", name) === gone)
      expect(fresh.length, `heir ${gone + 1}`).toBeLessThanOrEqual(1)
    }
    for (const name of CUSTOMS)
      expect(sinceOf("custom", name)).toBeLessThan(TEN)
  })

  it("has something new for each of the first ten", () => {
    for (let gone = 0; gone < TEN; gone += 1) {
      const { isNew } = almanacFor(gone)
      const found = all.filter(({ sort, name }) => isNew(sort, name as never))
      expect(found.length, `heir ${gone + 1}`).toBeGreaterThan(0)
    }
  })
})

describe("the castles of a young family", () => {
  it("have fewer foes in them than later ones", () => {
    const allIn = (gone: number) =>
      runsOf(gone).reduce(
        (sum, { rooms: built }) =>
          sum + built.reduce((some, { foes: here }) => some + here.length, 0),
        0,
      )
    expect(allIn(1)).toBeLessThan(allIn(TEN))
  })
})

describe.each(later)("a castle that %i heirs have been to", (gone) => {
  const { has, isNew } = almanacFor(gone)
  const runs = runsOf(gone)

  it("has nothing in it that isn't open yet", () => {
    for (const run of runs) {
      for (const foe of foesIn(run)) expect(has("foe", foe), foe).toBe(true)
      for (const room of templatesIn(run)) {
        expect(has("room", room), room).toBe(true)
      }
      for (const weapon of [...weaponsIn(run), ...run.unfound]) {
        expect(has("weapon", weapon), weapon).toBe(true)
      }
      for (const name of run.holds) expect(has("custom", name)).toBe(true)
      expect(run.finds.seller !== null).toBe(run.holds.includes("seller"))
      if (!has("custom", "gear")) expect(run.gear.lying).toEqual([])
      const { rooms: built } = run
      if (!has("custom", "spells")) {
        expect(run.unread).toEqual([])
        expect(built.flatMap(({ lecterns }) => lecterns)).toEqual([])
      }
      const kinds = templatesIn(run).map((room) => rooms[room].kind)
      expect(kinds.includes("trap")).toBe(run.holds.includes("traps"))
      const hasSiege = built.some(({ siege }) => siege?.gates.length)
      expect(hasSiege && !run.holds.includes("siege")).toBe(false)
      const hasLord = built.some((room) => room.foes.some((foe) => foe.reign))
      expect(hasLord).toBe(run.holds.includes("champions"))
    }
  })

  it("has all of it that is new", () => {
    const newFoes = (Object.keys(foes) as FoeName[]).filter(
      (foe) =>
        isNew("foe", foe) && !kindOf(foe).isBoss && !kindOf(foe).byCandle,
    )
    const newRooms = (Object.keys(rooms) as RoomName[]).filter((room) => {
      // Those without a page of their own are too many.
      return isNew("room", room) && gone > 1
    })
    const newWeapons = (Object.keys(weapons) as WeaponName[]).filter((weapon) =>
      isNew("weapon", weapon),
    )
    for (const run of runs) {
      expect(foesIn(run)).toEqual(expect.arrayContaining(newFoes))
      expect(templatesIn(run)).toEqual(expect.arrayContaining(newRooms))
      const found = weaponsIn(run).filter((name) => isNew("weapon", name))
      if (newWeapons.length > 0) expect(found).not.toEqual([])
      const { rooms: built, finds } = run
      if (isNew("custom", "seller")) expect(finds.seller).not.toBe(null)
      if (isNew("custom", "spells")) {
        expect(built.some(({ lecterns }) => lecterns.length > 0)).toBe(true)
      }
      if (isNew("custom", "siege")) {
        expect(built.some(({ siege }) => siege)).toBe(true)
      }
      if (isNew("custom", "champions")) {
        const isMet = built.some((room) => room.foes.some((foe) => foe.reign))
        expect(isMet).toBe(true)
      }
    }
  })

  it("has three heirs before it who have nothing in common", () => {
    for (const seed of SEEDS) {
      const heirs = drawHeirs({ random: seedRandom(seed) }, gone)
      expect(new Set(heirs.map(({ hero }) => hero)).size).toBe(3)
      expect(new Set(heirs.map(({ quirk }) => quirk)).size).toBe(3)
      for (const { hero, quirk } of heirs) {
        expect(has("hero", hero), hero).toBe(true)
        expect(has("quirk", quirk), quirk).toBe(true)
      }
      const shown = heirs.map(({ hero }) => hero)
      const fresh = (Object.keys(heroes) as HeroName[]).filter((hero) =>
        isNew("hero", hero),
      )
      expect(shown).toEqual(expect.arrayContaining(fresh))
      const odd = (Object.keys(quirks) as QuirkName[]).filter((quirk) =>
        isNew("quirk", quirk),
      )
      expect(heirs.map(({ quirk }) => quirk)).toEqual(
        expect.arrayContaining(odd),
      )
    }
  })
})
