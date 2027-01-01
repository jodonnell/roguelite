/*
 * What a run begins with, as JSON and back. JSON has no word for numbers without an end
 * or for a zero below zero, and the rules would go another way without them.
 */

const MARK = "~"
const ODD: Readonly<Record<string, number>> = {
  "~Infinity": Infinity,
  "~-Infinity": -Infinity,
  "~NaN": NaN,
  "~-0": -0,
}

const write = (_: string, value: unknown) => {
  if (typeof value === "string") {
    return value.startsWith(MARK) ? MARK + value : value
  }
  if (typeof value !== "number") return value
  if (Object.is(value, -0)) return "~-0"
  return Number.isFinite(value) ? value : MARK + value
}
const read = (_: string, value: unknown) => {
  if (typeof value !== "string" || !value.startsWith(MARK)) return value
  return ODD[value] ?? value.slice(MARK.length)
}

/** A copy that JSON can hold, and that nothing changes any more. */
export const toPlain = (value: unknown): unknown =>
  JSON.parse(JSON.stringify(value, write))

/** What `toPlain` was given: a new copy of it each time. */
export const fromPlain = <Value>(plain: unknown): Value =>
  JSON.parse(JSON.stringify(plain), read) as Value
