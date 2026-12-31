import type { SaveStorage } from "@/src/session/save"

/** A storage of its own for a test, that can begin with something in it. */
export const fakeStorage = (
  texts: Record<string, string> = {},
): SaveStorage => {
  const kept = new Map(Object.entries(texts))
  return {
    getItem: (key) => kept.get(key) ?? null,
    setItem: (key, text) => void kept.set(key, text),
  }
}
