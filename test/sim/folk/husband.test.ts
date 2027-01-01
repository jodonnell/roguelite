import { describe, expect, it } from "vitest"
import { husband } from "@/src/sim/folk/husband"
import { createMemory } from "@/src/sim/folk/memory"
import { nameOf } from "@/src/sim/folk/tales"
import { hurtHero } from "@/src/sim/hurt"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { comeInto, enterBoss, newRun, play } from "../play"
import { answer, listen, meet } from "./meet"

const lordsOf = (run: Run) =>
  run.rooms[run.castle.boss].foes.filter(({ kind }) => kindOf(kind).isBoss)
const healthOf = (run: Run) =>
  lordsOf(run).reduce((sum, { health }) => sum + health, 0)

describe("Somebody's Husband", () => {
  it("answers one question in a castle", () => {
    const { run } = meet("husband")
    expect(listen(run).offers.length).toBeGreaterThan(3)
    answer(run, "worth")
    expect(listen(run).offers).toEqual([])
  })

  it("has something of its own to tell of each lord", () => {
    const lords = Object.entries(rooms).filter(
      ([, { kind }]) => kind === "boss",
    )
    for (const id of ["fear", "worth", "aim"]) {
      const told = lords.map(([template]) => {
        const { run } = meet("husband")
        const { at } = run
        enterBoss(run, template as keyof typeof rooms)
        run.at = at
        Object.assign(run.hero, { x: run.folk.guests[0].x - 60 })
        run.hero.y = run.folk.guests[0].y
        run.hero.isGrounded = true
        return answer(run, id).said[0]
      })
      expect(new Set(told).size).toBe(lords.length)
    }
  })

  it("robs the lord of its sleep", () => {
    const { run } = meet("husband")
    const before = healthOf(run)
    answer(run, "fear")
    expect(healthOf(run)).toBeLessThan(before)
    expect(healthOf(run)).toBeGreaterThan(before / 2)
  })

  it("knows where its purse is", () => {
    const { run } = meet("husband")
    answer(run, "worth")
    const purses = lordsOf(run).map(({ purse }) => purse)
    expect(purses.filter((gold) => gold > 0)).toHaveLength(1)
  })

  it("has the first blow of the lord miss, but only there", () => {
    const { run } = meet("husband")
    answer(run, "aim")
    const { health } = run.hero
    const hurt = () => {
      run.hero.safeSteps = 0
      hurtHero(run, 5, 0)
      play(run, {}, 12)
    }
    comeInto(run, run.castle.boss)
    play(run, {}, 1)
    hurt()
    expect(run.hero.health).toBe(health)
    hurt()
    expect(run.hero.health).toBeLessThan(health)
  })

  describe("on what comes after gold", () => {
    const told = (options: Parameters<typeof meet>[1], isBeaten = false) => {
      const { run } = meet("husband", options)
      if (run.hunter) run.hunter.isBeaten = isBeaten
      answer(run, "worth")
      return { run, said: listen(run).said }
    }

    it("tells a tale once in a castle, and another to the next ringer", () => {
      const { run, said } = told({ isHunted: true })
      expect(said.length).toBeGreaterThan(1)
      expect(listen(run).said).toHaveLength(1)
      const memory = { met: 1 }
      expect(told({ isHunted: true, memory }).said).not.toEqual(said)
    })

    it("has heard at once if it was beaten", () => {
      const { said } = told({ isHunted: true })
      expect(told({ isHunted: true }, true).said).not.toEqual(said)
    })

    it("says nothing of it where it isn't", () => {
      expect(told({}).said).toHaveLength(1)
    })
  })

  it("has his wife's name again, once his tale is over", () => {
    const nameAt = (chapter: number) =>
      nameOf(meet("husband", { memory: { chapter } }).run.folk.known, "husband")
    expect(nameAt(1)).toBe(husband.name)
    expect(nameAt(husband.tale.length)).toContain("Ottoline")
  })

  it("writes ahead to every lord, once his tale is over", () => {
    const memory = createMemory()
    const plain = newRun({ known: { husband: memory } })
    const chapter = husband.tale.length
    const told = newRun({ known: { husband: { ...memory, chapter } } })
    expect(healthOf(told)).toBeLessThan(healthOf(plain))
  })
})
