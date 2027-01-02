/**
 * Something that takes long, worked out only once for each of these. So each test of a file
 * can work out its own share of it, and the last one judges them all, also if it is run alone.
 */
export const once = <Of extends readonly (string | number)[], What>(
  workOut: (...of: Of) => What,
) => {
  const known = new Map<string, { what: What }>()
  return (...of: Of): What => {
    const key = of.join()
    const one = known.get(key) ?? { what: workOut(...of) }
    known.set(key, one)
    return one.what
  }
}
