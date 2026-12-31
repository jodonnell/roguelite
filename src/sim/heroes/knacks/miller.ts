import type { Knack } from "./knack"

export type MillerKnack = { of: "miller" }

export const miller: Knack<MillerKnack> = {
  create: () => ({ of: "miller" }),
}
