import { CROOKED } from "@/src/sim/furniture/crookedAunt"
import { draw } from "@/src/sim/random"
import type { SecretKind } from "@/src/sim/secrets/secret"
import { layOddment } from "./oddment"

export const crookedAunt: SecretKind = {
  sign: "A portrait hangs askew, and the lady in it holds on to her tea.",
  answer: "Knock its lower edge back to where it belongs, and leave it there.",
  lay: (site) =>
    layOddment(site, "crookedAunt", { aside: 2, over: 5 }, () => ({
      spin: draw(site.keeper, 2) ? CROOKED : -CROOKED,
    })),
}
