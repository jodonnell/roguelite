import type { HeroName } from "@/src/sim/heroes"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import { CELL } from "@/src/sim/grid"
import {
  atHim,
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

/** He hangs over somebody at the wall, and the floor there doesn't hold him. */
const fallsThrough = (hero: HeroName): Scene => {
  const run = facingHim(2, hero)
  const foe = begin(run, "hang")
  const left = 4.5 * CELL
  Object.assign(run.hero, { x: left, y: 16 * CELL })
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: 260,
    step(_, at) {
      const isFalling = foe.attack === "hang" && foe.moodSteps > 44
      const isStuck = foe.attack === "stuck"
      const away = foe.x - run.hero.x
      stepRun(run, {
        ...NO_INPUT,
        right: foe.mood === "strike" && isFalling && run.hero.x < 8 * CELL,
        left: isStuck && away < -150,
        attack: isStuck && Math.abs(away) < 200 && at % 14 < 3,
      })
    },
  }
}

/** He does this once, and somebody stands there and looks on. */
const does = (attack: string, cracks = 0, idea?: "bowls" | "plumb"): Scene => {
  const run = facingHim(cracks, "bellguard", idea)
  const foe = begin(run, attack, 3)
  const middle = CELL * 16
  const x = middle - Math.sign(foe.x - middle) * (attack === "leap" ? 700 : 120)
  const y = attack === "leap" ? 16 * CELL : 13 * CELL
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: 190,
    before: () => begin(run, attack, 3),
    step() {
      Object.assign(run.hero, { x, y, vx: 0, vy: 0, safeSteps: 9, facing: 1 })
      stepRun(run, NO_INPUT)
    },
  }
}

/** Somebody comes in, and he wakes up. */
const wakes = (): Scene => {
  const run = atHim()
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: 240,
    step: () => stepRun(run, NO_INPUT),
  }
}

/** The last blow, and where he goes. */
const ends = (): Scene => {
  const run = facingHim(2)
  const foe = him(run)
  foe.health = 1
  const way = Math.sign(CELL * 16 - foe.x)
  Object.assign(run.hero, { x: foe.x + way * 4 * CELL, facing: -way })
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: 260,
    step(_, at) {
      const isNear = Math.abs(foe.x - run.hero.x) < 170
      stepRun(run, {
        ...NO_INPUT,
        attack: foe.health > 0 && isNear && at % 14 < 3,
        left: foe.health > 0 && !isNear && way > 0,
        right: foe.health > 0 && !isNear && way < 0,
      })
    },
  }
}

/** The Hundredwight on his back, and who comes to see him there. */
export const hundredwightFilms: Readonly<Record<string, () => Scene>> = {
  "hundredwight-wakes": wakes,
  "hundredwight-ends": ends,
  "hundredwight-over": () => crosses("bellguard"),
  "hundredwight-hugs": () => sendsHome("magpie"),
  "hundredwight-falls": () => fallsThrough("bellguard"),
  "hundredwight-does-heave": () => does("heave"),
  "hundredwight-does-ounces": () => does("ounces"),
  "hundredwight-does-whirl": () => does("whirl"),
  "hundredwight-does-leap": () => does("leap", 1),
  "hundredwight-does-hang": () => does("hang", 2),
  "hundredwight-does-bowl": () => does("bowl", 0, "bowls"),
  "hundredwight-does-plumb": () => does("plumb", 0, "plumb"),
}
