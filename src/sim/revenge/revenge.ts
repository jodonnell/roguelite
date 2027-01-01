import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { isLord } from "@/src/sim/lords"
import { knownAs, openingFor } from "./attacks"
import { seatOf, type Victim } from "./memory"

/*
 * A lord that remembers somebody of the family opens with the very attack that did it.
 * Whoever knows that gets out of its way, or strikes, and has had revenge. Nothing but
 * which attack comes first is any different.
 */

/** It is never changed in place. */
export type Revenge = Readonly<{
  victim: Victim
  /** The number of the one that did it, and what it opens with. */
  foe: number
  opening: string
  /**
   * It hasn't begun yet, or it comes now. Then the hero has got out of its way or has
   * answered it, or was hit as well.
   */
  state: "waits" | "comes" | "avenged" | "pleased"
  /** It has struck, and for so many steps that has been over. */
  hasStruck: boolean
  over: number
}>

/** What it has thrown, or shaken loose, may set out only a little after the strike. */
const SHORTEST = 14
/** What is still in the air is waited for, but no longer than this. */
const LONGEST = 130

const isOneOf = (foe: Foe, { by }: Victim) =>
  isLord(foe.kind) && seatOf(foe.kind) === seatOf(by)

/** It sees another of them come in. A castle may have more than one lord. */
const recall = (run: Run) => {
  const { rooms, at, remembered, idea, revenge } = run
  for (const { kind, id, cracks } of rooms[at].foes) {
    const victim = isLord(kind) && remembered[seatOf(kind)]
    if (!victim || victim.by !== kind || cracks > 0) continue
    if (revenge && seatOf(revenge.victim.by) === seatOf(kind)) continue
    run.revenge = {
      victim,
      foe: id,
      opening: openingFor(victim, idea),
      state: "waits",
      hasStruck: false,
      over: 0,
    }
  }
}

/** Whether it is about this foe. Another lord may have the same number in its own hall. */
const isAbout = (foe: Foe, { foe: id, victim }: Revenge) =>
  foe.id === id && isOneOf(foe, victim)

/** What this foe has to begin with now, if it remembers anybody. */
export const openingOf = (foe: Foe, { revenge }: Run): string | null =>
  revenge?.state === "waits" && isAbout(foe, revenge) ? revenge.opening : null

/** What comes first, one after the other: what it remembers before all else. */
export const opened = (
  foe: Foe,
  { revenge }: Run,
  fresh: readonly string[],
): readonly string[] => {
  if (!revenge || !isAbout(foe, revenge) || foe.cracks > 0) return fresh
  const { opening } = revenge
  const own = fresh.indexOf(opening)
  return [opening, ...fresh.filter((_, i) => i !== own)]
}

/** Whether something that it threw in this still comes at the hero, or falls on it. */
const isInAir = ({ shots, hero }: Run, { victim, opening }: Revenge) =>
  shots.some(({ thrower, isFriendly, isDown, x, y, vx, vy }) => {
    if (isFriendly || isDown || thrower?.type !== "foe") return false
    const { kind, attack } = thrower
    if (!isLord(kind) || seatOf(kind) !== seatOf(victim.by)) return false
    if (attack !== knownAs(kind, opening)) return false
    // A wave swells where it is before it runs, and what stands over the hero falls.
    const isLeaving = (hero.x - x) * vx < 0
    const isPast = vx === 0 && vy > 0 && y > hero.y
    return !isLeaving && !isPast
  })

const settle = (run: Run, now: Revenge, state: "avenged" | "pleased") => {
  run.revenge = { ...now, state }
  const { foes } = run.rooms[run.at]
  const foe = foes.find(({ id }) => id === now.foe)
  const { x, y, height } = (state === "pleased" && foe) || run.hero
  run.events.push({ type: "revenge", what: state, x, y: y - height })
}

export const stepRevenge = (run: Run) => {
  const { revenge: last, events } = run
  recall(run)
  const { revenge } = run
  // It has only just seen who it is.
  if (!revenge || revenge !== last) return
  const { victim, opening, state } = revenge
  if (state === "avenged" || state === "pleased") return
  const { foes } = run.rooms[run.at]
  const foe = foes.find(({ id }) => id === revenge.foe)
  const isAtIt =
    !!foe &&
    (foe.mood === "windup" || foe.mood === "strike") &&
    knownAs(foe.kind, foe.attack) === knownAs(foe.kind, opening)
  if (state === "waits") {
    if (!isAtIt) return
    run.revenge = { ...revenge, state: "comes" }
    const { x, y, height } = foe
    events.push({ type: "revenge", what: "comes", x, y: y - height })
    return
  }
  const theirs = foes.filter((one) => isOneOf(one, victim)).map(({ id }) => id)
  const isHit = events.some(
    (event) =>
      event.type === "heroHurt" &&
      event.foe !== undefined &&
      theirs.includes(event.foe),
  )
  if (isHit) {
    settle(run, revenge, "pleased")
    return
  }
  const hasStruck = revenge.hasStruck || foe?.mood === "strike"
  const isAnswered =
    hasStruck &&
    events.some(
      (event) =>
        event.type === "foeHit" &&
        event.foe === revenge.foe &&
        !event.isMuffled &&
        !event.isLight,
    )
  const over = isAtIt ? 0 : revenge.over + 1
  const isOver = over > SHORTEST && (over > LONGEST || !isInAir(run, revenge))
  if (isAnswered || isOver) settle(run, revenge, "avenged")
  else run.revenge = { ...revenge, hasStruck, over }
}
