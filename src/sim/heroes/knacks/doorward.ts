import type { Knack } from "./knack"

export type DoorwardKnack = { of: "doorward" }

export const doorward: Knack<DoorwardKnack> = {
  create: () => ({ of: "doorward" }),
}
