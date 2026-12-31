import { draw } from "@/src/sim/random"
import type { SecretKind } from "@/src/sim/secrets/secret"
import { layOddment } from "./oddment"

export const tableForTwo: SecretKind = {
  sign: "A table is laid for two, and a napkin floats over one of the chairs.",
  answer: "Get up on the empty chair, and wait politely to be served.",
  lay: (site) =>
    layOddment(site, "tableForTwo", { aside: 3, over: 4 }, () => ({
      vx: draw(site.keeper, 2) ? 1 : -1,
    })),
}
