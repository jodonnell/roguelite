import { ACTIONS, type Bindings } from "@/src/session/bindings"
import type { Menu } from "@/src/session/menu"
import type { Cue } from "./cues"

/** What the menu's notes say of a key that was pressed. */
const HEARD = {
  taken: "keyRefused",
  last: "keyRefused",
  reserved: "keyRefused",
  swapped: "keySet",
  runsSaved: "keySet",
  reset: "keysReset",
  screenRefused: "keyRefused",
} as const

/**
 * Finds out what is to be heard of the options, by looking at them after each step.
 * `hasTurned` tells it that the volume was changed just now.
 */
export const createMenuListener = (
  menu: Pick<Menu, "sinceChange" | "isListening" | "note">,
  bindings: Pick<Bindings, "of">,
) => {
  const boundNow = () =>
    JSON.stringify(
      ACTIONS.map((action) => [
        bindings.of(action, "keys"),
        bindings.of(action, "pad"),
      ]),
    )
  let bound = boundNow()
  let wasListening = false
  return (hasTurned: boolean): Cue | null => {
    if (!hasTurned && menu.sinceChange !== 0) return null
    const { isListening, note } = menu
    const now = boundNow()
    const hasSet = now !== bound
    const hasBegun = isListening && !wasListening
    bound = now
    wasListening = isListening
    const side = 0
    if (hasBegun) return { type: "waitsForKey", side }
    if (note) return { type: HEARD[note.type], side }
    if (hasSet) return { type: "keySet", side }
    return { type: "chose", side, ringer: null }
  }
}
