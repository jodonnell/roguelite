import { draw } from "@/src/sim/random"
import type { SecretKind } from "@/src/sim/secrets/secret"
import { layOddment } from "./oddment"

export const shadowJar: SecretKind = {
  sign: "A lamp throws the shadow of a jar on the wall, and there is no jar.",
  answer: "Strike the empty air between them, where the jar has to be.",
  lay: (site) =>
    layOddment(site, "shadowJar", { aside: 3, over: 4 }, () => ({
      vx: draw(site.keeper, 2) ? 1 : -1,
    })),
}
