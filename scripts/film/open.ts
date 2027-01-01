import { isOpen } from "@/src/sim/foes/opening"
import type { FoeName } from "@/src/sim/foes"
import { stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { walkIn } from "../../test/bot/unhurt"
import type { Scene } from "./scenes"
import { gameOf } from "./stage"

/*
 * Each lord as it lies open for the first time, with what is right before and after it,
 * in a fight that a bot fights.
 */

const BEFORE = 50
const AFTER = 40
const LONGEST = 4000

const fight = (name: FoeName, cracks = 0) => {
  const run = walkIn(name, "bellguard", 3)
  const foe = run.rooms[run.at].foes.find(({ kind }) => kind === name)
  if (!foe) throw new Error(`No ${name} is there`)
  if (cracks > 0) foe.health *= 1 - cracks * 0.3
  const bot = createBot(run, LEVELS.decent, { random: 5 })
  const step = () => {
    run.hero.health = run.stats.health
    stepRun(run, bot.input())
  }
  return { run, step, isOpen: () => isOpen(foe, run) }
}

/** The steps in which it opens, and shuts again. */
const firstOpening = (name: FoeName, cracks?: number) => {
  const { step, isOpen: isSo } = fight(name, cracks)
  let from = 0
  while (!isSo() && from < LONGEST) {
    step()
    from += 1
  }
  let to = from
  while (isSo()) {
    step()
    to += 1
  }
  return { from, to }
}

const opening = (name: FoeName, cracks?: number) => (): Scene => {
  const { from, to } = firstOpening(name, cracks)
  const { run, step } = fight(name, cracks)
  const begins = Math.max(0, from - BEFORE)
  for (let i = 0; i < begins; i += 1) step()
  return { game: gameOf(run), steps: to - begins + AFTER, step }
}

const long = (name: FoeName, steps: number, cracks?: number) => (): Scene => {
  const { run, step } = fight(name, cracks)
  return { game: gameOf(run), steps, step }
}

export const openFilms: Readonly<Record<string, () => Scene>> = {
  "open-tollcrab": opening("tollcrab"),
  "open-late-tollcrab": long("tollcrab", 1500, 2),
  "open-eiderdowager": opening("eiderdowager"),
  "open-tallboyar": opening("tallboyar"),
  "open-hundredwight": opening("hundredwight"),
  "open-bridegone": opening("bridegone"),
  "open-stenotaph": opening("stenotaph"),
  "open-notarantula": opening("notarantula"),
  "open-huffkin": opening("huffkin"),
  "open-butlerfly": opening("butlerfly"),
}
