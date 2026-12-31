import { layGroup } from "./groups"
import type { SecretKind } from "./secret"

const COUNT = 4

export const inTurn: SecretKind = {
  sign: "Small panes on strings, and a spark that goes from one to the next.",
  answer: "Strike them in the order in which the spark visits them.",
  lay: (site) =>
    layGroup(site, {
      kind: "inTurn",
      piece: "chime",
      count: COUNT,
      apart: 3,
      high: 4,
    }),
}
