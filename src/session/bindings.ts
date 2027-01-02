import type { Input } from "@/src/sim/input"
import type { SaveStorage } from "./save"

/*
 * Which key or button does what. Keys go by their place, as `code` in the browser,
 * and the buttons of a gamepad by their number in the standard one: "Pad0". Those of a
 * mouse count as keys: "Mouse0" is the left one, and "Mouse2" the right one.
 */

/** All that a key can be set for. */
export type Action =
  | keyof Input
  /** Down and attack at once. */
  | "plunge"
  /** The whole map, for as long as it is held. */
  | "map"
  | "pause"
  | "mute"
  | "louder"
  | "quieter"
/** What is held in the hands. */
export type Kind = "keys" | "pad"
type Slots = readonly string[]
type Bound = Readonly<Record<Kind, Slots>>

/** So many keys, and so many buttons, can do the same. */
export const SLOTS = 4

/** In the order in which they are shown. The first key is the one that is named. */
const FIRST: Readonly<Record<Action, Bound>> = {
  left: { keys: ["ArrowLeft", "KeyA"], pad: ["Pad14"] },
  right: { keys: ["ArrowRight", "KeyD"], pad: ["Pad15"] },
  up: { keys: ["ArrowUp", "KeyW", "KeyR"], pad: ["Pad12"] },
  down: { keys: ["ArrowDown", "KeyS"], pad: ["Pad13"] },
  jump: { keys: ["Space", "KeyZ", "KeyK"], pad: ["Pad0"] },
  attack: { keys: ["KeyX", "KeyJ", "Mouse0"], pad: ["Pad2"] },
  // Shift comes last: pressed five times, it brings up a question from Windows.
  plunge: { keys: ["Mouse1", "ShiftLeft"], pad: [] },
  dash: {
    keys: ["KeyC", "KeyL", "KeyE", "KeyQ"],
    pad: ["Pad1", "Pad5", "Pad7"],
  },
  spell: { keys: ["KeyV", "KeyI", "Mouse2"], pad: ["Pad3"] },
  conjure: { keys: ["KeyF", "KeyO"], pad: ["Pad4", "Pad6"] },
  map: { keys: ["Tab"], pad: ["Pad8"] },
  pause: { keys: ["KeyP"], pad: [] },
  mute: { keys: ["KeyM"], pad: [] },
  louder: { keys: ["Equal", "NumpadAdd"], pad: [] },
  quieter: { keys: ["Minus", "NumpadSubtract"], pad: [] },
}
/** What the right hand does while the left one is at W, A, S and D. */
export type RightHand = "mouse" | "letters"
/** What lies under the two hands then, the best of it first. */
const UNDER_HANDS: Readonly<Record<RightHand, Slots>> = {
  mouse: (
    "Mouse0 Mouse2 ShiftLeft Mouse1 Mouse3 Mouse4 " +
    "KeyW KeyA KeyS KeyD Space KeyE KeyQ KeyF KeyR"
  ).split(" "),
  letters:
    "KeyW KeyA KeyS KeyD Space KeyJ KeyL KeyI KeyO KeyK KeyE KeyQ KeyF".split(
      " ",
    ),
}
export const ACTIONS = Object.keys(FIRST) as readonly Action[]

/** The game can be played without these, or they have a key that is always theirs. */
const SPARE: readonly Action[] = [
  "plunge",
  "map",
  "pause",
  "mute",
  "louder",
  "quieter",
]

/**
 * These lead through the pages whatever is set, so nobody can lock themselves out,
 * or the browser and the computer have them for themselves.
 */
const RESERVED =
  /^(Escape|Enter|NumpadEnter|Pad9|Pad16|F\d+|(Meta|Control|Alt|OS).*|ContextMenu|CapsLock|NumLock|ScrollLock|PrintScreen|Pause|Unidentified|)$/

/** What became of a wish to set a key. */
type Outcome =
  | { type: "set" }
  /** The other action has got what was here before. */
  | { type: "swapped"; other: Action }
  /** The other action has lost it, and has more. */
  | { type: "taken"; other: Action }
  /** Nothing has changed, as this one would be left without any. */
  | { type: "last"; other: Action }
  /** Nothing has changed, as this one can't be set. */
  | { type: "reserved" }

