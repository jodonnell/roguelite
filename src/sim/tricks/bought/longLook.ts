import { isRiposte } from "@/src/sim/heroes/styles/grandmother"
import { at, type Trick } from "./trick"

/** What each level makes of her answer. That all on her thread feel it is in her knack. */
const HARDER = [1.5, 2, 2]

export const longLook: Trick = {
  blow: ({ hero }, { kind }, level) =>
    kind === "swing" && isRiposte(hero) ? at(level, HARDER) : 1,
}
