import type { Foe } from "@/src/sim/foes/foe"
import { isOpen } from "@/src/sim/foes/opening"
import { blowStats } from "@/src/sim/hero"
import type { BlowKind } from "@/src/sim/heroes/knacks/knack"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import type { SaveStorage } from "./save"
import { wildStorage } from "./wild"

/*
 * More weight in blows, for the eye and the ear alone, on trial: `/?debug&oomph=2`. 1 is a
 * little of it, 2 is as it is meant, and 3 is too much. Without it there is none at all.
 */

const LEVELS = [0, 1, 2, 3] as const
export type OomphLevel = (typeof LEVELS)[number]

let level: OomphLevel = 0
/** How much of it there is now. */
export const oomph = () => level
export const chooseOomph = (to: OomphLevel) => {
  level = to
}
/** How much of it the address asks for. */
export const oomphIn = (query: URLSearchParams): OomphLevel =>
  (query.has("debug") &&
    LEVELS.find((one) => String(one) === query.get("oomph"))) ||
  0

/** It is tried out with a family of its own, so that the real save is left alone. */
export const oomphStorage = (storage: SaveStorage, seed: number) =>
  wildStorage(storage, "oomph", seed)

/** A blow that follows another within so many steps is in a row with it. */
const ROW_STEPS = 50
/** The blow of a row that is a large one. */
const LARGE_IN_ROW = 3
/** So much stronger than a plain swing is a large blow, wherever it is in a row. */
const LARGE_FROM = 1.6
/** How heavy the blows of a row are, from 0 to 1, and one of many small ones. */
const IN_ROW = [0.4, 0.62, 1]
const PECK = 0.25
/** A blow that stops the game for less than this is such a small one. */
const PECK_FREEZE = 4
/** A blow that fells is never lighter than this, and nor is one from above. */
const FELLS = 0.7

export type Blow = Readonly<{
  /** Where it has landed, or the middle of where it did, if it has hit several. */
  x: number
  y: number
  direction: number
  /** It came from above. */
  isDown: boolean
  /** From 0 to 1. */
  weight: number
  /** The third of a row, or one that is as strong. */
  isLarge: boolean
  /** With it the room is won. */
  isLast: boolean
  /** It has hit a lord that lies open. */
  isGong: boolean
  /** The numbers of all that it has hit. */
  foes: readonly number[]
}>

/** The bellguard counts his swings himself, and the third is another one than the rest. */
const ownRow = ({ heir, weapon, hero }: Run, by?: BlowKind) =>
  heir.hero === "bellguard" && !weapon && by === "swing" && hero.chain > 0
    ? hero.chain
    : null

/** Tells of the blow in each step, if the hero has landed one that does something. */
export const createBlows = () => {
  let seen: Run["events"] | null = null
  let here: Readonly<{ run: Run; at: number }> | null = null
  let row = 0
  let last = -Infinity
  let open: ReadonlySet<number> = new Set()
  const openIn = (foes: readonly Foe[], run: Run) =>
    new Set(foes.filter((foe) => isOpen(foe, run)).map(({ id }) => id))

  return (run: Run): Blow | null => {
    // While it is paused, the events of the last step are still there.
    if (run.events === seen) return null
    seen = run.events
    const room = run.rooms[run.at]
    if (here?.run !== run || here.at !== run.at) {
      here = { run, at: run.at }
      row = 0
      last = -Infinity
      open = new Set()
    }
    const wasOpen = open
    open = openIn(room.foes, run)
    const hits = run.events.filter(
      (event) =>
        event.type === "foeHit" &&
        !!event.by &&
        event.by !== "find" &&
        !event.isDull &&
        !event.isMuffled,
    ) as Extract<Run["events"][number], { type: "foeHit" }>[]
    if (hits.length === 0) return null

    const isPeck =
      run.stats.repeats ||
      blowStats(run.hero, run.stats).hitFreeze < PECK_FREEZE ||
      hits.every((hit) => hit.isLight)
    const isStrong = hits.some(
      ({ damage, isCrit }) =>
        isCrit || (!isPeck && damage >= run.stats.damage * LARGE_FROM),
    )
    if (!isPeck) {
      row = run.step - last <= ROW_STEPS ? (row % LARGE_IN_ROW) + 1 : 1
      row = ownRow(run, hits[0].by) ?? row
      last = run.step
    }
    const isDown = hits.every(({ by }) => by === "plunge")
    const hasFelled = run.events.some(({ type }) => type === "foeFell")
    const isLast = hasFelled && isWon(room)
    const isLarge = isStrong || (!isPeck && row === LARGE_IN_ROW)
    const plain = isPeck ? PECK : IN_ROW[row - 1]
    const middle = (of: (hit: (typeof hits)[number]) => number) =>
      hits.reduce((sum, hit) => sum + of(hit), 0) / hits.length
    return {
      x: middle(({ x }) => x),
      y: middle(({ y }) => y),
      direction: hits[0].direction,
      isDown,
      weight:
        isLarge || isLast
          ? 1
          : Math.max(plain, hasFelled || (isDown && !isPeck) ? FELLS : 0),
      isLarge,
      isLast,
      isGong: hits.some(({ foe }) => wasOpen.has(foe)),
      foes: hits.map(({ foe }) => foe),
    }
  }
}

/** So much longer a large blow stops the game, if that is tried out: `&stop`. */
const STOPS_LONGER = 5

/** It changes the rules, and so it is a switch of its own beside all that is only seen. */
export const createLongStop = () => {
  const blowIn = createBlows()
  return (run: Run) => {
    if (blowIn(run)?.isLarge && !run.ending) run.freeze += STOPS_LONGER
  }
}
