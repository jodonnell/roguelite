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
    steps: 200,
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

/** One of his little ones is struck, and he takes it into his arms. */
const sendsHome = (hero: HeroName): Scene => {
  const run = facingHim(0, hero)
  begin(run, "ounces", 1)
  const way = Math.sign(CELL * 16 - him(run).x)
  Object.assign(run.hero, { x: him(run).x + way * 5 * CELL, facing: -way })
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: 200,
    step(_, at) {
      const foe = him(run)
      const isNear = run.shots.some(
        ({ x, y, vy }) =>
          vy > 0 &&
          Math.abs(x - run.hero.x) < 190 &&
          Math.abs(y - run.hero.y + 60) < 130,
      )
      const isHugging = foe.attack === "hugs"
      const away = Math.abs(foe.x - run.hero.x)
      stepRun(run, {
        ...NO_INPUT,
        attack: isHugging ? away < 200 && at % 14 < 3 : isNear,
        left: isHugging && away > 170 && way > 0,
        right: isHugging && away > 170 && way < 0,
      })
    },
  }
}

/** The pan was struck, but not hard enough. */
const tips = (hero: HeroName): Scene => {
  const run = facingHim(1, hero)
  holdOver(run, freeSide(run), 2 * CELL)
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: 110,
    step(_, at) {
      stepRun(run, { ...NO_INPUT, down: at < 12, attack: at < 3 })
    },
  }
}

/** The Hundredwight on his back, and who comes to see him there. */
export const hundredwightFilms: Readonly<Record<string, () => Scene>> = {
  "hundredwight-over": () => crosses("bellguard"),
  "hundredwight-hugs": () => sendsHome("magpie"),
  "hundredwight-reels": () => tips("miller"),
}
