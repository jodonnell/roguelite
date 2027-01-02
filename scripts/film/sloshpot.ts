import type { Input } from "@/src/sim/input"
import { crown } from "@/src/sim/champions/crown"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, put, type Scene } from "./stage"

/*
 * A Sloshpot at work in its own kitchen: `npm run film sloshpot`.
 */

const KITCHEN = {
  room: "sunkenKitchen" as RoomName,
  floor: 34,
  column: 14,
  steps: 330,
  skips: 20,
}

const fight = (
  stage: (run: Run) => void,
  press?: (at: number, run: Run) => Partial<Input>,
): Scene =>
  inRoom({
    ...KITCHEN,
    stage(run) {
      alone(run)
      run.heir = { ...run.heir, quirk: "storyteller" }
      stage(run)
    },
    press,
  })

/** The hero strikes as soon as the jam is near. */
const batsBack = (_: number, { hero, shots, stats, step }: Run) => ({
  attack:
    step % 4 < 2 && shots.some(({ x }) => Math.abs(x - hero.x) < stats.reach),
})

export const sloshpotFilms: Readonly<Record<string, () => Scene>> = {
  "sloshpot-throws": () =>
    fight((run) => {
      put(run, "sloshpot", { away: 5, up: 3.4, health: 99 })
    }),
  "sloshpot-answered": () =>
    fight((run) => {
      put(run, "sloshpot", { away: 5, up: 3.4, health: 30 })
    }, batsBack),
  "sloshpot-dozes": () =>
    fight((run) => {
      put(run, "sloshpot", { away: 5, up: 1 }).isAsleep = true
    }),
  "sloshpot-crowned": () =>
    fight((run) => {
      run.hero.safeSteps = 999
      crown(put(run, "sloshpot", { away: 5, up: 3.4 }))
    }),
  "sloshpot-crowd": () =>
    fight((run) => {
      run.hero.safeSteps = 999
      for (const away of [-6, 4, 6, 9])
        put(run, "sloshpot", { away, up: 3.4, health: 99 })
    }),
}
