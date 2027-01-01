import type { HeroName } from "@/src/sim/heroes"
import type { Guild } from "@/src/sim/guild"
import { lordsOf, parts } from "@/src/sim/parts"
import type { Run } from "@/src/sim/state"

/*
 * What the front hall shows of a guild. Everybody leaves the everyday hat on a hook and
 * goes in with the good one. Whoever comes home takes it off again.
 */

type AtHome = Readonly<{
  /** The hats on the hooks, the last of them that of whoever goes in now. */
  hats: readonly HeroName[]
  /** Whether the lord at the end of each part was ever beaten. */
  lords: readonly boolean[]
  /** How full the money jar is, from 0 to 1. */
  gold: number
}>

/** The jar is full at so much. It fills fast at first, as little is much to a young guild. */
const FULL = 20_000

export const atHomeOf = (
  { ringers, beaten, gold }: Pick<Guild, "ringers" | "beaten" | "gold">,
  { ringer }: Pick<Run, "ringer">,
): AtHome => ({
  hats: [
    ...ringers
      .filter(({ hasWon, cameHome }) => !hasWon && !cameHome)
      .map(({ hero }) => hero),
    ringer.hero,
  ],
  lords: parts.map((_, part) => lordsOf(part).some((hall) => beaten[hall])),
  gold: Math.min(1, Math.log1p(gold / 20) / Math.log1p(FULL / 20)),
})
