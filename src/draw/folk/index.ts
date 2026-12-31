import type { FolkName } from "@/src/sim/folk"
import { ajar } from "./ajar"
import { bristow } from "./bristow"
import { eft } from "./eft"
import type { FolkLook } from "./figure"
import { husband } from "./husband"
import { nearly } from "./nearly"
import { selvage } from "./selvage"

/** What all who live in the castle look like. */
export const folkLooks: Readonly<Record<FolkName, FolkLook>> = {
  bristow,
  eft,
  ajar,
  husband,
  selvage,
  nearly,
}
