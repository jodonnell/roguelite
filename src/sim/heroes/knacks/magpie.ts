import type { Knack } from "./knack"

export type MagpieKnack = { of: "magpie" }

export const magpie: Knack<MagpieKnack> = {
  create: () => ({ of: "magpie" }),
}
