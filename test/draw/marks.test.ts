import { expect, it } from "vitest"
import { markOf } from "@/src/draw/marks"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import { runIn } from "../sim/play"

/** What the first blows of a hero leave, one after the other. */
const marksOf = (hero: HeroName, keys: (at: number) => Partial<Input>) => {
  const run = runIn(
    `
##############################
#............................#
#............................#
#............................#
#............................#
#.@c.........................#
##############################
`,
    {
      stats: heroes[hero].stats,
      ringer: { name: "Wren", hero, quirk: "storyteller" },
    },
  )
  run.hero.safeSteps = 10_000
  const [foe] = run.rooms[run.at].foes
  const marks: string[] = []
  for (let at = 0; at < 90; at += 1) {
    Object.assign(foe, { health: 999, x: run.hero.x + 80, stunSteps: 99 })
    stepRun(run, { ...NO_INPUT, ...keys(at) })
    for (const event of run.events) {
      if (event.type === "foeHit") marks.push(markOf(run, event.by))
    }
  }
  return marks
}

it("leaves another mark for the third blow of the bellguard", () => {
  const marks = marksOf("bellguard", (at) => ({ attack: at % 12 < 2 }))
  expect(marks.slice(0, 3)).toEqual(["cut", "cut", "split"])
})

it("leaves a hoof when the war horse kicks, and no lance", () => {
  const [mark] = marksOf("warhorse", (at) => ({ attack: at < 3 }))
  expect(mark).toBe("hoof")
})
