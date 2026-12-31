import type { SaveStorage } from "./save"

/**
 * The browser's storage. Where that is forbidden, even asking for it fails: then
 * things are kept for as long as the page is open.
 */
export const openStorage = (
  open: () => SaveStorage = () => localStorage,
): SaveStorage => {
  try {
    return open()
  } catch {
    const texts = new Map<string, string>()
    return {
      getItem: (key) => texts.get(key) ?? null,
      setItem: (key, text) => void texts.set(key, text),
    }
  }
}
