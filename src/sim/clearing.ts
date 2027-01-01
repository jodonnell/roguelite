import { champions } from "./champions"
import { FAIR_SECONDS } from "./fairSeconds"
import type { FoeName } from "./foes"
import { holdersOf, isHuntedHere } from "./hunter/hunter"
import { luckyHere } from "./lucky/lucky"
import { gatherAll, goldFor, sendGold, sendPie } from "./loot"
import { STEPS_PER_SECOND } from "./pace"
import { isWon } from "./room"
import { isInSight } from "./sight"
import type { Room, Run } from "./state"
import { kindOf } from "./stepFoes"

/*
 * Whoever clears a room is paid for it: gold bursts out where the last foe fell, and comes
 * to the hero, as the color comes back to the room. Who was quick is paid once more.
 *
 * How long a room should take isn't written down anywhere. It is the sum of what each of
 * its foes takes, with those that come later, and a little for the way between them. The clock
 * begins with the first blow, so nobody has to hurry before that.
 */

/** The gold for being quick, and whether that is all that there was to get. */
type More = Readonly<{
  gold: number
  isWhole: boolean
  at: number
  x: number
  y: number
}>

/**
 * What a room owes to whoever clears it. It is put in the room anew whenever it changes, so
 * that whoever thinks ahead in a copy of the room leaves the real one as it is.
 */
export type Clearing = Readonly<{
  /** In how many steps it can be cleared without hurry, by a plain hero. */
  fair: number
  /** The gold that all of its foes have on them, by their kinds. */
  worth: number
  /** The step in which the first blow fell, or more if the clock has stood still since. */
  began: number | null
  isDone: boolean
  /** The gold for being quick, which comes a moment after the other. */
  more: More | null
}>

/** It is paid so much of what the foes had on them, and up to so much again. */
const CLEAR_SHARE = 0.3
const QUICK_SHARE = 0.25
/**
 * In the first part each room that was cleared before this one adds so much to that, so
 * that going on is worth it where home is near. Farther in there is enough to be had.
 */
const SHARE_GROWS = 0.25
const GROWS_FOR = 5
/**
 * Foes come all at once, and one blow hits several. So of those who are there together the
 * hardest takes as long as it does alone, and each other only this part of its time.
 */
const EACH_OF_MANY = 0.5
/** And there is a way between them in a large room. */
const SECONDS_FOR_SCREEN = 6
/** So long after the first burst the second one comes. */
const SECOND_BEAT = 16

type Counted = Readonly<{ kind: FoeName; isCrowned?: boolean }>

const secondsFor = ({ kind, isCrowned = false }: Counted): number => {
  const { alone = 0, crowned = alone } = FAIR_SECONDS[kind] ?? {}
  return isCrowned ? crowned : alone
}

const goldOf = ({ kind, isCrowned = false }: Counted): number => {
  const { gold, splitsInto } = kindOf(kind)
  const parts = splitsInto ? splitsInto.count * kindOf(splitsInto.kind).gold : 0
  return gold + parts + (isCrowned ? (champions[kind]?.gold ?? 0) : 0)
}

/** All that hold a room, and then each wave that is still to come. */
const groupsOf = (room: Room): Counted[][] => {
  const waves = room.siege?.waves ?? []
  return [
    holdersOf(room)
      .filter(({ isCopy }) => !isCopy)
      .map(({ kind, reign }) => ({ kind, isCrowned: !!reign })),
    ...waves.map((wave, i) =>
      wave.map((kind, at) => ({
        kind,
        isCrowned: !!room.siege?.hasLord && i === waves.length - 1 && at === 0,
      })),
    ),
  ]
}

const sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0)

const secondsForAll = (group: readonly Counted[]): number => {
  const seconds = group.map(secondsFor)
  const hardest = Math.max(0, ...seconds)
  return hardest + (sum(seconds) - hardest) * EACH_OF_MANY
}

const judge = (room: Room): Clearing => {
  const groups = groupsOf(room)
  const all = groups.flat()
  // A lord has a reward of its own.
  const isHall = all.some(({ kind }) => kindOf(kind).isBoss)
  const seconds =
    sum(groups.map(secondsForAll)) +
    (room.screens.length - 1) * SECONDS_FOR_SCREEN
  return {
    fair: Math.round(seconds * STEPS_PER_SECOND),
    worth: isHall ? 0 : sum(all.map(goldOf)),
    began: null,
    isDone: isHall || all.length === 0,
    more: null,
  }
}

const note = (room: Room, changed: Partial<Clearing>) => {
  room.clearing = { ...(room.clearing ?? judge(room)), ...changed }
}

/** One who was to come has found no place, and stays away. */
export const expectLess = (room: Room, kind: FoeName) => {
  const { clearing } = room
  if (!clearing) return
  const steps = secondsFor({ kind }) * EACH_OF_MANY * STEPS_PER_SECOND
  const { fair, worth } = clearing
  note(room, { fair: fair - steps, worth: worth - goldOf({ kind }) })
}