export type Bindings = Readonly<{
  /** The keys or buttons for an action, the first of which is shown. */
  of: (action: Action, kind: Kind) => Slots
  /** The key for an action that is to be named to somebody who plays with these hands. */
  underHands: (action: Action, right: RightHand) => string | undefined
  actionOf: (code: string) => Action | undefined
  /** Whether all is as it was at the start. */
  readonly isFirst: boolean
  set: (action: Action, kind: Kind, slot: number, code: string) => Outcome
  clear: (action: Action, kind: Kind, slot: number) => Outcome
  reset: () => void
}>

const KEY = "bindings"
const kinds = ["keys", "pad"] as const

const isKindOf = (kind: Kind, code: unknown): code is string =>
  typeof code === "string" &&
  !RESERVED.test(code) &&
  /^Pad\d+$/.test(code) === (kind === "pad")

/** What was saved, unless it makes no sense or somebody would be left without. */
const load = (storage: SaveStorage): Record<Action, Bound> => {
  try {
    const saved = JSON.parse(storage.getItem(KEY) ?? "null")
    if (!saved) return { ...FIRST }
    const seen = new Set<string>()
    const loaded = { ...FIRST }
    for (const action of ACTIONS) {
      const bound: Bound = saved[action] ?? FIRST[action]
      for (const kind of kinds) {
        const slots = bound[kind]
        const isSound =
          slots.length <= SLOTS &&
          (slots.length > 0 || SPARE.includes(action)) &&
          slots.every((code) => isKindOf(kind, code) && !seen.has(code))
        if (!isSound) return { ...FIRST }
        for (const code of slots) seen.add(code)
      }
      loaded[action] = { keys: [...bound.keys], pad: [...bound.pad] }
    }
    return loaded
  } catch {
    return { ...FIRST }
  }
}

export const createBindings = (storage: SaveStorage): Bindings => {
  let all = load(storage)

  const change = (action: Action, kind: Kind, slots: Slots) => {
    all = { ...all, [action]: { ...all[action], [kind]: slots } }
  }
  const save = () => {
    try {
      storage.setItem(KEY, JSON.stringify(all))
    } catch {
      // It may be full or forbidden. The game goes on without it.
    }
  }
  const actionOf = (code: string) =>
    ACTIONS.find((action) =>
      kinds.some((kind) => all[action][kind].includes(code)),
    )
  const canLose = (action: Action, kind: Kind) =>
    all[action][kind].length > 1 || SPARE.includes(action)

  return {
    of: (action, kind) => all[action][kind],
    underHands(action, right) {
      const { keys } = all[action]
      return UNDER_HANDS[right].find((code) => keys.includes(code)) ?? keys[0]
    },
    actionOf,
    get isFirst() {
      return JSON.stringify(all) === JSON.stringify(FIRST)
    },
    set(action, kind, slot, code) {
      if (!isKindOf(kind, code)) return { type: "reserved" }
      const slots = [...all[action][kind]]
      const old: string | undefined = slots[slot]
      const other = actionOf(code)
      if (other === action) {
        // It has it already, elsewhere: the two change places.
        const from = slots.indexOf(code)
        if (old) slots[from] = old
        else slots.splice(from, 1)
      }
      if (old) slots[slot] = code
      else slots.push(code)
      if (!other || other === action) {
        change(action, kind, slots)
        save()
        return { type: "set" }
      }
      if (!old && !canLose(other, kind)) return { type: "last", other }
      const others = all[other][kind].flatMap((one) =>
        one !== code ? [one] : old ? [old] : [],
      )
      change(other, kind, others)
      change(action, kind, slots)
      save()
      return { type: old ? "swapped" : "taken", other }
    },
    clear(action, kind, slot) {
      const slots = all[action][kind]
      if (slot >= slots.length) return { type: "set" }
      if (!canLose(action, kind)) return { type: "last", other: action }
      change(
        action,
        kind,
        slots.filter((_, i) => i !== slot),
      )
      save()
      return { type: "set" }
    },
    reset() {
      all = { ...FIRST }
      save()
    },
  }
}
