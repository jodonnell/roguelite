/**
 * Who paints what won't be seen for a while. The first of them goes first: a page may be
 * turned to at any moment, and the room behind a door is some steps away.
 */
const WHO = ["page", "room", "picture"] as const
type Who = (typeof WHO)[number]

export type Ahead = Readonly<{
  /** Called as anything is begun on another thread, and what it gives once that is done. */
  begin: () => () => void
  /** Says whether there is something that this one would paint ahead. */
  wait: (who: Who, isWaiting: boolean) => void
  /** Whether this one may begin something that isn't needed yet. */
  mayBegin: (who: Who) => boolean
}>

/**
 * Has what isn't needed yet painted one thing at a time, over all threads, and only while
 * nothing is painted that is: whoever looks at the title needs the computer for that.
 */
export const createAhead = (): Ahead => {
  let busy = 0
  const waiting = new Set<Who>()
  return {
    begin() {
      busy += 1
      let isDone = false
      return () => {
        if (!isDone) busy -= 1
        isDone = true
      }
    },
    wait(who, isWaiting) {
      if (isWaiting) waiting.add(who)
      else waiting.delete(who)
    },
    mayBegin: (who) =>
      busy === 0 &&
      !WHO.slice(0, WHO.indexOf(who)).some((other) => waiting.has(other)),
  }
}

/** The one for all threads. */
export const ahead = createAhead()
