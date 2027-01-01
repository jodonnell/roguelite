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

const change = (database: IDBDatabase) => {
  const transaction = database.transaction(RUNS, "readwrite")
  // All of it is done or none, and a failure is over with that.
  transaction.onerror = (event) => event.preventDefault()
  return transaction.objectStore(RUNS)
}
const put = (database: IDBDatabase, replay: Replay) => {
  const runs = change(database)
  runs.put(replay)
  // Otherwise a page that is being closed takes it along.
  runs.transaction.commit()
}
const sweep = (database: IDBDatabase) => {
  const runs = change(database)
  const keys = runs.getAllKeys()
  keys.onsuccess = () => {
    for (const key of keys.result.slice(0, -MOST_RUNS)) runs.delete(key)
  }
}

export const openReplayStore = (): ReplayStore => {
  let database: IDBDatabase | null = null
  // At once: a page that is being closed has no time left to open it.
  const opened = open().then(
    (now) => (database = now),
    () => null,
  )
  let last: number | null = null
  const keep = async (replay: Replay) => {
    // Without waiting, as it may be the last that this page does.
    const now = database ?? (await opened)
    if (!now) return
    put(now, replay)
    if (replay.at !== last) sweep(now)
    last = replay.at
  }
  return {
    keep: (replay) => void keep(replay).catch(() => {}),
    async all() {
      const now = await opened
      if (!now) return []
      return new Promise((resolve) => {
        const asked = now.transaction(RUNS).objectStore(RUNS).getAll()
        asked.onsuccess = () => resolve(asked.result)
        asked.onerror = () => resolve([])
      })
    },
  }
}
