import { foesBell } from "./foesBell"
import { inTurn } from "./inTurn"
import { mothShelf } from "./mothShelf"
import type { SecretName } from "./names"
import { pinwheels } from "./pinwheels"
import { politeKnight } from "./politeKnight"
import { roomBehind } from "./roomBehind"
import { sealedDoor } from "./sealedDoor"
import type { SecretKind } from "./secret"
import { shyShutters } from "./shyShutters"
import { sleepyDrum } from "./sleepyDrum"
import { strayKey } from "./strayKey"
import { tellingWindow } from "./tellingWindow"
import { thinWall } from "./thinWall"

/**
 * Every kind of secret. A new one is a file here, a line here, a name in `names.ts` and
 * a chapter of the story in `window.ts`. Its parts are furniture.
 */
export const secrets: Readonly<Record<SecretName, SecretKind>> = {
  thinWall,
  sealedDoor,
  roomBehind,
  inTurn,
  tellingWindow,
  strayKey,
  foesBell,
  shyShutters,
  sleepyDrum,
  pinwheels,
  politeKnight,
  mothShelf,
}
