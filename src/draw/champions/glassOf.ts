import type { Foe } from "@/src/sim/foes/foe"
import type { FoeGlass } from "../foes/figure"
import { foeGlasses } from "../foes/index"
import { championGlasses } from "./index"

/** What a foe is drawn as: in the best that it has, if it is a champion. */
export const glassOf = ({ kind, reign }: Foe): FoeGlass =>
  (reign && championGlasses[kind]) || foeGlasses[kind]
