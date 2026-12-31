import type { Knack } from "./knack"

export type BellguardKnack = { of: "bellguard" }

export const bellguard: Knack<BellguardKnack> = {
  create: () => ({ of: "bellguard" }),
}
