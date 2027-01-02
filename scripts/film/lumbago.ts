import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

const lampOf = (run: Run) => run.rooms[run.at].foes[0]

const withLamp = (press: Press, steps: number, away = 6, moodSteps = 40) =>
  inRoom({
    column: 48,
    stage(run) {
      alone(run)
      Object.assign(put(run, "lumbago", { away, health: 200 }), {
        facing: -1,
        stunSteps: 0,
        moodSteps,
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
  /** What it does while it stands there, one after the other. */
  "lumbago-habits": () =>
    withLamp(
      (at, run) => {
        const starts = at % 170 === 0
        Object.assign(lampOf(run), {
          mood: starts ? "rest" : "idle",
          moodSteps: 0,
        })
        return {}
      },
      500,
      4,
    ),
  /** Somebody runs around it, and it has to turn. */
  "lumbago-turns": () =>
    withLamp(
      (at) => ({ right: at > 8 && at < 62, left: at > 78 && at < 130 }),
      130,
      3,
      -60,
    ),
}
