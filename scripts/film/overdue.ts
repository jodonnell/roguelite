import type { Run } from "@/src/sim/state"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/* An Overdue in its own library: how it waits, sweeps, hangs there, and makes off. */

const meets =
  (gold: number, away = 7, count = 1) =>
  (run: Run) => {
    alone(run)
    run.gold = gold
    run.heir = { ...run.heir, quirk: "storyteller" }
    for (let i = 0; i < count; i += 1) {
      const side = i % 2 ? -1 : 1
      const foe = put(run, "overdue", {
        away: side * (away + i),
        up: i,
        health: 99,
      })
      foe.stunSteps = 0
    }
  }

/** Over it as it comes, and then at it. */
const jumpsAndHits: Press = (at, run) => {
  const [ghost] = run.rooms[run.at].foes
  if (!ghost) return {}
  const way = ghost.x - run.hero.x
  const isNear = Math.abs(way) < 360 && ghost.mood === "strike"
  const isOver = ghost.mood === "rest"
  return {
    jump: isNear,
    left: isOver && way < -170,
    right: isOver && way > 170,
    attack: isOver && Math.abs(way) < 190 && at % 16 < 3,
  }
}

const COLUMN = 40

export const overdueFilms: Readonly<Record<string, () => Scene>> = {
  /** It sweeps through under a hero, who then has it all to itself. */
  "overdue-sweeps": () =>
    inRoom({
      column: COLUMN,
      stage: meets(0),
      press: jumpsAndHits,
      steps: 330,
    }),
  /** It gets what it came for. */
  "overdue-collects": () =>
    inRoom({ column: COLUMN, stage: meets(100), steps: 420 }),
  /** Several of them, for how long a frame takes. */
  "overdue-crowd": () =>
    inRoom({ column: COLUMN, stage: meets(0, 5, 5), steps: 200 }),
}
