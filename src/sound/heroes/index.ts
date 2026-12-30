import type { HeroName } from "@/src/sim/heroes"
import type { Cry } from "./cry"
import { plain } from "./plain"

/** The heroes with a cry of their own. The others have a plain one. */
const cries: Partial<Record<HeroName, Cry>> = {}

export const cryOf = (hero: HeroName): Cry => cries[hero] ?? plain
