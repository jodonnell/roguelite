import { heroLooks } from "@/src/draw/heroes"
import { createFigure } from "@/src/draw/heroes/figure"
import { blowStats, swingPhase } from "@/src/sim/hero"
import { heroes } from "@/src/sim/heroes"
import { play, runIn } from "@/test/sim/play"

const FLOOR = `
################################
${"................................\n".repeat(14)}.........@......................
################################
################################
`

it.each(["doorward", "miller", "grandmother"] as const)(
  "the %s strikes as far as the rules, whatever swings about it",
  (hero) => {
    const run = runIn(FLOOR, {
      heir: { name: "Wren", hero, quirk: "storyteller" },
      stats: { ...heroes[hero].stats, ownAttack: null },
    })
    const figure = createFigure(heroLooks[hero])
    const step = (keys: Parameters<typeof play>[1]) => {
      play(run, keys, 1)
      figure.step(run)
    }
    // It comes running, stops and turns round, so that all of it is on the move.
    for (let i = 0; i < 30; i += 1) step({ right: true })
    for (let i = 0; i < 4; i += 1) step({ left: true })
    for (let i = 0; i < 4; i += 1) step({ right: true })
    step({ attack: true })
    while (swingPhase(run.hero, run.stats) !== "active") step({})
    figure.draw(run, 1)
    const far = figure.spots().tip.x - run.hero.x
    const { reach } = blowStats(run.hero, run.stats)
    expect(far).toBeGreaterThan(reach * 0.9)
    expect(far).toBeLessThan(reach * 1.2)
  },
)
