import { freshSpell } from "@/src/sim/conjure"
import type { Input } from "@/src/sim/input"
import { alone, inRoom, put, type Scene } from "./stage"

/* Spells as they are spoken. */

/** It doesn't stand so still that it falls asleep. */
const stirring = (at: number): Partial<Input> => ({
  left: at % 60 === 40,
  right: at % 60 === 41,
})

export const spellFilms: Readonly<Record<string, () => Scene>> = {
  spell: () =>
    inRoom({
      stage: alone,
      press(at, run) {
        if (at === 14) run.spell = freshSpell("springCabbage")
        return {}
      },
      steps: 90,
    }),
  spellStools: () =>
    inRoom({
      stage(run) {
        alone(run)
        put(run, "candleback", { away: 3, health: 300 })
        put(run, "slipsmith", { away: 6, health: 300 })
        for (const foe of run.rooms[run.at].foes) foe.stunSteps = 900
        run.spell = freshSpell("flightOfStools")
      },
      press: (at) => ({
        conjure: at === 12,
        right: at > 14 && at < 130,
        left: at >= 130 && at < 200,
        jump: at > 34 && at % 27 < 14,
      }),
      steps: 230,
    }),
  spellShadow: () =>
    inRoom({
      stage(run) {
        alone(run)
        put(run, "candleback", { away: 7, health: 300 })
        put(run, "buttress", { away: 10, health: 300 })
        for (const foe of run.rooms[run.at].foes) foe.facing = -1
        run.spell = freshSpell("afraidOfItsShadow")
      },
      press: (at) => ({ conjure: at === 26, ...stirring(at) }),
      after: (_, run) => {
        run.hero.safeSteps = 2
      },
      steps: 330,
    }),
  spellTeeth: () =>
    inRoom({
      stage(run) {
        alone(run)
        put(run, "candleback", { away: 5, health: 300 })
        put(run, "slipsmith", { away: 8, health: 300 })
        put(run, "biter", { away: 10, health: 300, up: 3 })
        for (const foe of run.rooms[run.at].foes) foe.stunSteps = 900
        run.spell = freshSpell("secondBestTeeth")
      },
      press: (at) => ({ conjure: at === 12, ...stirring(at) }),
      steps: 270,
    }),
}
