import type { HeroName } from "@/src/sim/heroes"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import { CELL } from "@/src/sim/grid"
import {
  begin,
  facingHim,
  freeSide,
  him,
  holdOver,
} from "../../test/sim/foes/weighing"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/** The hero turns him over, is thrown up as he comes down, and flies across to him. */
const crosses = (hero: HeroName): Scene => {
  const run = facingHim(1, hero)
  begin(run, "ounces")
  holdOver(run, freeSide(run), 4 * CELL)
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: 260,
    step(_, at) {
      const foe = him(run)
      const away = foe.x - run.hero.x
      const isOver = foe.attack === "over"
      const isNear = Math.abs(away) < 150
      stepRun(run, {
        ...NO_INPUT,
        down: at < 12,
        attack: at < 12 ? at < 3 : isOver && isNear && at % 14 < 3,
        left: isOver ? !isNear && away < 0 : foe.mood === "windup" && away > 0,
        right: isOver ? !isNear && away > 0 : foe.mood === "windup" && away < 0,
      })
    },
  }
}

/** The Hundredwight on his back, and who comes to see him there. */
export const hundredwightFilms: Readonly<Record<string, () => Scene>> = {
  "hundredwight-over": () => crosses("bellguard"),
}
