import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { FIRST_HEIR } from "@/src/sim/firstCastle"
import { type Heir, statsOf } from "@/src/sim/heirs"
import { parts } from "@/src/sim/parts"
import { rooms } from "@/src/sim/rooms"
import { startRun } from "@/src/sim/run"
import { kindOf } from "@/src/sim/stepFoes"
import { play } from "./play"

const HEIR: Heir = { ...FIRST_HEIR, hero: "warhorse" }
const stats = statsOf(HEIR, {})
const begin = (random: number, isNew: boolean, part = 0) =>
  startRun({ random, heir: HEIR, stats, color: 1, gone: 3, isNew, part })
const seeds = Array.from({ length: 20 }, (_, i) => i)
const kindsIn = ({ castle }: ReturnType<typeof begin>) =>
  castle.rooms.map(({ template }) => rooms[template].kind)

describe("a hero whom the family has never sent", () => {
  it("begins in a room to try itself out in, and no other hero does", () => {
    for (const seed of seeds) {
      const run = begin(seed, true)
      expect(kindsIn(run).indexOf("trial")).toBe(run.castle.start)
      expect(kindsIn(run)).not.toContain("start")
      expect(kindsIn(begin(seed, false))).not.toContain("trial")
    }
  })

  it("finds easy foes there, and time to look around", () => {
    for (const seed of seeds) {
      const run = begin(seed, true)
      const { foes } = run.rooms[run.at]
      expect(foes.length).toBeGreaterThan(1)
      for (const foe of foes) {
        expect(kindOf(foe.kind).isBoss).toBeFalsy()
        expect(foe.reign).toBeFalsy()
        // Those that are a screen away rest, however long one looks around.
        expect(foe.x - run.hero.x).toBeGreaterThan(32 * CELL)
      }
      const { health } = run.hero
      play(run, {}, 3600)
      expect(run.hero.health).toBe(health)
    }
  })

  it("begins in the entrance of the part that it sets out in, further in", () => {
    for (const [part, { starts }] of parts.entries()) {
      if (part === 0) continue
      const run = begin(part, true, part)
      expect(starts).toContain(run.castle.rooms[run.castle.start].template)
      expect(kindsIn(run)).not.toContain("trial")
      expect(run.isNew).toBe(true)
    }
  })

  it("has nothing hidden there, as its lessons hang there", () => {
    for (let seed = 0; seed < 40; seed += 1) {
      const run = begin(seed, true, 1 + (seed % (parts.length - 1)))
      const rooms = run.secrets.laid.map(({ room }) => room)
      expect(rooms).not.toContain(run.castle.start)
    }
  })
})
