import { HOOKS } from "@/src/sim/furniture/hatTree"
import type { SecretKind } from "@/src/sim/secrets/secret"
import { layOddment } from "./oddment"

export const hatTree: SecretKind = {
  sign: "A hat has climbed to the top of a hat stand, and looks down.",
  answer:
    "Knock at the stand until it has hopped down. Who gets up there needn't.",
  lay: (site) =>
    layOddment(site, "hatTree", { aside: 1, over: 7 }, () => ({
      length: HOOKS.length - 1,
    })),
}
