import { layOne } from "./single"
import type { SecretKind } from "./secret"

export const sleepyDrum: SecretKind = {
  sign: "A drum that snores. A bounce on it opens one of its three eyes.",
  answer:
    "Bounce on it three times with plunges, without a landing in between.",
  lay: (site) => layOne(site, "sleepyDrum", { aside: 2, over: 7 }),
}
