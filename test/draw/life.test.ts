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
    /** It comes running and turns round, so that all of it is on the move. */
    comeRunning() {
      for (let i = 0; i < 30; i += 1) this.step({ right: true })
      for (let i = 0; i < 4; i += 1) this.step({ left: true })
    },
    expectSamePlaces() {
      const [alive, plain] = figures.map((figure) => figure.spots())
      for (const spot of ["tip", "hand", "back"] as const) {
        expect(alive[spot].x).toBeCloseTo(plain[spot].x)
        expect(alive[spot].y).toBeCloseTo(plain[spot].y)
      }
    },
  }
}

/** The beekeeper only points, and her bees do the rest: she has a test of her own. */
const heroes = Object.keys(heroLooks).filter((name) => name !== "beekeeper")

describe.each(heroes as HeroName[])("the life of the %s", (hero) => {
  it.each(Object.keys(BLOWS) as (keyof typeof BLOWS)[])(
    "leaves body and weapon where they are in each blow %s, also out of a run",
    (way) => {
      const figures = twice(hero)
      const { run, step } = figures
      const phase = () => swingPhase(run.hero, run.stats)
      figures.comeRunning()
      for (let blow = 0; blow < 3; blow += 1) {
        while (phase() !== "active") step({ ...BLOWS[way], right: true })
        while (phase() === "active") {
          figures.expectSamePlaces()
          step()
        }
      }
    },
  )
})

it.each([{}, { up: true }])(
  "leaves the beekeeper where she points, as soon as the key is pressed (%o)",
  (way) => {
    const figures = twice("beekeeper")
    figures.comeRunning()
    figures.step({ ...way, attack: true, right: true })
    expect(figures.run.hero.knack).toHaveProperty(
      "aim.way",
      way.up ? "up" : "ahead",
    )
    figures.expectSamePlaces()
  },
)
