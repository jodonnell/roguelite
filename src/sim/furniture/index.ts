import { chandelier } from "./chandelier"
import { doorstop } from "./doorstop"
import type { FurnitureKind } from "./piece"

/** Everything in rooms that can be played with. */
export const furniture = {
  chandelier,
  doorstop,
} satisfies Record<string, FurnitureKind>

export type FurnitureName = keyof typeof furniture
