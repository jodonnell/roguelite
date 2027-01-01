import type { Replay } from "./replay"

/*
 * Keeps the last runs in the browser. Where that is full or forbidden, nothing is kept,
 * and nobody hears of it.
 */

const NAME = "replays"
const RUNS = "runs"
/** The oldest go first. */
const MOST_RUNS = 30

export type ReplayStore = Readonly<{
  keep: (replay: Replay) => void
  /** All that are kept, the oldest first. */
  all: () => Promise<readonly Replay[]>
}>

const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const asked = indexedDB.open(NAME, 1)
    asked.onupgradeneeded = () =>
      asked.result.createObjectStore(RUNS, { keyPath: "at" })
    asked.onsuccess = () => resolve(asked.result)
    asked.onerror = () => reject(asked.error)
  })

export const openReplayStore = (): ReplayStore => {
  let opened: Promise<IDBDatabase | null> | null = null
  /** It is asked for only once there is something to keep. */
  const runs = async (mode: IDBTransactionMode) => {
    opened ??= open().catch(() => null)
    return (await opened)?.transaction(RUNS, mode).objectStore(RUNS) ?? null
  }
  const keep = async (replay: Replay) => {
    const all = await runs("readwrite")
    if (!all) return
    // All of it is done or none, and a failure is over with that.
    all.transaction.onerror = (event) => event.preventDefault()
    all.put(replay)
    const keys = all.getAllKeys()
    keys.onsuccess = () => {
      for (const key of keys.result.slice(0, -MOST_RUNS)) all.delete(key)
    }
  }
  const nothing = () => {}
  return {
    keep: (replay) => void keep(replay).catch(nothing),
    async all() {
      const from = await runs("readonly").catch(nothing)
      if (!from) return []
      return new Promise((resolve) => {
        const asked = from.getAll()
        asked.onsuccess = () => resolve(asked.result)
        asked.onerror = () => resolve([])
      })
    },
  }
}
