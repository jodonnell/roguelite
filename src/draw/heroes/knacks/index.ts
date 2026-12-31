import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { beekeeper } from "./beekeeper"
import { bellguard } from "./bellguard"
import { doorward } from "./doorward"
import { foxglove } from "./foxglove"
import { grandmother } from "./grandmother"
import type { KnackLook } from "./look"
import { magpie } from "./magpie"
import { miller } from "./miller"

export const knackLooks: Readonly<Record<HeroName, KnackLook>> = {
  beekeeper,
  bellguard,
  doorward,
  foxglove,
  grandmother,
  magpie,
  miller,
}

/** What the spell key does in this run, if anything. */
export const spellDeedOf = ({ heir, stats }: Run): string | undefined =>
  knackLooks[heir.hero].deed ??
  (stats.fireflies > 0 ? "Send out fireflies" : undefined)
