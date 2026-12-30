import type { HeroName } from "@/src/sim/heroes"
import type { HeroLook } from "../look"
import type { HeroGlass } from "./figure"
import { bellguard } from "./bellguard"
import { foxglove } from "./foxglove"
import { grandmother } from "./grandmother"
import { magpie } from "./magpie"
import { miller } from "./miller"

export const heroLooks: Readonly<Record<HeroName, HeroLook | HeroGlass>> = {
  bellguard,
  foxglove,
  grandmother,
  magpie,
  miller,
}
