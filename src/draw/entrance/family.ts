import type { HeroName } from "@/src/sim/heroes"
import type { Legacy } from "@/src/sim/legacy"
import { lordsOf, parts } from "@/src/sim/parts"
import { fetcherOf } from "@/src/sim/promises/lost"
import { isLost } from "@/src/sim/remembered"

/*
 * What the front hall shows of a family. Whoever goes in takes its hat along. The hook of
 * each who didn't come back has only a shadow on it, until somebody fetches the hat.
 */

type Hook = Readonly<{
  hero: HeroName
  /** The hat hangs there again, as somebody has fetched it. */
  isBack: boolean
  /** The last one who went in did. */
  isNew: boolean
}>

type AtHome = Readonly<{
  /** The hooks of those who were lost, in the order in which they went. */
  hooks: readonly Hook[]
  /** Whether the lord at the end of each part was ever beaten. */
  lords: readonly boolean[]
  /** How full the money jar is, from 0 to 1. */
  gold: number
}>

/** The jar is full at so much. It fills fast at first, as little is much to a young family. */
const FULL = 20_000

export const atHomeOf = ({
  family,
  beaten,
  gold,
}: Pick<Legacy, "family" | "beaten" | "gold">): AtHome => ({
  hooks: family.filter(isLost).map((one) => {
    const fetcher = fetcherOf(family, one)
    return {
      hero: one.hero,
      isBack: !!fetcher,
      isNew: !!fetcher && fetcher === family.at(-1),
    }
  }),
  lords: parts.map((_, part) => lordsOf(part).some((hall) => beaten[hall])),
  gold: Math.min(1, Math.log1p(gold / 20) / Math.log1p(FULL / 20)),
})
