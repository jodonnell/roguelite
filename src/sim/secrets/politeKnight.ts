import { layOne } from "./single"
import type { SecretKind } from "./secret"

export const politeKnight: SecretKind = {
  sign: "An empty suit of armor that bows, and waits for something.",
  answer: "Stand before it and hold down, to bow as well.",
  lay: (site) => layOne(site, "politeKnight", { aside: 2, over: 4 }),
}
