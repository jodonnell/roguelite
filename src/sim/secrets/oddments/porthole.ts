import { draw } from "@/src/sim/random"
import type { SecretKind } from "@/src/sim/secrets/secret"
import { layOddment } from "./oddment"

/** It knocks at least so often, and up to so many times more. */
const FEWEST = 2
const MORE = 3

export const porthole: SecretKind = {
  sign: "Somebody knocks at a round window from outside, and waits.",
  answer: "Knock back as often, and wait for an answer.",
  lay: (site) =>
    layOddment(site, "porthole", { aside: 1, over: 5 }, () => ({
      length: FEWEST + draw(site.keeper, MORE),
    })),
}
