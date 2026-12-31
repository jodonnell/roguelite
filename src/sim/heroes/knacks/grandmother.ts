import type { Knack } from "./knack"

export type GrandmotherKnack = { of: "grandmother" }

export const grandmother: Knack<GrandmotherKnack> = {
  create: () => ({ of: "grandmother" }),
}
