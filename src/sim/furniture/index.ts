import { chandelier } from "./chandelier"
import type { FurnitureKind } from "./piece"

/** Everything in rooms that can be played with. */
export const furniture = {
  chandelier,
} satisfies Record<string, FurnitureKind>

export type FurnitureName = keyof typeof furniture
