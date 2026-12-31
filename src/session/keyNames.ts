import type { SaveStorage } from "./save"

/*
 * What is written on the player's own keys. The game knows keys by their place, and
 * what is on them differs: where some have Z, others have Y or W.
 */

const NAMES: Readonly<Record<string, string>> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  Escape: "Esc",
  ShiftLeft: "Left Shift",
  ShiftRight: "Right Shift",
  Backspace: "Backspace",
  Delete: "Del",
  Insert: "Ins",
  PageUp: "Page Up",
  PageDown: "Page Down",
  NumpadAdd: "Num +",
  NumpadSubtract: "Num -",
  NumpadMultiply: "Num *",
  NumpadDivide: "Num /",
  NumpadDecimal: "Num .",
  Mouse0: "Left click",
  Mouse1: "Middle click",
  Mouse2: "Right click",
  Mouse3: "Mouse 4",
  Mouse4: "Mouse 5",
  // As on an American keyboard, until it is known better.
  Minus: "-",
  Equal: "=",
  BracketLeft: "[",
  BracketRight: "]",
  Semicolon: ";",
  Quote: "'",
  Backquote: "`",
  Backslash: "\\",
  Comma: ",",
  Period: ".",
  Slash: "/",
  IntlBackslash: "<",
}
/** Only the names of these keys depend on the keyboard's language. */
const DIFFERS =
  /^(Key[A-Z]|Minus|Equal|Bracket.+|Semicolon|Quote|Backquote|Backslash|Comma|Period|Slash|Intl.+)$/

const STORED = "keyNames"

const load = (storage: SaveStorage): Map<string, string> => {
  try {
    const saved: unknown = JSON.parse(storage.getItem(STORED) ?? "{}")
    const names = Object.entries(saved ?? {}).filter(
      ([code, name]) =>
        DIFFERS.test(code) &&
        typeof name === "string" &&
        [...name].length === 1,
    )
    return new Map(names)
  } catch {
    return new Map()
  }
}

/** As it is written on a key. The ß has no large one that is as long. */
const large = (letter: string) => {
  const upper = letter.toUpperCase()
  return upper.length === letter.length ? upper : letter
}

type KeyNames = Readonly<{
  /** Its name, or which way it points: "left", "right", "up" or "down". */
  nameOf: (code: string) => string
  /** Tells whether a key that is pressed has given away what is written on it. */
  learn: (
    event: Readonly<{
      code: string
      key: string
      shiftKey?: boolean
      altKey?: boolean
    }>,
  ) => boolean
  /** All the names that a browser knows. Tells whether one of them is new. */
  learnAll: (names: Iterable<readonly [string, string]>) => boolean
}>

export const createKeyNames = (storage: SaveStorage): KeyNames => {
  const learned = load(storage)
  const learnAll: KeyNames["learnAll"] = (names) => {
    let isNew = false
    for (const [code, letter] of names) {
      const isLetter = [...letter].length === 1 && letter.trim() !== ""
      if (!isLetter || !DIFFERS.test(code)) continue
      const name = large(letter)
      if (learned.get(code) === name) continue
      learned.set(code, name)
      isNew = true
    }
    if (!isNew) return false
    try {
      storage.setItem(STORED, JSON.stringify(Object.fromEntries(learned)))
    } catch {
      // It may be full or forbidden. The names are learned again next time.
    }
    return true
  }
  return {
    nameOf: (code) =>
      learned.get(code) ??
      NAMES[code] ??
      code.replace(/^(Key|Digit)/, "").replace(/^Numpad/, "Num "),
    // With Shift or Alt it says something else than what a key is called.
    learn: ({ code, key, shiftKey, altKey }) =>
      !shiftKey && !altKey && learnAll([[code, key]]),
    learnAll,
  }
}

type Layout = Readonly<{ getLayoutMap: () => Promise<Map<string, string>> }>

/** Some browsers can tell at once what is written on all the keys. */
export const askForNames = async (
  onNames: (names: Iterable<readonly [string, string]>) => void,
) => {
  const { keyboard } = navigator as { keyboard?: Partial<Layout> }
  try {
    const names = await keyboard?.getLayoutMap?.()
    if (names) onNames(names)
  } catch {
    // It is forbidden here. They are learned as they are pressed.
  }
}
