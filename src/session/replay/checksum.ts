import type { Run } from "@/src/sim/state"

/*
 * A short number for the state of a run. Two that went the same way have the same one,
 * so it tells where a replay goes astray.
 */

const bits = new DataView(new ArrayBuffer(8))
/** Nothing in a run goes as deep as this, unless it goes round in a circle. */
const DEEPEST = 12

const mix = (sum: number, value: number) => {
  const mixed = Math.imul(sum ^ value, 0x01000193)
  return mixed ^ (mixed >>> 15)
}

const add = (sum: number, value: unknown, depth: number): number => {
  switch (typeof value) {
    case "number":
      bits.setFloat64(0, value)
      return mix(mix(sum, bits.getInt32(0)), bits.getInt32(4))
    case "string": {
      let next = mix(sum, value.length)
      for (let i = 0; i < value.length; i += 1) {
        next = mix(next, value.charCodeAt(i))
      }
      return next
    }
    case "boolean":
      return mix(sum, value ? 7 : 11)
    case "object": {
      if (value === null || depth > DEEPEST) return mix(sum, 13)
      let next = mix(sum, 17)
      if (Array.isArray(value)) {
        for (const one of value) next = add(next, one, depth + 1)
        return mix(next, value.length)
      }
      // Buttons come in another order from a tape than from the keys.
      const keys = Object.keys(value).toSorted()
      for (const key of keys) {
        const one = (value as Record<string, unknown>)[key]
        // JSON leaves these out, so they may be there or not.
        if (one === undefined) continue
        next = add(add(next, key, depth), one, depth + 1)
      }
      return next
    }
    default:
      return sum
  }
}

/** Of the rooms, only the one that the hero is in: no other changes meanwhile. */
export const checksumOf = (run: Run): string => {
  const { rooms, castle: _, past: __, left: ___, ...rest } = run
  const {
    grid: _a,
    painted: _b,
    screens: _c,
    doors: _d,
    ...here
  } = rooms[run.at]
  const sum = add(add(0x811c9dc5, rest, 0), here, 0)
  return (sum >>> 0).toString(36)
}
