import { describe, expect, it } from "vitest"
import { statsOf } from "@/src/sim/ringers"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { parts } from "@/src/sim/parts"
import { newRun } from "../sim/play"
import { walkEverywhere } from "./walker"

/*
 * Walks through whole castles, by every exit in both directions, with the rules
 * themselves. For more of them:
 *
 *   SOAK=200 FROM=1000 npx vitest run test/tester/everyDoor
 */
const CASTLES = Number(process.env.SOAK ?? 1)
const FROM = Number(process.env.FROM ?? 1)

/** Each hero has castles of its own. */
const APART = 100_000
const all = Object.keys(heroes) as HeroName[]

/** Walking takes a while, so each of this many files has its share of the heroes. */
const FILES = 3

/** Has the heroes walk that are for this file, from 0 on. The files run at once. */
export const testEveryDoor = (file: number) => {
  const names = all.filter((_, i) => i % FILES === file)
  describe.each(names)("%s", (hero) => {
    it("gets through every door there is", { timeout: 1_200_000 }, () => {
      const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
      const found: string[] = []
      let walked = 0
      let shut = 0
      for (let i = 0; i < CASTLES; i += 1) {
        const seed = FROM + i + all.indexOf(hero) * APART
        const part = (i + all.indexOf(hero)) % parts.length
        const run = newRun({ seed, ringer, stats: statsOf(ringer, {}), part })
        const { ways, lost } = walkEverywhere(run)
        walked += ways
        shut += run.rooms.filter(({ siege }) => siege?.state === "won").length
        found.push(...lost.map((what) => `seed ${seed}: ${what}`))
      }
      if (process.env.SOAK)
        console.log(hero, walked, "ways", shut, "gates", found)
      expect(found).toEqual([])
      expect(walked).toBeGreaterThan(0)
    })
  })
}
