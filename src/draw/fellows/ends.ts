import { firstNameOf } from "@/src/sim/fellows/fellows"
import { carriedIn } from "@/src/sim/fellows/family"
import type { Run } from "@/src/sim/state"

/* What the page after a run says of the family, where that is tried out. */

const together = (names: readonly string[]) =>
  names.length < 2
    ? names.join()
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`

const first = (name: string) => name.split(" ")[0]

/** Instead of "Here ends the tale of", where it doesn't end. */
export const fellowsTitle = ({
  fellows,
  ending,
  ringer,
}: Run): string | null =>
  fellows?.name === "piggyback" && ending === "fallen"
    ? `${ringer.name} sits in the castle, and waits`
    : null

/** Who came home with the hero or before it, or what its fall means. */
export const fellowsMore = (run: Run): string | null => {
  const { fellows, ending, ringer } = run
  if (!fellows) return null
  const carried = carriedIn(run).map(first)
  if (carried.length > 0) return `Carried home: ${together(carried)}`
  if (fellows.name === "piggyback")
    return ending === "fallen" ? "Somebody has to go and get them" : null
  const safe = fellows.relieved.map(firstNameOf)
  if (ending !== "fallen") return null
  return safe.length > 0
    ? `${together(safe)} got home, thanks to ${firstNameOf(ringer)}`
    : `${firstNameOf(ringer)} is gone for good`
}
