import { layGroup } from "./groups"
import type { SecretKind } from "./secret"

const COUNT = 3

export const pinwheels: SecretKind = {
  sign: "Paper pinwheels that a draft turns a little, and then lets go of.",
  answer: "Dash by them, or strike them, so that all turn at once.",
  lay: (site) =>
    layGroup(site, {
      kind: "pinwheels",
      piece: "pinwheel",
      count: COUNT,
      apart: 3,
      high: 4,
    }),
}
