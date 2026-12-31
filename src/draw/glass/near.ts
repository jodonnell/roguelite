/** A picture that is painted. */
type Painted = Readonly<{
  bytes: number
  /** Sends it to the graphics card, if it isn't there. */
  send: () => void
  /** Whether the graphics card keeps it, also while it isn't seen. */
  keep: (isKept: boolean) => void
}>

type Near<Key> = Readonly<{
  /** It may be seen next. */
  want: (key: Key) => void
  /** Sends what is painted of it, and stops once so many bytes were sent. */
  send: (mostSent: number) => void
}>

/**
 * Keeps on the graphics card what may be seen next, or has just been. Of that it
 * holds so many bytes: what was wanted longest ago has to go first.
 */
export const createNear = <Key>(
  find: (key: Key) => Painted | undefined,
  mostBytes: number,
): Near<Key> => {
  const unsent = new Set<Key>()
  /** What was wanted last comes last. */
  const kept = new Map<Key, Painted>()
  let bytes = 0

  const letGo = (key: Key) => {
    const known = kept.get(key)
    if (!known) return
    kept.delete(key)
    bytes -= known.bytes
    known.keep(false)
  }

  return {
    want(key) {
      unsent.add(key)
    },
    send(mostSent) {
      let sent = 0
      for (const key of unsent) {
        if (sent >= mostSent) break
        const picture = find(key)
        if (!picture) continue
        unsent.delete(key)
        letGo(key)
        kept.set(key, picture)
        picture.keep(true)
        picture.send()
        bytes += picture.bytes
        sent += picture.bytes
      }
      for (const key of kept.keys()) {
        if (bytes <= mostBytes) break
        letGo(key)
      }
    },
  }
}
