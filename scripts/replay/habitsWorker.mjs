import { parentPort } from "node:worker_threads"
// It lets Node read the code of the game as it is.
import "../../test/setup/load.ts"

/* Plays runs for `habits.mjs`: again as they were, or with a bot from the same start. */

// The rules import each other in circles, and have to be loaded from this end.
await import("../../src/sim/run.ts")
const { playFrom, watchReplay } = await import("../../test/bot/again.ts")
const { LEVELS } = await import("../../test/bot/bot.ts")

parentPort.on("message", ({ replay, level, knobs, random, hadHero }) =>
  parentPort.postMessage(
    level
      ? playFrom(replay, { ...LEVELS[level], ...knobs }, random, hadHero)
      : watchReplay(replay),
  ),
)
