/** A picture that is painted. */
type Painted = Readonly<{
  bytes: number
  /** Sends it to the graphics card, if it isn't there. */
  send: () => void
  /** Whether the graphics card keeps it, also while it isn't seen. */
  keep: (isKept: boolean) => void
  /** Lets go of its pixels too. They have to be found anew if it is wanted again. */
  forget: () => void
}>

type Near<Key> = Readonly<{
  /** It may be seen next. */
  want: (key: Key) => void
  /** Sends what is painted of it, and stops once so many bytes were sent. */
  send: (mostSent: number) => void
}>

type Most = Readonly<{
  /** So many bytes stay on the graphics card. */
  card: number
  /** And so many in the memory. */
  memory: number
}>

/**
 * Keeps what may be seen next, or has just been. There is room for so much: what
 * was wanted longest ago has to go first.
 */
export const createNear = <Key>(
  find: (key: Key) => Painted | undefined,
  most: Most,
): Near<Key> => {
  const unsent = new Set<Key>()
  /** What was wanted last comes last. */
  const kept = new Map<Key, Painted>()

  let isFull = false

  /** Only one is forgotten in a frame, as that takes a moment. */
  const makeRoom = () => {
    let bytes = 0
    isFull = false
    for (const [key, picture] of [...kept].toReversed()) {
      bytes += picture.bytes
      picture.keep(bytes <= most.card)
      if (bytes <= most.memory || isFull) continue
      isFull = true
      kept.delete(key)
      picture.forget()
    }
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
        kept.delete(key)
        kept.set(key, picture)
        picture.send()
        sent += picture.bytes
      }
      if (sent > 0 || isFull) makeRoom()
    },
  }
}
