import { createPlayer } from "@/src/session/replay/play"
import type { Replay } from "@/src/session/replay/replay"
import { onward } from "@/src/sim/descent"
import { parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import { type Bot, createBot, type Level } from "./bot"
import { createTally, type Tally } from "./habits"
import { acquainted, beginRun } from "./learning"

/*
 * Counts the habits of whoever played a run that was written down, and those of a bot
 * that is sent out from the same start: for `npm run replay <file> habits`.
 */

/** The habits in this run, or the step at which the rules of today lead it astray. */
export const watchReplay = (replay: Replay): Tally | number => {
  const player = createPlayer(replay)
  const { tally, watch, end } = createTally()
  for (;;) {
    const held = player.next()?.held
    if (!held) break
    player.play((run) => watch(run, held))
    if (player.strayed !== null) return player.strayed
  }
  end()
  return tally
}

/** In each run that went before, it has seen so much of each foe. */
const SEEN_IN_A_RUN = 2

/**
 * A bot goes the same way, for as long as the player did or until it falls. `hadHero` is
 * how many runs with this hero went before.
 */
export const playFrom = (
  replay: Replay,
  level: Level,
  random: number,
  hadHero: number,
): Tally => {
  let { run } = createPlayer(replay)
  const { hero } = run.ringer
  const met = parts.slice(0, run.part + 1).flatMap(({ foes = [] }) => foes)
  const gone = run.gone ?? 0
  const memory = acquainted(met, null, SEEN_IN_A_RUN * gone)
  memory.runs.set(hero, hadHero)
  beginRun(memory, hero)
  const keeper = { random: seedRandom(random) }
  const begin = (): Bot =>
    createBot(run, level, keeper, false, undefined, null, memory)
  let bot = begin()
  const { tally, watch, end } = createTally()
  while (!run.ending && tally.steps < replay.length) {
    const input = bot.input()
    stepRun(run, input)
    watch(run, input)
    const next = onward(run)
    if (next === run) continue
    run = next
    bot = begin()
  }
  end()
  return tally
}
