import { parentPort } from "node:worker_threads"
import type { LevelName } from "./bot"
import type { FoeName } from "@/src/sim/foes"
import type { HeroName } from "@/src/sim/heroes"
import { outfitFor, playLegacy, playRun, type Setting } from "./measure"
import { fightUnhurt } from "./unhurt"

/** What a worker is asked to play. */
type Job =
  | { kind: "run"; setting: Setting; spent: number }
  | {
      kind: "legacy"
      seed: number
      level: LevelName
      most: number
      isPlain?: boolean
    }
  | { kind: "unhurt"; boss: FoeName; hero: HeroName; seed: number }

/** Plays with what so much gold buys, on top of the levels that are given. */
const playAs = (setting: Setting, spent: number) => {
  const bought = outfitFor(spent, setting.random)
  const levels = { ...bought, ...setting.levels }
  return playRun({ ...setting, levels }).result
}

const play = (job: Job) => {
  switch (job.kind) {
    case "run":
      return [playAs(job.setting, job.spent)]
    case "legacy":
      return playLegacy(job.seed, job.level, job.most, job.isPlain)
    case "unhurt":
      return fightUnhurt(job.boss, job.hero, job.seed)
  }
}

parentPort?.on("message", (job: Job) => parentPort?.postMessage(play(job)))
