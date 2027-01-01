import { parentPort } from "node:worker_threads"
import type { RoomName } from "@/src/sim/rooms"
import type { LevelName } from "./bot"
import type { FoeName } from "@/src/sim/foes"
import type { HeroName } from "@/src/sim/heroes"
import type { SpellName } from "@/src/sim/spells"
import { type Alone, fightAlone } from "./fair"
import { fightHalls, type Halls } from "./halls"
import { playJourney, playTries } from "./journey"
import { playItsLord, playItsWay, type StartName } from "./me"
import { fightUnhurt } from "./unhurt"
import {
  outfitFor,
  playBoss,
  playCandles,
  playDeep,
  playDuel,
  playHen,
  playLegacy,
  playRoom,
  playRun,
  playWay,
  type Greed,
  type Setting,
} from "./measure"
import { playGrind, type Taste } from "./grind"
import { type Judged, judgeFight } from "./judge"
import { lookAtFamily, playFamily } from "./pacing"

/** What a worker is asked to play. */
type Job =
  | { kind: "run"; setting: Setting; spent: number }
  | { kind: "deep"; setting: Setting; spent: number; onlyRuns: boolean }
  | { kind: "room"; setting: Setting; spent: number; room: RoomName }
  | {
      kind: "boss"
      setting: Setting
      spent: number
      hands: LevelName | "mashing"
      spell?: SpellName
    }
  | {
      kind: "duel"
      setting: Setting
      spent: number
      hands: LevelName | "mashing"
      gold: number
      isTaught?: boolean
    }
  | {
      kind: "legacy"
      seed: number
      level: LevelName
      most: number
      isPlain?: boolean
      boss?: RoomName
      greed?: Greed
    }
  | {
      kind: "candles" | "hen" | "way"
      seed: number
      level: LevelName
      most: number
    }
  | {
      kind: "grind"
      seed: number
      level: LevelName
      taste: Taste
      most: number
    }
  | (Alone & { kind: "fair" })
  | { kind: "castles"; seed: number; ringers: number }
  | { kind: "family"; seed: number; level: LevelName; ringers: number }
  | (Judged & { kind: "judge" })
  | {
      kind: "me"
      /** Its fight with the lord, or the way there from one of its starts. */
      what: "lord" | StartName
      random: number
      level: LevelName
      knobs?: Setting["knobs"]
    }
  | { kind: "tries"; setting: Setting; spent: number; most: number }
  | {
      kind: "journey"
      seed: number
      level: LevelName
      most: number
      greed?: Greed
      knobs?: Setting["knobs"]
    }
  | (Halls & { kind: "halls" })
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
    case "deep":
      return [playDeep(outfit(job.setting, job.spent), job.onlyRuns)]
    case "room":
      return playRoom(outfit(job.setting, job.spent), job.room)
    case "boss":
      return [playBoss(outfit(job.setting, job.spent), job.hands, job.spell)]
    case "duel":
      return [
        playDuel(
          outfit(job.setting, job.spent),
          job.hands,
          job.gold,
          job.isTaught,
        ),
      ]
    case "legacy":
      return playLegacy(
        job.seed,
        job.level,
        job.most,
        job.boss,
        job.isPlain,
        job.greed,
      )
    case "candles":
      return playCandles(job.seed, job.level, job.most)
    case "castles":
      return lookAtFamily(job.seed, job.ringers)
    case "family":
      return playFamily(job.seed, job.level, job.ringers)
    case "way":
      return playWay(job.seed, job.level, job.most)
    case "hen":
      return playHen(job.seed, job.level, job.most)
    case "grind":
      return playGrind(job.seed, job.level, job.taste, job.most)
    case "judge":
      return judgeFight(job)
    case "halls":
      return fightHalls(job)
    case "tries":
      return playTries(outfit(job.setting, job.spent), job.most)
    case "journey":
      return playJourney(job.seed, job.level, job.most, job.greed, job.knobs)
    case "me":
      return job.what === "lord"
        ? playItsLord(job.random, job.level, job.knobs)
        : playItsWay(job.what, job.random, job.level, job.knobs)
    case "fair":
      return fightAlone(job)
    case "unhurt":
      return fightUnhurt(job.boss, job.hero, job.seed)
  }
}

parentPort?.on("message", (job: Job) => parentPort?.postMessage(play(job)))
