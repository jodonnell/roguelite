import type { Run } from "@/src/sim/state"
import type { Folk, Known, Line, Memory } from "./folk"
import { type FolkName, folkOf } from "./index"
import { firstNameOf, memoryOf } from "./memory"

export const isEnded = (name: FolkName, { chapter }: Memory): boolean =>
  chapter >= folkOf(name).tale.length

/** What somebody is called now. */
export const nameOf = (known: Known, who: FolkName): string => {
  const { name, endsAs } = folkOf(who)
  const memory = known[who]
  return endsAs && memory && isEnded(who, memory) ? endsAs : name
}

/** Those whose tale is over. */
export const endedOf = (known: Known): FolkName[] =>
  (Object.keys(known) as FolkName[]).filter((name) => {
    const memory = known[name]
    return memory && isEnded(name, memory)
  })

/** What it says of the last ringer: what that did, or how it ended. */
export const greetingOf = (folk: Folk, memory: Memory): Line => {
  const { met, did, fate } = memory
  if (met % 2 === 0 && folk.remembers[did]) return folk.remembers[did]
  if (fate === "home") return folk.cameHome
  return fate === "won" ? folk.won : folk.fell
}

/** Puts names in a line that this one says. */
export const fillIn = (
  run: Run,
  name: FolkName,
  line: Line,
): Exclude<Line, string> => {
  const { text, mood } =
    typeof line === "string" ? ({ text: line, mood: "plain" } as const) : line
  const names = {
    "#last": memoryOf(run, name).last,
    "#ringer": firstNameOf(run.ringer),
    ...folkOf(name).names?.(run),
  }
  const filled = Object.entries(names).reduce(
    (all, [mark, one]) => all.replaceAll(mark, one),
    text,
  )
  return { text: filled, mood }
}

/** What all of them know once a run is over. */
export const handDown = ({ ringer, ending, folk }: Run): Known => {
  const known: Known = {}
  for (const name of Object.keys(folk.known) as FolkName[]) {
    const memory = folk.known[name]
    if (!memory) continue
    const guest = [...folk.guests, ...folk.past].find(
      (one) => one.name === name && one.hasTold,
    )
    known[name] = guest
      ? {
          ...memory,
          last: firstNameOf(ringer),
          did: guest.did,
          fate: ending ?? "fallen",
          away: 0,
        }
      : { ...memory, away: memory.away + 1 }
  }
  return known
}
