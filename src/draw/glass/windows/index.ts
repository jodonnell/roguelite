import { bellTree } from "./bellTree"
import { crackedBell } from "./crackedBell"
import { familyTree } from "./familyTree"
import { gooseFields } from "./gooseFields"
import { kettleRiver } from "./kettleRiver"
import { keyHeron } from "./keyHeron"
import { knittedSun } from "./knittedSun"
import { moonBarrow } from "./moonBarrow"
import { moonLine } from "./moonLine"
import { openRecord } from "./openRecord"
import type { Picture } from "./picture"
import { stairSnail } from "./stairSnail"
import { windOrgan } from "./windOrgan"

/** Every picture that a great window can have. */
export const windows = {
  bellTree,
  crackedBell,
  familyTree,
  gooseFields,
  kettleRiver,
  keyHeron,
  knittedSun,
  moonBarrow,
  moonLine,
  openRecord,
  stairSnail,
  windOrgan,
} satisfies Record<string, Picture>

export type WindowName = keyof typeof windows
