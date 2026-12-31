import { parentPort } from "node:worker_threads"
import type { LevelName } from "./bot"
import { outfitFor, playLegacy, playRun, type Setting } from "./measure"

/** What a worker is asked to play. */
type Job =
  | { kind: "run"; setting: Setting; spent: number }
  | { kind: "legacy"; seed: number; level: LevelName; most: number }

/** Plays with what so much gold buys, on top of the levels that are given. */
const playAs = (setting: Setting, spent: number) => {
  const bought = outfitFor(spent, setting.random)
  const levels = { ...bought, ...setting.levels }
  return playRun({ ...setting, levels }).result
}

parentPort?.on("message", (job: Job) => {
  const results =
    job.kind === "run"
      ? [playAs(job.setting, job.spent)]
      : playLegacy(job.seed, job.level, job.most)
  parentPort?.postMessage(results)
})
