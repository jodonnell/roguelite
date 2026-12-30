import { featherlight } from "./featherlight"
import { hiccups } from "./hiccups"
import { holeInPocket } from "./holeInPocket"
import { mothFriend } from "./mothFriend"
import type { Quirk } from "./quirk"
import { springHeels } from "./springHeels"
import { storyteller } from "./storyteller"

/** Every quirk that an heir can have. */
export const quirks = {
  featherlight,
  hiccups,
  holeInPocket,
  mothFriend,
  springHeels,
  storyteller,
} satisfies Record<string, Quirk>

export type QuirkName = keyof typeof quirks
