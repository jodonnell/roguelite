import { parentPort } from "node:worker_threads"
import type { RoomName } from "@/src/sim/rooms"
import type { LevelName } from "./bot"
import {
  outfitFor,
  playBoss,
  playLegacy,
  playRun,
  type Setting,
} from "./measure"

/** What a worker is asked to play. */
type Job =
  | { kind: "run"; setting: Setting; spent: number }
  | {
      kind: "boss"
      setting: Setting
      spent: number
      hands: LevelName | "mashing"
    }
  | {
      kind: "legacy"
      seed: number
      level: LevelName
      most: number
      boss?: RoomName
    }

/** With what so much gold buys, on top of the levels that are given. */
const outfit = (setting: Setting, spent: number): Setting => {
  const bought = outfitFor(spent, setting.random)
  const levels = { ...bought, ...setting.levels }
  return { ...setting, levels }
}

const play = (job: Job) => {
  switch (job.kind) {
    case "run":
      return [playRun(outfit(job.setting, job.spent)).result]
    case "boss":
      return [playBoss(outfit(job.setting, job.spent), job.hands)]
    case "legacy":
      return playLegacy(job.seed, job.level, job.most, job.boss)
  }
}

parentPort?.on("message", (job: Job) => parentPort?.postMessage(play(job)))
