import { heroes, type HeroName } from "@/src/sim/heroes"
import { lords } from "@/src/sim/lords"
import { stepRun } from "@/src/sim/run"
import { beginFight } from "../../test/bot/judge"
import type { Lord } from "@/src/sim/lords/lord"
import { bosses } from "./lords"
import { gameOf, type Scene } from "./stage"

/*
 * Each lord as somebody meets it who is like a real player, and not an expert: for
 * `npm run film meets-`. Nobody falls, so that all of the fight is seen.
 */

const SPENT = [2000, 3500, 5000, 7000, 10000, 12000]
const STEPS = 1800

const meets =
  (boss: (typeof bosses)[number][1], hero: HeroName, spent: number) =>
  (): Scene => {
    const { run, bot } = beginFight({
      boss,
      hero,
      seed: 1000,
      spent,
      way: "player",
    })
    return {
      game: gameOf(run),
      step(buttons) {
        run.hero.health = run.stats.health
        stepRun(run, run.ending ? buttons : { ...buttons, ...bot.input() })
      },
      // The clock of the run goes on, and the bot with it.
      isFirst: true,
      steps: STEPS,
    }
  }

export const meetFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    bosses.flatMap(([lord, boss]) =>
      (Object.keys(heroes) as HeroName[]).map((hero) => [
        `meets-${lord}-${hero}`,
        meets(boss, hero, SPENT[(lords[lord] as Lord).part ?? 5]),
      ]),
    ),
  )
