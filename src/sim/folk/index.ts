import { ajar } from "./ajar"
import { bristow } from "./bristow"
import { eft } from "./eft"
import type { Folk } from "./folk"
import { husband } from "./husband"
import { nearly } from "./nearly"
import { selvage } from "./selvage"

/** All who live in the castle and don't fight. */
export const folk = {
  bristow,
  eft,
  ajar,
  husband,
  selvage,
  nearly,
} satisfies Record<string, Folk>

export type FolkName = keyof typeof folk

export const folkOf = (name: FolkName): Folk => folk[name]
