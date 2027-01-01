/*
 * Writes the state of a run down as text, and reads it back. It knows nothing of what is
 * in there, so that nothing new can be missed. It is JSON, but for what JSON would lose:
 * `undefined`, numbers such as `Infinity`, and that one thing may be in several places.
 */

/** Stands for what JSON has no word for, or for the thing with this number. */
type Sign = Readonly<{ $: number | string }>

const NUMBERS: Readonly<Record<string, number | undefined>> = {
  undefined,
  Infinity: Infinity,
  "-Infinity": -Infinity,
  NaN: NaN,
  "-0": -0,
}

const signOf = (value: number | undefined): Sign => ({
  $: Object.is(value, -0) ? "-0" : String(value),
})

const isPlain = (value: object) => {
  const kind: unknown = Object.getPrototypeOf(value)
  return kind === Object.prototype || kind === Array.prototype
}

/** Fails if there is anything in it that isn't plain data. */
export const writeDown = (value: unknown): string => {
  /** All things by their numbers, in the order in which they are come upon. */
  const numbers = new Map<object, number>()
  // A Date would have made itself a text before it is asked about, if not for `this`.
  function write(this: Record<string, unknown>, key: string): unknown {
    const one = this[key]
    switch (typeof one) {
      case "string":
      case "boolean":
        return one
      case "number":
        return Number.isFinite(one) && !Object.is(one, -0) ? one : signOf(one)
      case "undefined":
        return signOf(one)
      case "object": {
        if (one === null) return one
        const number = numbers.get(one)
        if (number !== undefined) return { $: number }
        if (!isPlain(one)) break
        numbers.set(one, numbers.size)
        return one
      }
    }
    throw new Error(`What is in "${key}" can't be written down`)
  }
  return JSON.stringify(value, write)
}

const isThing = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null

export const readBack = (text: string): unknown => {
  /** It comes upon all things in the same order, so they have the same numbers. */
  const things: unknown[] = []
  const read = (value: unknown): unknown => {
    if (!isThing(value)) return value
    if ("$" in value) {
      const { $: sign } = value
      return typeof sign === "number" ? things[sign] : NUMBERS[String(sign)]
    }
    things.push(value)
    for (const key of Object.keys(value)) {
      const one = value[key]
      if (isThing(one)) value[key] = read(one)
    }
    return value
  }
  return read(JSON.parse(text))
}
