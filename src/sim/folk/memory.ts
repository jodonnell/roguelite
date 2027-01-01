import type { Ringer } from "@/src/sim/ringers"
import type { Run } from "@/src/sim/state"
import type { Memory } from "./folk"
import type { FolkName } from "./index"

/** No more names than this are kept. */
const MOST_NAMES = 6

export const createMemory = (): Memory => ({
  met: 0,
  chapter: 0,
  deeds: 0,
  names: [],
  suppers: 0,
  last: "",
  did: "",
  fate: "fallen",
  away: 0,
})

/** What it knows of the family. If it is nobody yet, it gets to know it now. */
export const memoryOf = (run: Run, name: FolkName): Memory => {
  const { known } = run.folk
  return (known[name] ??= createMemory())
}

export const firstNameOf = ({ name }: Ringer) => name.split(" ")[0]

/** Notes that this ringer did what the tale waits for. */
export const addDeed = (run: Run, name: FolkName) => {
  const memory = memoryOf(run, name)
  memory.deeds += 1
  memory.names = [...memory.names, firstNameOf(run.ringer)].slice(-MOST_NAMES)
}
