/*
 * The buttons of each step as one number, and the numbers of all steps as a text. Keys
 * seldom change, so it only says how often the same number comes in a row.
 */

const BASE = 36

/** What is held in a step: a bit for each key, and the side that a mouse aims to. */
export const packStep = (
  keys: readonly string[],
  held: Readonly<Record<string, boolean>>,
  aim: number,
): number =>
  keys.reduce((bits, key, i) => bits + (held[key] ? 2 ** i : 0), 0) * 3 +
  aim +
  1

export const unpackStep = (keys: readonly string[], packed: number) => {
  const bits = Math.floor(packed / 3)
  const held = Object.fromEntries(
    keys.map((key, i) => [key, Math.floor(bits / 2 ** i) % 2 === 1]),
  )
  return { held, aim: ((packed % 3) - 1) as -1 | 0 | 1 }
}

/** One number after the other, as a text that grows by a few letters for each change. */
export const createTape = () => {
  const done: string[] = []
  let now: number | null = null
  let count = 0
  const textOf = () =>
    now === null
      ? []
      : [now.toString(BASE) + (count > 1 ? `:${count.toString(BASE)}` : "")]
  return {
    add(packed: number) {
      if (packed !== now) {
        done.push(...textOf())
        now = packed
        count = 0
      }
      count += 1
    },
    text: () => [...done, ...textOf()].join(" "),
  }
}

/** The numbers of a tape again, each with how often it comes. */
export const readTape = (
  text: string,
): (readonly [packed: number, count: number])[] =>
  text
    .split(" ")
    .filter(Boolean)
    .map((part) => {
      const [packed, count = "1"] = part.split(":")
      return [parseInt(packed, BASE), parseInt(count, BASE)]
    })
