import type { SecretKind } from "@/src/sim/secrets/secret"
import { layOddment } from "./oddment"

export const guestClock: SecretKind = {
  sign: "A clock with three hours, that goes on only when somebody comes in.",
  answer: "Go out and come back, until it strikes three.",
  lay: (site) =>
    layOddment(site, "guestClock", { aside: 1, over: 5 }, () => ({
      length: 0,
    })),
}
