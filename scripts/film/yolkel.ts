import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, put, type Scene } from "./stage"

/** So many of them in a row before the hero. */
const row = (run: Run, count: number) => {
  alone(run)
  for (let i = 0; i < count; i += 1)
    put(run, "yolkel", { away: 4 + i * 1.1, health: 99 }).facing = -1
  run.hero.safeSteps = 9999
  run.heir = { ...run.heir, quirk: "storyteller" }
}

/** Yolkels, and a hero whom they admire. */
export const yolkelFilms: Readonly<Record<string, () => Scene>> = {
  /** The hero jumps once, and then steps aside. */
  "yolkel-hop": () =>
    inRoom({
      room: "spareRoom",
      column: 14,
      floor: 14,
      stage: (run) => row(run, 4),
      press: (at, run) => ({
        jump: at >= 130 && at < 142,
        left: at > 165 && run.hero.x > 11.5 * CELL,
      }),
      steps: 290,
      skips: 50,
    }),
  /** It never jumps: they toddle after it, turn round and wait. */
  "yolkel-toddle": () =>
    inRoom({
      room: "spareRoom",
      column: 14,
      floor: 14,
      stage: (run) => row(run, 2),
      press: (at) => ({
        left: at > 70 && at < 92,
        right: at > 170 && at < 240,
      }),
      steps: 400,
      skips: 20,
    }),
}
