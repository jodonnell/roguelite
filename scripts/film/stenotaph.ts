import type { HeroName } from "@/src/sim/heroes"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import { ECHO_STEPS } from "@/src/sim/record"
import { begin, facingHim, him, standBy } from "../../test/sim/foes/taking"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/** The first two blows, and the last, are over by now. */
const LEAVES = 46
const COMES_BACK = ECHO_STEPS + 44

/** Two blows are written where he stands, tip him over, and the hero comes back. */
const sentence = (hero: HeroName, isBusy: boolean): Scene => {
  const run = facingHim(hero)
  standBy(run, -118)
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: 300,
    step(_, at) {
      if (isBusy && at === ECHO_STEPS - 24) begin(run, "cross")
      const away = him(run).x - run.hero.x
      const isBack = at >= COMES_BACK
      stepRun(run, {
        ...NO_INPUT,
        attack: at < LEAVES ? at % 22 < 3 : isBack && away < 170 && at % 14 < 3,
        left: at >= LEAVES && at < LEAVES + 34,
        right: isBack && away > 150,
      })
    },
  }
}

/** The Stenotaph is caught, and leans over. */
export const stenotaphFilms: Readonly<Record<string, () => Scene>> = {
  "stenotaph-leans": () => sentence("bellguard", false),
  "stenotaph-busy": () => sentence("warhorse", true),
}
