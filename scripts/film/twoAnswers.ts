import { setMood } from "@/src/sim/foes/foe"
import { WAKE_STEPS } from "@/src/sim/foes/eiderdowager"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import {
  begin,
  facingHim,
  him,
  lightAt,
  standBy,
} from "../../test/sim/foes/underTheBed"
import { enterBoss, newRun, play } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/** One of her honks goes back down her throat, and there she lies. */
const honk = (): Scene => {
  const run = newRun({ seed: 1 })
  enterBoss(run, "dryingLoft")
  const [her] = run.rooms[run.at].foes
  run.hero.safeSteps = 1e9
  play(run, {}, WAKE_STEPS + 2)
  Object.assign(her, { cracks: 1, turns: 9, attack: "honk" })
  setMood(her, "windup")
  run.hero.safeSteps = 0
  const isNear = () =>
    run.shots.some(
      ({ look, x, isFriendly }) =>
        look === "honk" && !isFriendly && Math.abs(x - run.hero.x) < 210,
    )
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: 200,
    step() {
      const away = her.x - run.hero.x
      const isOpen = her.attack === "stuffed"
      const isFar = Math.abs(away) > 130
      if (her.mood !== "rest") run.hero.facing = away < 0 ? -1 : 1
      stepRun(run, {
        ...NO_INPUT,
        attack: isNear() || (isOpen && !isFar && her.moodSteps % 16 < 3),
        left: isOpen && isFar && away < 0,
        right: isOpen && isFar && away > 0,
      })
    },
  }
}

/** He slaps, somebody strikes the glove that lies there, and the lamp goes with it. */
const glove = (): Scene => {
  const run = facingHim()
  const foe = him(run)
  foe.x = 1500
  lightAt(run, 760)
  play(run, {}, 60)
  standBy(run, 760, 0)
  begin(run, "slap")
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: 230,
    step() {
      const away = foe.x - run.hero.x
      const isCaught = foe.attack === "caught"
      const isFar = Math.abs(away) > 150
      const isLying = foe.attack === "slap" && foe.mood === "rest"
      stepRun(run, {
        ...NO_INPUT,
        left: foe.mood === "windup" && foe.moodSteps > 20,
        right: (isCaught && isFar) || (isLying && foe.moodSteps < 3),
        attack:
          (isLying && foe.moodSteps > 5 && foe.moodSteps < 9) ||
          (isCaught && !isFar && run.step % 16 < 3),
      })
    },
  }
}

/** An answer each, for two lords whom one could only wait for. */
export const answerFilms: Readonly<Record<string, () => Scene>> = {
  "dowager-honk": honk,
  "bed-glove": glove,
}
