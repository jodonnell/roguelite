import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

const lampOf = (run: Run) => run.rooms[run.at].foes[0]

const withLamp = (press: Press, steps: number, away = 6) =>
  inRoom({
    column: 48,
    stage(run) {
      alone(run)
      Object.assign(put(run, "lumbago", { away, health: 200 }), {
        facing: -1,
        stunSteps: 0,
        moodSteps: 40,
      })
      run.hero.safeSteps = 9999
    },
    press,
    steps,
  })

/** A Lumbago alone with a hero: it straightens up, and its back goes. */
export const lumbagoFilms: Readonly<Record<string, () => Scene>> = {
  /** One gets under its shade in time, and hits it once its light is out. */
  "lumbago-lit": () =>
    withLamp((_, run) => {
      const lamp = lampOf(run)
      const { mood, moodSteps } = lamp
      return {
        right:
          mood === "windup" &&
          moodSteps > 45 &&
          lamp.x - run.hero.x > 1.6 * CELL,
        attack: mood === "rest" && moodSteps % 30 === 20,
      }
    }, 330),
  /** One stays in the dark. */
  "lumbago-dark": () => withLamp(() => ({}), 240),
  /** Nobody is near, and then somebody runs around it. */
  "lumbago-life": () =>
    withLamp(
      (at) => ({ right: at > 190 && at < 262, left: at > 290 && at < 360 }),
      400,
      12.5,
    ),
}
