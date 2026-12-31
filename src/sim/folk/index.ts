import { ajar } from "./ajar"
import { bristow } from "./bristow"
import { eft } from "./eft"
import type { Folk } from "./folk"

/** All who live in the castle and don't fight. */
export const folk = {
  bristow,
  eft,
  ajar,
} satisfies Record<string, Folk>

export type FolkName = keyof typeof folk

export const folkOf = (name: FolkName): Folk => folk[name]
