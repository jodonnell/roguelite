import type { Knack } from "./knack"

export type WarhorseKnack = { of: "warhorse" }

export const warhorse: Knack<WarhorseKnack> = {
  create: () => ({ of: "warhorse" }),
}
