import type { HeroName } from "@/src/sim/heroes"
import type { HeroGlass } from "./figure"
import { beekeeper } from "./beekeeper"
import { bellguard } from "./bellguard"
import { doorward } from "./doorward"
import { foxglove } from "./foxglove"
import { grandmother } from "./grandmother"
import { magpie } from "./magpie"
import { miller } from "./miller"

export const heroLooks: Readonly<Record<HeroName, HeroGlass>> = {
  beekeeper,
  bellguard,
  doorward,
  foxglove,
  grandmother,
  magpie,
  miller,
}
