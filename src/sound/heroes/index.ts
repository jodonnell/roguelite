import type { HeroName } from "@/src/sim/heroes"
import { angler } from "./angler"
import { beekeeper } from "./beekeeper"
import { bellguard } from "./bellguard"
import type { Cry } from "./cry"
import { doorward } from "./doorward"
import { foxglove } from "./foxglove"
import { grandmother } from "./grandmother"
import { magpie } from "./magpie"
import { miller } from "./miller"
import { plain } from "./plain"
import { warhorse } from "./warhorse"

/** The heroes with a cry of their own. The others have a plain one. */
const cries: Partial<Record<HeroName, Cry>> = {
  angler,
  beekeeper,
  bellguard,
  doorward,
  foxglove,
  grandmother,
  magpie,
  miller,
  warhorse,
}

export const cryOf = (hero: HeroName): Cry => cries[hero] ?? plain
