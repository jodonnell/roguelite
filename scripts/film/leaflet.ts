import { crown } from "@/src/sim/champions/crown"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, put, type Scene } from "./stage"

/* Leaflets, alone and in a heap: `npm run film leaflet`. */

const among = (
  stage: (run: Run) => void,
  press?: (at: number, run: Run) => Partial<Input>,
  steps = 200,
): Scene =>
  inRoom({
    column: 40,
    stage(run) {
      alone(run)
      run.heir = { ...run.heir, quirk: "storyteller" }
      run.hero.safeSteps = 9999
      stage(run)
    },
    press,
    steps,
    skips: 30,
  })

const heap = (run: Run) => {
  for (const away of [3.4, 4.3, 5.2, 6.1, 7])
    put(run, "leaflet", { away }).facing = -1
}

export const leafletFilms: Readonly<Record<string, () => Scene>> = {
  "leaflet-alone": () =>
    among((run) => {
      put(run, "leaflet", { away: 3.4, health: 99 }).facing = -1
    }),
  "leaflet-heap": () => among(heap, undefined, 300),
  /** One blow for as many as it meets. */
  "leaflet-struck": () =>
    among(heap, (at, { hero, rooms, at: here }) => ({
      attack:
        at % 4 < 2 &&
        rooms[here].foes.some(({ x }) => Math.abs(x - hero.x) < 100),
    })),
  "leaflet-burns": () =>
    among((run) => {
      put(run, "leaflet", { away: 3.4, health: 99 }).alight = 300
    }),
  "leaflet-crowned": () =>
    among(
      (run) => {
        crown(put(run, "leaflet", { away: 4 }))
      },
      undefined,
      420,
    ),
}
