import type { SecretKind } from "@/src/sim/secrets/secret"
import { layOddment } from "./oddment"

export const heightMarks: SecretKind = {
  sign: "Marks on a post say how tall the children were. One is absurd.",
  answer: "Jump beside it, as high as you can.",
  lay: (site) => layOddment(site, "heightMarks", { aside: 1, over: 6 }),
}
