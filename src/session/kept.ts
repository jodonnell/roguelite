import type { Legacy } from "@/src/sim/legacy"
import { stepRun } from "@/src/sim/run"
import { NO_INPUT } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { readBack, writeDown } from "@/src/sim/writeDown"
import { loadLegacy, type SaveStorage, saveLegacy } from "./save"

/*
 * Keeps the run that somebody is in as it was at the last door, beside the save of the
 * family. Several windows of the game share both: the one in which somebody began last
 * has them, and the others hear of it.
 */

const RUN = "run"
/** Counts how often somebody began. Who has the last number has the save. */
const TURN = "turn"

/** A run, and what the family had before it: what it has learned since is in the run. */
export type Kept = Readonly<{ legacy: Legacy; run: Run }>

type Keeper = Readonly<{
  load: (seed: number) => Readonly<{ legacy: Legacy; run: Run | null }>
  saveLegacy: (legacy: Legacy) => void
  /** Tells whether there was room for it. If not, none is kept. */
  keep: (kept: Kept) => boolean
  /** Takes the run away. */
  drop: () => void
  /** Brings back what was dropped last. */
  putBack: () => void
  /** Makes this the window that has the save. */
  claim: () => void
  /** Whether somebody has begun in another window since then. */
  isLost: () => boolean
  /** Whether another window has changed anything since this one looked. */
  hasChanged: () => boolean
}>

/** A build goes on only with what it has kept itself: `version` tells them apart. */
export const createKeeper = (storage: SaveStorage, version: string): Keeper => {
  /** The storage may be forbidden. */
  const get = (key: string): string | null => {
    try {
      return storage.getItem(key)
    } catch {
      return null
    }
  }
  const set = (key: string, text: string): boolean => {
    try {
      storage.setItem(key, text)
      return true
    } catch {
      return false
    }
  }
  const look = () => [get("legacy"), get(RUN)]
  let seen = look()
  let turn: string | null = null
  let last = ""

  const readRun = (): Kept | null => {
    const text = get(RUN)
    if (!text) return null
    try {
      const read = () =>
        readBack(text) as Partial<Kept & { version: string }> | null
      const kept = read()
      const tried = read()
      if (kept?.version !== version || !kept.run || !kept.legacy) return null
      // If it can't be played on, it is better to know now.
      if (tried?.run) stepRun(tried.run, NO_INPUT)
      return { legacy: kept.legacy, run: kept.run }
    } catch {
      return null
    }
  }
  const write = (text: string) => {
    const isDone = set(RUN, text)
    // An older door is no place to go on from.
    if (!isDone) set(RUN, "")
    seen = look()
    return isDone
  }

  return {
    load(seed) {
      const kept = readRun()
      if (!kept && get(RUN)) set(RUN, "")
      seen = look()
      return kept ?? { legacy: loadLegacy(storage, seed), run: null }
    },
    saveLegacy(legacy) {
      saveLegacy(storage, legacy)
      seen = look()
    },
    keep({ legacy, run }) {
      try {
        last = writeDown({ version, legacy, run })
      } catch (error) {
        // Something in it isn't plain data. Nobody should lose the game by that.
        reportError(error)
        last = ""
      }
      return write(last) && last !== ""
    },
    drop: () => void write(""),
    putBack: () => void write(last),
    claim() {
      const next = String(Number(get(TURN) ?? 0) + 1)
      set(TURN, next)
      // Where nothing can be kept, no other window can take it either.
      turn = get(TURN) === next ? next : null
    },
    isLost: () => turn !== null && get(TURN) !== turn,
    hasChanged() {
      const now = look()
      return now.some((text, i) => text !== seen[i])
    },
  }
}
