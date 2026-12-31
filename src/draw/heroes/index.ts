import type { HeroName } from "@/src/sim/heroes"
import type { HeroGlass } from "./figure"
import { angler } from "./angler"
import { bellguard } from "./bellguard"
import { foxglove } from "./foxglove"
import { grandmother } from "./grandmother"
import { magpie } from "./magpie"
import { miller } from "./miller"
import { warhorse } from "./warhorse"

export const heroLooks: Readonly<Record<HeroName, HeroGlass>> = {
  angler,
  bellguard,
  foxglove,
  grandmother,
  magpie,
  miller,
  warhorse,
}
