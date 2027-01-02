import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { alone, inRoom, put, type Scene } from "./stage"

/** A row of Yolkels, and a hero who jumps once and then steps aside. */
export const yolkelFilms: Readonly<Record<string, () => Scene>> = {
  "yolkel-hop": () =>
    inRoom({
      room: "spareRoom",
      column: 14,
      floor: 14,
      stage(run) {
        alone(run)
        for (const i of [0, 1, 2, 3]) {
          const egg: Foe = put(run, "yolkel", { away: 4 + i * 1.1, health: 99 })
          egg.facing = -1
        }
        run.hero.safeSteps = 9999
        run.heir = { ...run.heir, quirk: "storyteller" }
      },
      press: (at, run) => ({
        jump: at >= 130 && at < 142,
        left: at > 165 && run.hero.x > 11.5 * CELL,
      }),
      steps: 290,
      skips: 50,
    }),
}
