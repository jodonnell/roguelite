import type { Knack } from "./knack"

export type FoxgloveKnack = { of: "foxglove" }

export const foxglove: Knack<FoxgloveKnack> = {
  create: () => ({ of: "foxglove" }),
}
