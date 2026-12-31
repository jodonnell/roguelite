import { layOne } from "./single"
import type { SecretKind } from "./secret"

export const shyShutters: SecretKind = {
  sign: "A small window that peeps out, and slams shut when it is looked at.",
  answer: "Turn your back to it and stand still, once the room is quiet.",
  lay: (site) => layOne(site, "shyShutters", { aside: 1, over: 5 }),
}
