import type { Heir } from "@/src/sim/heirs"
import type { Run } from "@/src/sim/state"
import type { Folk, Known, Line, Memory } from "./folk"
import { type FolkName, folkOf } from "./index"

/** No more names than this are kept. */
const MOST_NAMES = 6

export const createMemory = (): Memory => ({
  met: 0,
  chapter: 0,
  deeds: 0,
  names: [],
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

const firstNameOf = ({ name }: Heir) => name.split(" ")[0]

/** Notes that this heir did what the tale waits for. */
export const addDeed = (run: Run, name: FolkName) => {
  const memory = memoryOf(run, name)
  memory.deeds += 1
  memory.names = [...memory.names, firstNameOf(run.heir)].slice(-MOST_NAMES)
}

export const isEnded = (name: FolkName, { chapter }: Memory): boolean =>
  chapter >= folkOf(name).tale.length

/** Those whose tale is over. */
export const endedOf = (known: Known): FolkName[] =>
  (Object.keys(known) as FolkName[]).filter((name) => {
    const memory = known[name]
    return memory && isEnded(name, memory)
  })

/** What it says of the last heir: what that did, or how it ended. */
export const greetingOf = (folk: Folk, memory: Memory): Line => {
  const { met, did, fate } = memory
  if (met % 2 === 0) return folk.remembers[did] ?? folk.remembers.left
  return fate === "won" ? folk.won : folk.fell
}

/** Puts names in a line. */
export const fillIn = (
  line: Line,
  { last }: Memory,
  heir: Heir,
): Exclude<Line, string> => {
  const { text, mood } =
    typeof line === "string" ? ({ text: line, mood: "plain" } as const) : line
  const filled = text
    .replaceAll("#last", last)
    .replaceAll("#heir", firstNameOf(heir))
  return { text: filled, mood }
}

/** What all of them know once a run is over. */
export const handDown = ({ heir, ending, folk }: Run): Known => {
  const known: Known = {}
  for (const name of Object.keys(folk.known) as FolkName[]) {
    const memory = folk.known[name]
    if (!memory) continue
    const guest = folk.guests.find((one) => one.name === name && one.hasTold)
    known[name] = guest
      ? {
          ...memory,
          last: firstNameOf(heir),
          did: guest.did,
          fate: ending ?? "fallen",
          away: 0,
        }
      : { ...memory, away: memory.away + 1 }
  }
  return known
}
