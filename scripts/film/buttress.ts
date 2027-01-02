import { crown } from "@/src/sim/champions/crown"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/*
 * A Buttress on a roof of its own: `npm run film buttress`.
 */

const ROOF = { room: "twoStairs", floor: 34, column: 8 } as const

const fight = (stage: (run: Run) => void, steps: number, press?: Press) =>
  inRoom({
    ...ROOF,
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
  "buttress-turns": () =>
    fight((run) => {
      put(run, "buttress", { ...big, away: 4 })
    }, 130),
  "buttress-crowned": () =>
    fight((run) => {
      crown(put(run, "buttress", { ...big, away: 8 })).facing = -1
    }, 520),
  "buttress-pair": () =>
    fight((run) => {
      // As many as there are in any room.
      for (const away of [5, 11])
        put(run, "buttress", { ...big, away }).facing = -1
    }, 300),
}
