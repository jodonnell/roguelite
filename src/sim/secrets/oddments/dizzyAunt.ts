import { UPENDED } from "@/src/sim/furniture/dizzyAunt"
import { draw } from "@/src/sim/random"
import type { SecretKind } from "@/src/sim/secrets/secret"
import { layOddment } from "./oddment"

export const dizzyAunt: SecretKind = {
  sign: "A portrait hangs on its head, and the lady in it holds on to her hair.",
  answer: "Turn it the right way up with two blows, and leave it alone then.",
  lay: (site) =>
    layOddment(site, "dizzyAunt", { aside: 2, over: 5 }, () => ({
      spin: draw(site.keeper, 2) ? UPENDED : -UPENDED,
    })),
}
