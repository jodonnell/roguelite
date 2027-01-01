import { describe, expect, it } from "vitest"
import { statsOf } from "@/src/sim/ringers"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type QuirkName, quirks } from "@/src/sim/quirks"
import type { Input } from "@/src/sim/input"
import { play, runIn } from "../play"
import { HALL } from "./odd"

/** How a hero runs, jumps and strikes was played and approved. */
const FEEL = ["speed", "windup", "active", "recovery", "reach", "cuts"] as const

const names = Object.keys(quirks) as QuirkName[]
const heroNames = Object.keys(heroes) as HeroName[]

describe("no quirk", () => {
  it.each(heroNames)("changes how a %s runs, jumps and strikes", (hero) => {
    const { stats: plain } = heroes[hero]
    for (const quirk of names) {
      const stats = statsOf({ name: "Wren", hero, quirk }, {})
      for (const what of FEEL) expect(stats[what]).toBe(plain[what])
    }
  })

  it("gets in the way of the first steps, a jump and a blow", () => {
    const pathOf = (quirk: QuirkName) => {
      const ringer = { name: "Wren", hero: "bellguard", quirk } as const
      const run = runIn(HALL, { ringer, stats: statsOf(ringer, {}) })
      run.rooms[run.at].foes = []
      const path: number[] = []
      const go = (input: Partial<Input>, steps: number) => {
        for (let i = 0; i < steps; i += 1) {
          play(run, input, 1)
          path.push(run.hero.x, run.hero.y, run.hero.moveSteps)
        }
      }
      go({ right: true }, 20)
      go({ right: true, jump: true }, 12)
      go({ right: true }, 1)
      go({ right: true, attack: true }, 1)
      go({}, 30)
      return path
    }
    const plain = pathOf("storyteller")
    // The clockwork runs faster as it is wound up, which is what it is about.
    for (const quirk of names.filter((name) => name !== "clockwork")) {
      expect(pathOf(quirk), quirk).toEqual(plain)
    }
  })
})
