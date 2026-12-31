import type { Knack } from "./knack"

export type BeekeeperKnack = { of: "beekeeper" }

export const beekeeper: Knack<BeekeeperKnack> = {
  create: () => ({ of: "beekeeper" }),
}
