import { bellTree } from "./bellTree"
import { crackedBell } from "./crackedBell"
import { kettleRiver } from "./kettleRiver"
import { keyHeron } from "./keyHeron"
import { knittedSun } from "./knittedSun"
import { moonBarrow } from "./moonBarrow"
import type { Picture } from "./picture"
import { stairSnail } from "./stairSnail"
import { windOrgan } from "./windOrgan"

/** Every picture that a great window can have. */
export const windows = {
  bellTree,
  crackedBell,
  kettleRiver,
  keyHeron,
  knittedSun,
  moonBarrow,
  stairSnail,
  windOrgan,
} satisfies Record<string, Picture>

export type WindowName = keyof typeof windows
