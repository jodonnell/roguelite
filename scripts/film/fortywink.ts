import { CELL } from "@/src/sim/grid"
import { createFoe } from "@/src/sim/stepFoes"
import { inRoom, put, type Scene } from "./stage"

/** A heap of Fortywinks: how they sleep, wake at two swings, come, and sleep again. */
export const fortywinkFilms: Readonly<Record<string, () => Scene>> = {
  "fortywink-wakes": () =>
    inRoom({
      room: "giantTable",
      part: 2,
      column: 16,
      floor: 19,
      stage(run) {
        const room = run.rooms[run.at]
        room.foes = []
        run.heir = { ...run.heir, quirk: "storyteller" }
        run.hero.safeSteps = 9999
        const { width } = createFoe("fortywink", 1, 0, 0)
        for (const i of [0, 1, 2]) {
          const away = 4.5 + (i * (width + 6)) / CELL
          put(run, "fortywink", { away, health: 99 }).facing = -1
        }
      },
      press: (at) => ({ attack: at === 150 || at === 215 }),
      steps: 520,
      skips: 60,
    }),
}
