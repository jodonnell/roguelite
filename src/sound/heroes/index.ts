import type { HeroName } from "@/src/sim/heroes"
import { beekeeper } from "./beekeeper"
import { bellguard } from "./bellguard"
import type { Cry } from "./cry"
import { doorward } from "./doorward"
import { foxglove } from "./foxglove"
import { grandmother } from "./grandmother"
import { magpie } from "./magpie"
import { miller } from "./miller"
import { plain } from "./plain"

/** The heroes with a cry of their own. The others have a plain one. */
const cries: Partial<Record<HeroName, Cry>> = {
  beekeeper,
  bellguard,
  doorward,
  foxglove,
  grandmother,
  magpie,
  miller,
}

export const cryOf = (hero: HeroName): Cry => cries[hero] ?? plain
