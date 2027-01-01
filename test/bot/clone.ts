type Copies = Map<object, unknown>

const isMany = (value: object): value is readonly unknown[] =>
  Array.isArray(value)

const copyAny = <T>(value: T, copies: Copies): T => {
  if (typeof value === "function") throw new Error("This isn't plain data")
  if (typeof value !== "object" || value === null) return value
  const known = copies.get(value)
  if (known) return known as T
  return copyObject(value, copies) as T
}

const copyObject = (value: object, copies: Copies): unknown => {
  if (isMany(value)) {
    const many = value.slice()
    copies.set(value, many)
    for (let i = 0; i < many.length; i += 1) many[i] = copyAny(many[i], copies)
    return many
  }
  if (value instanceof Map) {
    const map = new Map<unknown, unknown>()
    copies.set(value, map)
    for (const [key, one] of value) {
      map.set(copyAny(key, copies), copyAny(one, copies))
    }
    return map
  }
  if (value instanceof Set) {
    const set = new Set<unknown>()
    copies.set(value, set)
    for (const one of value) set.add(copyAny(one, copies))
    return set
  }
  if (Object.getPrototypeOf(value) !== Object.prototype) {
    throw new Error("This isn't plain data")
  }
  const one: Record<string, unknown> = { ...value }
  copies.set(value, one)
  for (const key in one) {
    const part = one[key]
    if (typeof part === "object" || typeof part === "function") {
      one[key] = copyAny(part, copies)
    }
  }
  return one
}

/**
 * Does what `structuredClone` does, for the plain data of a run, and takes a fraction of
 * the time: bots copy a run for each thing that they think of doing. What is in there
 * twice is the same one in the copy too.
 */
export const clone = <T>(value: T): T => copyAny(value, new Map())
