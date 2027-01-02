import { film } from "../film/camera"
import { gameWith } from "../sheets/hands"
import { createPlayer } from "@/src/session/replay/play"
import type { Replay } from "@/src/session/replay/replay"

/* `shoot.mjs` opens this page, and films a part of a run that somebody has played. */

/** So many steps before it are played with the picture on, so that all is under way. */
const LEAD = 60

let now: Awaited<ReturnType<typeof film>> | null = null
Object.assign(globalThis, {
  /** Gets ready to show the step after this one. */
  begin: async (replay: Replay, from: number) => {
    const player = createPlayer(replay)
    const start = Math.max(0, from - LEAD)
    while (player.step < start && player.play());
    const game = gameWith({
      name: "run",
      run: player.run,
      isPaused: false,
      bought: [],
    })
    const scene = {
      game,
      step() {
        player.play()
        Object.assign(game.screen, { run: player.run })
      },
      steps: replay.length - from,
      // One step is gone already when the film begins.
      skips: Math.max(0, from - start - 1),
      // Nothing may be changed in it, or it would go another way.
      isFirst: true,
    }
    now = await film(scene, false)
    return player.step
  },
  /** The bot of a run is through a door sooner than its room is painted here. */
  next: async (count: number) => {
    now?.goOn(count)
    await now?.settle()
    return now?.next(0)
  },
})
