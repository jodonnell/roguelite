import { describe, expect, it } from "vitest"
import { heroLooks } from "@/src/draw/heroes"
import { createFigure } from "@/src/draw/heroes/figure"
import { swingPhase } from "@/src/sim/hero"
import type { HeroName } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import { play, runIn } from "@/test/sim/play"

const BLOWS = {
  ahead: { attack: true },
  up: { attack: true, up: true },
} as const satisfies Record<string, Partial<Input>>

const FLOOR = `
${"................................\n".repeat(15)}.........@......................
################################
################################
`

/** The same hero twice: as it is, and with nothing but the poses of its moves. */
const twice = (hero: HeroName) => {
  const run = runIn(FLOOR, {
    heir: { name: "Wren", hero, quirk: "storyteller" },
  })
  const { life: _, loose: __, ...plain } = heroLooks[hero]
  const figures = [createFigure(heroLooks[hero]), createFigure(plain)] as const
  return {
    run,
    step(keys: Partial<Input> = {}) {
      play(run, keys, 1)
      for (const figure of figures) {
        figure.step(run)
        figure.draw(run, 1)
      }
    },
    spots: () => figures.map((figure) => figure.spots()),
  }
}

/** The beekeeper only points, and her bees do the rest. */
const heroes = Object.keys(heroLooks).filter((name) => name !== "beekeeper")

describe.each(heroes as HeroName[])("the life of the %s", (hero) => {
  it.each(Object.keys(BLOWS) as (keyof typeof BLOWS)[])(
    "leaves body and weapon where they are in each blow %s, also out of a run",
    (way) => {
      const { run, step, spots } = twice(hero)
      const phase = () => swingPhase(run.hero, run.stats)
      // It comes running and turns round, so that all of it is on the move.
      for (let i = 0; i < 30; i += 1) step({ right: true })
      for (let i = 0; i < 4; i += 1) step({ left: true })
      for (let blow = 0; blow < 3; blow += 1) {
        while (phase() !== "active") step({ ...BLOWS[way], right: true })
        while (phase() === "active") {
          const [alive, plain] = spots()
          for (const spot of ["tip", "hand", "back"] as const) {
            expect(alive[spot].x).toBeCloseTo(plain[spot].x)
            expect(alive[spot].y).toBeCloseTo(plain[spot].y)
          }
          step()
        }
      }
    },
  )
})
