import { describe, expect, it } from "vitest"
import { hurtHero } from "@/src/sim/hurt"
import { type FolkName, folk } from "@/src/sim/folk"
import type { Known, Memory } from "@/src/sim/folk/folk"
import { chooseGuest } from "@/src/sim/folk/guests"
import { createMemory } from "@/src/sim/folk/memory"
import { handDown } from "@/src/sim/folk/tales"
import { CELL, cellAt } from "@/src/sim/grid"
import { createLegacy, endRun } from "@/src/sim/legacy"
import { seedRandom } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { comeInto, newRun, play } from "../play"
import { AWAY, listen, meet, press } from "./meet"

const names = Object.keys(folk) as FolkName[]
const SEEDS = 60
const seeds = Array.from({ length: SEEDS }, (_, seed) => seed)
const memory = (more: Partial<Memory> = {}): Memory => ({
  ...createMemory(),
  met: 1,
  chapter: 1,
  last: "Quill",
  did: "left",
  away: AWAY,
  ...more,
})
const ended = (name: FolkName, away = AWAY) =>
  memory({ chapter: folk[name].tale.length, away })
const choicesFor = (known: Known) =>
  seeds.map((seed) => chooseGuest({ random: seedRandom(seed) }, known))

describe("whoever lives in the castle", () => {
  it("is nobody, unless somebody was asked in", () => {
    for (const seed of seeds) {
      const { folk: company, castle } = newRun({ seed })
      expect(company.guests).toEqual([])
      for (const { template } of castle.rooms) {
        expect(rooms[template].kind).not.toBe("nook")
      }
    }
  })

  it("stands on firm ground in a room of its own", () => {
    for (const seed of seeds) {
      const run = newRun({ seed, known: {} })
      const [guest] = run.folk.guests
      if (!guest) continue
      const { room, x, y, name } = guest
      expect(run.castle.rooms[room].template).toBe(folk[name].home)
      expect(run.rooms[room].foes).toEqual([])
      const below = cellAt(run.rooms[room].grid, Math.floor(x / CELL), y / CELL)
      expect(below).toBe("solid")
    }
  })

  it("changes nothing about the rest of the castle", () => {
    for (const seed of seeds.slice(0, 20)) {
      const without = newRun({ seed })
      const run = newRun({ seed, known: {} })
      without.rooms.forEach(({ foes, props, stands }, room) => {
        // A room behind a room comes last, and so after the one of a guest.
        if (without.secrets.laid.some(({ way }) => way?.to === room)) return
        expect(run.rooms[room]).toMatchObject({ foes, props, stands })
      })
    }
  })

  it("is somebody for sure if the family knows nobody", () => {
    expect(choicesFor({})).not.toContain(null)
  })

  it("is nobody now and then, but mostly somebody", () => {
    const known = { [names[0]]: memory() }
    const alone = choicesFor(known).filter((name) => name === null).length
    expect(alone).toBeGreaterThan(0)
    expect(alone).toBeLessThan(SEEDS / 2)
  })

  it("is never the same twice in a row", () => {
    for (const name of names) {
      const known = { [name]: memory({ away: 0 }) }
      expect(choicesFor(known)).not.toContain(name)
      const over = { [name]: ended(name, 0) }
      expect(choicesFor(over)).not.toContain(name)
    }
  })
})

describe("what is handed down", () => {
  it("is who was here last, what that did, and how it ended", () => {
    const { run } = meet("bristow", { gold: 500 })
    listen(run)
    press(run, "right")
    press(run, "attack")
    run.ending = "won"
    expect(handDown(run).bristow).toMatchObject({
      met: 1,
      last: "Wren",
      did: "bought",
      deeds: 1,
      names: ["Wren"],
      fate: "won",
      away: 0,
    })
  })

  it("says for how long nobody has come by", () => {
    const run = newRun({ known: { bristow: memory({ away: 1 }) } })
    run.folk.guests = []
    expect(handDown(run).bristow?.away).toBe(2)
  })

  it("goes from one heir to the next with the gold", () => {
    const legacy = createLegacy(1)
    const { run } = meet("bristow")
    listen(run)
    run.ending = "fallen"
    endRun(legacy, run)
    expect(legacy.folk.bristow?.last).toBe("Wren")
  })

  it("isn't changed by a run that isn't over", () => {
    const known: Known = { bristow: memory() }
    const run = newRun({ known })
    const mine = run.folk.known.bristow
    if (!mine) throw new Error("He has forgotten")
    mine.deeds += 1
    mine.names.push("Wren")
    expect(known).toEqual({ bristow: memory() })
  })
})

describe("a keepsake", () => {
  const known: Known = { bristow: ended("bristow") }

  it("is there in every castle after that, and only then", () => {
    const { goldShare } = newRun({ known }).stats
    expect(goldShare).toBeGreaterThan(newRun().stats.goldShare)
    const early = newRun({ known: { bristow: memory() } })
    expect(early.stats.goldShare).toBe(newRun().stats.goldShare)
  })
})

describe("a blow that somebody takes for the hero", () => {
  const FROM = 0
  const guarded = (wards: number) => {
    const run = newRun()
    run.folk.wards = wards
    comeInto(run, run.castle.boss)
    play(run, {}, 1)
    run.rooms[run.at].foes = []
    run.hero.safeSteps = 0
    return run
  }

  it("costs nothing, but only as often as was promised", () => {
    const run = guarded(1)
    const { health } = run.hero
    hurtHero(run, 5, FROM)
    play(run, {}, 90)
    expect(run.hero.health).toBe(health)
    hurtHero(run, 5, FROM)
    expect(run.hero.health).toBeLessThan(health)
  })

  it("is still owed in the next room, until it was taken", () => {
    const run = guarded(1)
    const enter = () => {
      comeInto(run, 1)
      play(run, {}, 1)
      run.rooms[run.at].foes = []
      run.hero.safeSteps = 0
    }
    enter()
    const { health } = run.hero
    hurtHero(run, 5, FROM)
    play(run, {}, 90)
    expect(run.hero.health).toBe(health)
    enter()
    hurtHero(run, 5, FROM)
    expect(run.hero.health).toBeLessThan(health)
  })
})

it("takes a blow from the hero with a few words, and no harm", () => {
  const { run, guest } = meet("bristow")
  const events = play(run, { attack: true }, 40)
  const poked = events.filter(
    (event) => event.type === "folk" && event.what === "poked",
  )
  expect(poked).toHaveLength(1)
  expect(guest.isPoked).toBeGreaterThan(0)
  expect(guest.state).toBe("")
})
