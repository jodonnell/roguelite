import { describe, expect, it } from "vitest"
import { heroLooks } from "@/src/draw/heroes"
import { createFigure } from "@/src/draw/heroes/figure"
import { swingPhase } from "@/src/sim/hero"
import type { HeroName } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import { play, runIn } from "@/test/sim/play"

/** The beekeeper only points, and never swings. */
const SWINGING = ["warhorse", "angler"] as const
const BLOWS: readonly Partial<Input>[] = [
  { attack: true },
  { attack: true, up: true },
]

const FLOOR = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
.........@......................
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
    tips: () => figures.map((figure) => figure.spots().tip),
  }
}

describe.each(SWINGING)("the life of the %s", (hero) => {
  it("leaves its weapon where it hits, also right out of a run", () => {
    for (const blow of BLOWS) {
      const { run, step, tips } = twice(hero)
      for (let i = 0; i < 30; i += 1) step({ right: true })
      step({ ...blow, right: true })
      while (swingPhase(run.hero, run.stats) === "windup") step()
      expect(swingPhase(run.hero, run.stats)).toBe("active")
      while (swingPhase(run.hero, run.stats) === "active") {
        const [alive, plain] = tips()
        expect(alive.x).toBeCloseTo(plain.x)
        expect(alive.y).toBeCloseTo(plain.y)
        step()
      }
    }
  })
})
