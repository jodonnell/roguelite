import { bellguard } from "./bellguard"
import { foxglove } from "./foxglove"
import { grandmother } from "./grandmother"
import type { HeroKind } from "./hero"
import { magpie } from "./magpie"
import { miller } from "./miller"

/** Every hero that an heir can be. */
export const heroes = {
  bellguard,
  foxglove,
  grandmother,
  magpie,
  miller,
} satisfies Record<string, HeroKind>

export type HeroName = keyof typeof heroes
