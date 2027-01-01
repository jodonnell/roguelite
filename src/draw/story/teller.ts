import { type FoeName, foes } from "@/src/sim/foes"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { createBag } from "../bag"
import { FOE_LINES } from "./foes"
import { LINES, type Topic } from "./lines"
import { ODD_LINES } from "./oddities"

/*
 * Finds something to say about what has happened. No line comes again before most
 * others on the same thing were told, also not in the next run.
 */

export type Told = Readonly<{
  text: string
  /** How good a story it makes. */
  worth: number
}>

/** What is rare, or went badly, makes a better story than what happens all the time. */
const WORTH: Partial<Record<Topic, number>> = {
  weak: 6,
  chest: 4,
  tear: 4,
  cake: 3,
  bounce: 3,
  slam: 3,
  heroHurt: 2,
  fortune: 2,
  jar: 2,
}
const WORTH_OF_FOE = 3
const WORTH_OF_ODD = 5
const WORTH_OF_HUNTER = 20

/** Every so many foes of a kind it says what is only true of that one. */
const OWN_LINE_EVERY = 3
/** A few things happen so often that it speaks of one in this many. */
const RARELY = { bounce: 3, jar: 3, slam: 3, clang: 2, odd: 3 } as const
/** At this part of its health it becomes a short story. */
const WEAK = 0.3
/** The purse is spoken of each time it has so much more in it. */
const FORTUNE = 100
const IDLE_AFTER = 420
const IDLE_EVERY = 900

export const createTeller = (random: () => number = Math.random) => {
  const bags = new Map<readonly string[], () => string>()
  const from = (lines: readonly string[]) => {
    const next = bags.get(lines) ?? createBag(lines, random)
    bags.set(lines, next)
    return next()
  }
  const counts: Record<string, number> = {}
  /** Whether it is time again for what is told only now and then. */
  const isTime = (what: keyof typeof RARELY) => {
    const passed = counts[what] ?? 0
    counts[what] = passed + 1
    return passed % RARELY[what] === 0
  }
  let shown: Run | null = null
  let seen = new Set<number>()
  let fortune = FORTUNE
  let still = 0

  const about = (topic: Topic): Told => ({
    text: from(LINES[topic]),
    worth: WORTH[topic] ?? 1,
  })

  const tell = (run: Run): Told | null => {
    const { events, hero, stats, ending, endingSteps, at, rooms } = run
    if (shown !== run) {
      shown = run
      seen = new Set([at])
      fortune = FORTUNE
      still = 0
      return about(run.past ? "deeper" : "start")
    }
    if (ending) return endingSteps === 1 ? about(ending) : null

    const isStill = hero.isGrounded && hero.move === "free" && hero.vx === 0
    still = isStill ? still + 1 : 0
    const types = new Set(events.map(({ type }) => type))
    if (types.has("room")) {
      const isNew = !seen.has(at)
      seen.add(at)
      return about(isNew ? "room" : "back")
    }
    const fell = events.find((event) => event.type === "foeFell")
    if (fell) {
      if (isWon(rooms[at])) return about("roomWon")
      return { text: ofFoe(fell.kind), worth: WORTH_OF_FOE }
    }
    const isCashedIn = events.some(
      (event) => event.type === "hunter" && event.what === "beaten",
    )
    if (isCashedIn) return { text: ofFoe("vespergilt"), worth: WORTH_OF_HUNTER }
    if (types.has("heroHurt")) {
      const isWeak = hero.health <= stats.health * WEAK
      return about(isWeak ? "weak" : "heroHurt")
    }
    if (types.has("cake")) return about("cake")
    if (types.has("tear")) return about("tear")
    for (const { type } of events) {
      const lines = (ODD_LINES as Partial<Record<string, readonly string[]>>)[
        type
      ]
      if (lines && isTime("odd"))
        return { text: from(lines), worth: WORTH_OF_ODD }
    }
    for (const topic of ["slam", "bounce", "clang"] as const) {
      if (types.has(topic) && isTime(topic)) return about(topic)
    }
    for (const event of events) {
      if (event.type !== "propHit" || !event.isBroken) continue
      if (event.prop === "chest") return about("chest")
      if (isTime("jar")) return about("jar")
    }
    if (run.gold >= fortune) {
      fortune = run.gold + FORTUNE
      return about("fortune")
    }
    const isIdle =
      still >= IDLE_AFTER && (still - IDLE_AFTER) % IDLE_EVERY === 0
    return isIdle ? about("idle") : null
  }

  const ofFoe = (kind: FoeName): string => {
    const passed = counts[kind] ?? 0
    counts[kind] = passed + 1
    const isOwn = passed % OWN_LINE_EVERY === 0
    const line = from(isOwn ? FOE_LINES[kind] : LINES.foeFell)
    return line.replaceAll("#", foes[kind].name)
  }

  return (run: Run): Told | null => {
    const told = tell(run)
    if (!told) return null
    const [first] = run.ringer.name.split(" ")
    return { ...told, text: told.text.replaceAll("%", first) }
  }
}
