import { angler } from "./angler"
import { beekeeper } from "./beekeeper"
import { bellguard } from "./bellguard"
import { doorward } from "./doorward"
import { foxglove } from "./foxglove"
import { grandmother } from "./grandmother"
import type { HeroKind } from "./hero"
import { magpie } from "./magpie"
import { miller } from "./miller"
import { warhorse } from "./warhorse"

/** Every hero that a ringer can be. */
export const heroes = {
  angler,
  beekeeper,
  bellguard,
  doorward,
  foxglove,
  grandmother,
  magpie,
  miller,
  warhorse,
} satisfies Record<string, HeroKind>

export type HeroName = keyof typeof heroes