/** More have come along than the room was judged by. */
export const expectMore = (room: Room, wave: readonly FoeName[]) => {
  const { clearing } = room
  if (!clearing) return
  const all = wave.map((kind) => ({ kind }))
  const { fair, worth } = clearing
  note(room, {
    fair: fair + Math.round(secondsForAll(all) * STEPS_PER_SECOND),
    worth: worth + sum(all.map(goldOf)),
  })
}

/** In how many steps this hero can clear the room that it is in, without hurry. */
export const fairStepsOf = ({ rooms, at, stats }: Run): number =>
  (rooms[at].clearing?.fair ?? 0) * stats.leisure

/** What is left of the pay for being quick after so many times the fair time. */
export const quickShare = (times: number): number => {
  const over = Math.max(0, Math.min(1, times - 1))
  return 1 - over * over * (3 - 2 * over)
}

/** Whether there is a fight here in which time counts. */
export const isTimed = ({ rooms, at }: Run): boolean => {
  const { clearing } = rooms[at]
  return !!clearing && !clearing.isDone && clearing.began !== null
}

/** How many times the fair time has gone by since the first blow. */
export const timeUsed = (run: Run): number => {
  const { began } = run.rooms[run.at].clearing ?? {}
  if (began === undefined || began === null) return 0
  return (run.step - began) / Math.max(1, fairStepsOf(run))
}

/** Whether a blow fell between the hero and a foe of this room, or one is on its way. */
const isBegun = (run: Run): boolean => {
  const holders = holdersOf(run.rooms[run.at])
  const isIts = (id?: number) => holders.some((foe) => foe.id === id)
  return (
    run.events.some(
      (event) =>
        event.type === "foeFell" ||
        ((event.type === "foeHit" || event.type === "heroHurt") &&
          isIts(event.foe)),
    ) ||
    holders.some(
      (foe) =>
        (foe.mood === "windup" || foe.mood === "strike") && isInSight(foe, run),
    )
  )
}

/** Nobody of this room is there to be fought, or somebody else wants to be first. */
const isHeldUp = (run: Run): boolean =>
  isHuntedHere(run) ||
  !!luckyHere(run) ||
  holdersOf(run.rooms[run.at]).every(({ kind }) => kindOf(kind).byCandle)

const clearShare = ({ part, rooms }: Run, now: Room): number => {
  if (part > 0) return CLEAR_SHARE
  const before = rooms.filter(
    ({ clearing }, i) =>
      rooms[i] !== now && !!clearing?.isDone && clearing.worth > 0,
  )
  return CLEAR_SHARE + SHARE_GROWS * Math.min(GROWS_FOR, before.length)
}

const pay = (run: Run, room: Room, { worth }: Clearing) => {
  const { hero } = run
  const fallen = room.fallen.at(-1)
  const { x, y } = fallen ?? { x: hero.x, y: hero.y - hero.height / 2 }
  // The light and the gold are one.
  room.color = 1
  const gold = goldFor(run, worth * clearShare(run, room))
  sendGold(run, gold, x, y)
  sendPie(run, x, y)
  run.events.push({ type: "cleared", x, y, gold })
  const share = quickShare(timeUsed(run))
  const quick = goldFor(run, worth * QUICK_SHARE * share)
  const at = run.step + SECOND_BEAT
  const more = { gold: quick, isWhole: share === 1, at, x, y }
  note(room, { isDone: true, more: quick > 1 ? more : null })
}

const payMore = (run: Run, room: Room) => {
  const { more } = room.clearing ?? {}
  if (!more) return
  note(room, { more: null })
  const { gold, isWhole, x, y } = more
  sendGold(run, gold, x, y)
  run.events.push({ type: "quick", x, y, gold, isWhole })
}

/** Keeps the time of a fight, and pays for it once it is won. */
export const stepClearing = (run: Run) => {
  const room = run.rooms[run.at]
  const clearing = (room.clearing ??= judge(room))
  if (run.ending === "fallen") return
  if (clearing.more && run.step >= clearing.more.at) payMore(run, room)
  if (clearing.isDone) return
  if (clearing.began === null) {
    if (isBegun(run)) note(room, { began: run.step })
  } else if (!isWon(room) && isHeldUp(run)) {
    note(room, { began: clearing.began + 1 })
  }
  if (isWon(room)) pay(run, room, clearing)
}

/**
 * The hero leaves the room. What was on its way to it is its own. If none has fallen, all
 * are as they were when it comes back, and so is the clock.
 */
export const leaveClearing = (run: Run) => {
  const room = run.rooms[run.at]
  payMore(run, room)
  gatherAll(run)
  if (room.clearing && room.fallen.length === 0) note(room, { began: null })
}
