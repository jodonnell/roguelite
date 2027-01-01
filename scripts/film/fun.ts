import { CELL } from "@/src/sim/grid"
import { createFun } from "@/src/sim/fun/fun"
import { hunterOf } from "@/src/sim/hunter/hunter"
import { stepRun } from "@/src/sim/run"
import { chased } from "../../test/sim/hunter/hunts"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/*
 * The ideas that are only tried out: see docs/reports/fun.md.
 */

export const funFilms = {
  /** Three handfuls, and two blows while it counts. */
  "fun-bait": () => {
    const run = chased({ seed: 5 })
    run.fun = createFun("bait")
    run.gold = 640
    run.hasMap = true
    const hunter = hunterOf(run)
    if (!hunter) throw new Error("Nobody hunts here")
    let struck = 0
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      steps: 620,
      skips: 20,
      step(buttons, at) {
        for (let i = 0; i < 900 && hunter.room !== run.at; i += 1) {
          stepRun(run, buttons)
        }
        const { hero } = run
        const isCounting = hunter.foe.attack === "counts"
        const counted = run.fun?.bait?.counted ?? 0
        const way = hunter.foe.x < hero.x ? -1 : 1
        const far = Math.abs(hunter.foe.x - hero.x)
        const isNear = far < 110
        const strikes = isCounting && isNear && counted > 70
        if (strikes) struck += 1
        const isOff = at >= 90 && !isCounting && far < 260
        const goes = isCounting && !isNear && counted > 40
        stepRun(run, {
          ...buttons,
          down: at >= 8 && at < 86,
          left: (isOff && way > 0) || (goes && way < 0),
          right: (isOff && way < 0) || (goes && way > 0),
          attack: strikes && struck % 8 < 4,
        })
      },
      before() {
        const wide = run.rooms[run.at].grid[0].length * CELL
        run.hero.x += run.hero.x > wide / 2 ? -560 : 560
        const { foe } = hunter
        const x = run.hero.x + (run.hero.x > wide / 2 ? -620 : 620)
        const y = run.hero.y - 200
        Object.assign(foe, { x, y, wasX: x, wasY: y })
      },
    }
  },
} satisfies Record<string, () => Scene>
