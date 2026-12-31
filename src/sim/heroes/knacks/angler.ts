import type { Knack } from "./knack"

export type AnglerKnack = { of: "angler" }

export const angler: Knack<AnglerKnack> = {
  create: () => ({ of: "angler" }),
}
