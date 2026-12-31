import { parentPort } from "node:worker_threads"
import type { RoomName } from "@/src/sim/rooms"
import type { LevelName } from "./bot"
import type { FoeName } from "@/src/sim/foes"
import type { HeroName } from "@/src/sim/heroes"
import type { SpellName } from "@/src/sim/spells"
import { fightUnhurt } from "./unhurt"
import {
  outfitFor,
  playBoss,
  playCandles,
  playHen,
  playLegacy,
  playRoom,
  playRun,
  type Setting,
} from "./measure"
import { type Judged, judgeFight, spentAtLords } from "./judge"
import { lookAtFamily, playFamily } from "./pacing"

/** What a worker is asked to play. */
type Job =
  | { kind: "run"; setting: Setting; spent: number }
  | { kind: "room"; setting: Setting; spent: number; room: RoomName }
  | {
      kind: "boss"
      setting: Setting
      spent: number
      hands: LevelName | "mashing"
      spell?: SpellName
    }
  | {
      kind: "legacy"
      seed: number
      level: LevelName
      most: number
      isPlain?: boolean
      boss?: RoomName
    }
  | { kind: "candles" | "hen"; seed: number; level: LevelName; most: number }
  | { kind: "castles"; seed: number; heirs: number }
  | { kind: "family"; seed: number; level: LevelName; heirs: number }
  | (Judged & { kind: "judge" })
  | { kind: "arrivals"; seed: number }
  | { kind: "unhurt"; boss: FoeName; hero: HeroName; seed: number }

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
    case "room":
      return playRoom(outfit(job.setting, job.spent), job.room)
    case "boss":
      return [playBoss(outfit(job.setting, job.spent), job.hands, job.spell)]
    case "legacy":
      return playLegacy(job.seed, job.level, job.most, job.boss, job.isPlain)
    case "candles":
      return playCandles(job.seed, job.level, job.most)
    case "castles":
      return lookAtFamily(job.seed, job.heirs)
    case "family":
      return playFamily(job.seed, job.level, job.heirs)
    case "hen":
      return playHen(job.seed, job.level, job.most)
    case "judge":
      return judgeFight(job)
    case "arrivals":
      return spentAtLords(job.seed)
    case "unhurt":
      return fightUnhurt(job.boss, job.hero, job.seed)
  }
}

parentPort?.on("message", (job: Job) => parentPort?.postMessage(play(job)))
