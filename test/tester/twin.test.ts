import { describe, expect, it } from "vitest"
import { candleNames } from "@/src/sim/candles"
import { freshSpell } from "@/src/sim/conjure"
import { enterRoom } from "@/src/sim/doors"
import { findNames } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { setNames } from "@/src/sim/gear"
import { type Heir, statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { NO_INPUT } from "@/src/sim/input"
import { createLore } from "@/src/sim/hidden/lore"
import { parts } from "@/src/sim/parts"
import { type QuirkName, quirks } from "@/src/sim/quirks"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { seedRandom } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import { type SpellName, spells } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { type Levels, type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { type WeaponName, weapons } from "@/src/sim/weapons"
import { weaponOf } from "@/src/sim/weapons/rack"
import { someOf } from "../sim/gear/dress"
import { chased, huntOf } from "../sim/hunter/hunts"
import { atBoss, comeInto, newRun, play, playUntil } from "../sim/play"
import { partsFromTwin } from "./twin"

/*
 * A run that is kept at a door has to go on as if nobody had ever closed the game.
 * For more of them:
 *
 *   SOAK=300 FROM=1000 npx vitest run test/tester/twin
 */
const MORE = Number(process.env.SOAK ?? 0)
const FROM = Number(process.env.FROM ?? 1)

const heroNames = Object.keys(heroes) as HeroName[]
const quirkNames = Object.keys(quirks) as QuirkName[]
const weaponNames = Object.keys(weapons) as WeaponName[]
const spellNames = Object.keys(spells) as SpellName[]
const upgradeNames = Object.keys(upgrades) as UpgradeName[]

const at = <Item>(items: readonly Item[], i: number): Item =>
  items[i % items.length]
/** So many of them, each time others. */
const some = <Item>(items: readonly Item[], i: number, count: number) =>
  Array.from({ length: count }, (_, j) => at(items, i * count + j))

const STURDY = 4000

/** A hero with much on it and in it, who has just come in by some door. */
const atDoor = (seed: number, hero: HeroName, weapon: WeaponName | null) => {
  const heir: Heir = { name: "Wren", hero, quirk: at(quirkNames, seed) }
  const worn = someOf(at(setNames, seed), 4, seed % 3)
  const levels: Levels = Object.fromEntries(
    some(upgradeNames, seed, 9).map((name) => [name, 1]),
  )
  const stats = { ...statsOf(heir, levels, { weapon, worn }), health: STURDY }
  const run = startRun({
    random: seedRandom(seed),
    heir,
    levels,
    stats,
    color: 0,
    weapon,
    part: seed % parts.length,
    candles: some(candleNames, seed, 2),
    gear: { worn, known: {} },
    known: {},
    lore: createLore(),
  })
  for (const name of some(findNames, seed, 6)) giveFind(run, name)
  run.spell = freshSpell(at(spellNames, seed))
  const halls = run.castle.rooms.flatMap(({ exits }, room) =>
    exits.length > 0 && room !== run.at ? [room] : [],
  )
  const room = at(halls, seed)
  enterRoom(run, room, run.castle.rooms[room].exits[0].door)
  return run
}

describe("a run that was kept goes on as if nobody had gone", () => {
  it.each(weaponNames.map((weapon, i) => [weapon, i] as const))(
    "with the %s",
    (weapon, i) => {
      const run = atDoor(i + 1, weaponOf(weapon).hero, weapon)
      expect(partsFromTwin(run, { seed: i })).toBe(null)
    },
  )

  it.each(quirkNames.map((quirk, i) => [quirk, i] as const))(
    "if the heir is this odd: %s",
    (_, i) => {
      const seed = i + quirkNames.length
      const run = atDoor(seed, at(heroNames, i), null)
      const hands = i % 2 ? "random" : "wandering"
      expect(partsFromTwin(run, { seed, hands })).toBe(null)
    },
  )

  it.each(heroNames)("with the knack of the %s at work", (hero) => {
    const heir: Heir = { name: "Wren", hero, quirk: "storyteller" }
    const run = newRun({ heir, stats: statsOf(heir, {}) })
    comeInto(run, run.castle.rooms[run.at].exits[0].to)
    for (const [i, steps] of [4, 12, 40].entries()) {
      play(run, { spell: true }, steps)
      const seed = i + 1
      expect(partsFromTwin(run, { seed, steps: 300 })).toBe(null)
    }
  })

  it("with the hunter about, and with it in the same room", () => {
    const run = chased()
    expect(partsFromTwin(run, { hands: "wandering" })).toBe(null)
    playUntil(run, () => huntOf(run).room === run.at, {}, 3600)
    play(run, {}, 120)
    expect(partsFromTwin(run, { hands: "wandering" })).toBe(null)
  })

  it("in a basket on its way home", () => {
    const run = newRun()
    const [{ room, piece }] = run.homeward.ways
    comeInto(run, room)
    run.rooms[room].foes = []
    run.rooms[room].siege = null
    const basket = run.rooms[room].pieces.find(({ id }) => id === piece)
    Object.assign(run.hero, { x: basket?.x, y: basket?.y, isGrounded: true })
    play(run, { up: true }, 2)
    playUntil(run, () => run.homeward.ride !== null, {}, 60)
    expect(partsFromTwin(run, { hands: "still" })).toBe(null)
    expect(run.ending).toBe("home")
  })

  /** In the first castle where running on is enough to have them shut behind it. */
  const shutIn = (): Run => {
    for (let seed = 1; seed < 20; seed += 1) {
      const run = newRun({ seed, stats: { health: STURDY } })
      const room = run.rooms.findIndex(({ siege }) => siege?.gates.length)
      if (room < 0) continue
      comeInto(run, room)
      const isRight = run.hero.facing > 0
      const isShut = () => run.rooms[room].siege?.state === "shut"
      play(run, { right: isRight, left: !isRight }, 600, isShut)
      if (isShut()) return run
    }
    throw new Error("No gates shut")
  }

  it("while the gates are shut", () => {
    const run = shutIn()
    expect(partsFromTwin(run, { steps: 1500 })).toBe(null)
  })

  const halls = (Object.keys(rooms) as RoomName[]).filter(
    (name) => rooms[name].kind === "boss",
  )
  it.each(halls)("before the lord of the %s", (hall) => {
    const run = atBoss(hall, { stats: { health: STURDY } })
    expect(partsFromTwin(run, { steps: 1200 })).toBe(null)
  })

  it("into the next part of the castle", () => {
    const run = newRun({ last: 1, known: {}, lore: createLore() })
    comeInto(run, run.castle.boss)
    run.rooms[run.at].foes = []
    run.passing = 0
    for (let i = 0; i < 30; i += 1) stepRun(run, NO_INPUT)
    expect(partsFromTwin(run, { hands: "wandering" })).toBe(null)
  })

  it.skipIf(MORE === 0)("whatever it is", { timeout: 3_600_000 }, () => {
    const found: string[] = []
    for (let seed = FROM; seed < FROM + MORE; seed += 1) {
      const weapon = seed % 3 ? at(weaponNames, seed) : null
      const hero = weapon ? weaponOf(weapon).hero : at(heroNames, seed)
      const run: Run = atDoor(seed, hero, weapon)
      const hands = (["expert", "random", "mashing", "wandering"] as const)[
        seed % 4
      ]
      const parted = partsFromTwin(run, { seed, hands, steps: 3600 })
      if (parted) found.push(`seed ${seed}: ${parted}`)
    }
    expect(found).toEqual([])
  })
})
