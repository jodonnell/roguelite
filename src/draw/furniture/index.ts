import type { FurnitureName } from "@/src/sim/furniture"
import { chandelier } from "./chandelier"
import { doorstop } from "./doorstop"
import type { FurnitureLook } from "./figure"

/** How each piece of furniture looks. */
export const furnitureLooks: Readonly<Record<FurnitureName, FurnitureLook>> = {
  chandelier,
  doorstop,
}
