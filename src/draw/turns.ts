/*
 * One text at a time. Whoever has something to say in a run asks in every step in
 * which it would be read, and says it only as long as it has the turn. What matters
 * more takes the turn from what matters less.
 */

/** From what can't wait to what can. */
const ORDER = ["danger", "find", "hint", "place", "joke"] as const
export type Rank = (typeof ORDER)[number]

const STEPS_A_MINUTE = 60 * 60
/** What nobody needs to know waits until there were few words for a while. */
const WORDS_A_MINUTE = 20
/** So many are saved up at the most, and there are so many at first. */
const MOST_SAVED = 40
const SAVED_AT_FIRST = 14
/** However much was read, a joke comes again after some time. */
const MOST_OWED = 20
/** The last text has faded before the next comes, unless that is about danger. */
const GAP = 6
/** What can wait lets others go first, who may only have seen the hero come near. */
const POLITE = 24
/** On a slow computer there are a few steps between two frames, in which some ask. */
const LAPSES = 8
/** A word that a blow just called out says nothing new so soon. */
const RESTS_AFTER_SHOUT = STEPS_A_MINUTE
/** Whoever had the turn for less than this wasn't read. */
const UNREAD = 6

export const countWords = (text: string) =>
  text.split(/\s+/).filter((word) => /\p{L}/u.test(word)).length

export const createTurns = () => {
  let now: { who: string; rank: Rank; text: string; steps: number } | null =
    null
  let sinceAsked = 0
  let quiet = GAP
  let saved = SAVED_AT_FIRST
  let isPeace = true
  let steps = 0
  const shouted = new Map<string, number>()
  const waiting = new Map<string, { since: number; last: number }>()

  const canWait = (rank: Rank) => rank === "place" || rank === "joke"
  const hasWaited = (who: string) => {
    const known = waiting.get(who)
    const isStill = known && steps - known.last <= LAPSES
    const since = isStill ? known.since : steps
    waiting.set(who, { since, last: steps })
    return steps - since >= POLITE
  }
  const end = () => {
    if (now && now.steps < UNREAD) saved += countWords(now.text)
    now = null
  }

  return {
    /** For a new run. */
    begin() {
      now = null
      quiet = GAP
      saved = SAVED_AT_FIRST
      shouted.clear()
      waiting.clear()
    },
    /** Called before each step. In a fight there is only danger, and what to press. */
    step(isPeaceful: boolean) {
      isPeace = isPeaceful
      steps += 1
      sinceAsked += 1
      if (now && sinceAsked > LAPSES) {
        end()
        quiet = 0
      }
      quiet += 1
      if (now) now.steps += 1
      const more = WORDS_A_MINUTE / STEPS_A_MINUTE
      saved = Math.min(MOST_SAVED, Math.max(-MOST_OWED, saved) + more)
    },
    /** Whether it can say this now. It asks again for as long as it says it. */
    ask(who: string, rank: Rank, text: string): boolean {
      if (!isPeace && rank !== "danger" && rank !== "hint") return false
      const words = countWords(text)
      const isReady = !canWait(rank) || hasWaited(who)
      if (now?.who === who && now.rank === rank) {
        sinceAsked = 0
        if (now.text !== text) saved -= words
        now.text = text
        return true
      }
      if (now) {
        const isMore = ORDER.indexOf(rank) < ORDER.indexOf(now.rank)
        if (!isMore) return false
      } else if (quiet < GAP && rank !== "danger") return false
      if (!isReady) return false
      if (canWait(rank) && words > saved) return false
      end()
      saved -= words
      now = { who, rank, text, steps: 0 }
      sinceAsked = 0
      return true
    },
    /**
     * Whether a word may burst out of a blow. It waits for no turn, but isn't heard
     * again and again, and it counts as well.
     */
    shout(text: string): boolean {
      const before = shouted.get(text)
      if (before !== undefined && steps - before < RESTS_AFTER_SHOUT)
        return false
      shouted.set(text, steps)
      saved -= countWords(text)
      return true
    },
  }
}

/** Whoever only runs past something isn't told about it: one has to stay for so long. */
const LINGERS = 12
/** And for longer to be told the same once more. */
const LINGERS_AGAIN = 50

export const createLinger = () => {
  let what: unknown = null
  let since = 0
  const known = new WeakSet<object>()
  let lingers = LINGERS
  return (next: object | null | undefined, step: number): boolean => {
    if (next !== what || step < since) {
      since = step
      lingers = next && known.has(next) ? LINGERS_AGAIN : LINGERS
    }
    what = next
    if (!next || step - since < lingers) return false
    known.add(next)
    return true
  }
}

/** Everybody in a run asks here. */
export const turns = createTurns()
