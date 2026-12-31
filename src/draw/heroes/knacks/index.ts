import type { HeroName } from "@/src/sim/heroes"
import { angler } from "./angler"
import { bellguard } from "./bellguard"
import { foxglove } from "./foxglove"
import { grandmother } from "./grandmother"
import type { KnackLook } from "./look"
import { magpie } from "./magpie"
import { miller } from "./miller"
import { warhorse } from "./warhorse"

export const knackLooks: Readonly<Record<HeroName, KnackLook>> = {
  angler,
  bellguard,
  foxglove,
  grandmother,
  magpie,
  miller,
  warhorse,
}
