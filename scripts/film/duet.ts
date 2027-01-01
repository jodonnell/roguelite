import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import { setMood } from "@/src/sim/foes/foe"
import {
  begin,
  inFight,
  MIDDLE,
  placeHero,
} from "../../test/sim/foes/duetStage"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/** He is out of breath, and the hero goes on for as long as that lasts. */
const gasps = (): Scene => {
  const run = inFight()
  const bellows = begin(run, "huffkin", "puffs")
  setMood(bellows, "rest")
  placeHero(run, MIDDLE - 130)
  run.hero.facing = 1
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: 130,
    step: (_, at) =>
      stepRun(run, { ...NO_INPUT, attack: at < 100 && at % 16 < 3 }),
  }
}

/** Huffkin and Dame Treble, as they come first. */
export const duetFilms: Readonly<Record<string, () => Scene>> = {
  "duet-gasps": gasps,
}
