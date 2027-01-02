import { crown } from "@/src/sim/champions/crown"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/*
 * A Buttress on a roof of its own: `npm run film buttress`.
 */

const ROOF = { room: "twoStairs", floor: 34, column: 8 } as const

const fight = (
  stage: (run: Run) => void,
  steps: number,
  press?: Press,
  column: number = ROOF.column,
) =>
  inRoom({
    ...ROOF,
    column,
    steps,
    skips: 20,
    press,
    stage(run) {
      alone(run)
      run.hero.safeSteps = 999
      stage(run)
    },
  })

/** It goes through under it as it rears, and strikes from behind. */
const getsBehind: Press = (at, { hero, rooms, at: here }) => {
  const [goat] = rooms[here].foes
  if (!goat) return {}
  const isPast = hero.x > goat.x + 60
  if (goat.mood === "windup" && !isPast) return { right: true }
  if (goat.mood !== "rest") return {}
  return hero.facing > 0 ? { left: true } : { attack: at % 16 < 3 }
}

const big = { health: 400 }
export const buttressFilms: Readonly<Record<string, () => Scene>> = {
  "buttress-strikes": () =>
    fight((run) => {
      put(run, "buttress", { ...big, away: 8 }).facing = -1
    }, 330),
  "buttress-fights": () =>
    fight(
      (run) => {
        run.hero.safeSteps = 0
        put(run, "buttress", { away: 8, health: 60 }).facing = -1
      },
      420,
      getsBehind,
    ),
  "buttress-stands": () =>
    fight((run) => {
      // Its round is nearly over, and it stands still soon.
      const goat = put(run, "buttress", { ...big, away: 11.5 })
      Object.assign(goat, { facing: -1, moodSteps: 180, stunSteps: 0 })
      run.hero.x -= 1.5 * CELL
    }, 320),
  "buttress-turns": () =>
    fight((run) => {
      put(run, "buttress", { ...big, away: 4 })
    }, 130),
  "buttress-crowned": () =>
    // It is too high for the middle of this room.
    fight(
      (run) => {
        crown(put(run, "buttress", { ...big, away: 6 })).facing = -1
      },
      520,
      undefined,
      21,
    ),
  "buttress-pair": () =>
    fight((run) => {
      // As many as there are in any room.
      for (const away of [5, 11])
        put(run, "buttress", { ...big, away }).facing = -1
    }, 300),
}
