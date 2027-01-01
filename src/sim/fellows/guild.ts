import type { Ringer } from "@/src/sim/ringers"
import type { Gone, Guild } from "@/src/sim/guild"
import { isLost } from "@/src/sim/remembered"
import type { Run } from "@/src/sim/state"
import { firstNameOf, type FellowsName, type FellowsPlan } from "./fellows"

/*
 * Who of a guild lives, and who sits in the castle and waits, by all that became of its
 * ringers. Nothing of this is kept in the save but who was carried home.
 */

/** In so many castles somebody who fell can be found. After that it is for good. */
export const HOPES = 3
/** More than this nobody could carry. */
const MOST_WAITING = 3
/** So many stand by the rope at home. */
const MOST_READY = 2

type Ringers = readonly Gone[]

const ringerOf = ({ name, hero, quirk, second }: Ringer): Ringer => ({
  name,
  hero,
  quirk,
  ...(second && { second }),
})

/** Who sits in the next castle, the last that fell first. */
export const waitingIn = (before: Ringers): FellowsPlan["waiting"] => {
  let waiting: FellowsPlan["waiting"] = []
  for (const one of before) {
    waiting = waiting
      .filter(({ ringer }) => !one.carried?.includes(ringer.name))
      .map(({ ringer, hopes }) => ({ ringer, hopes: hopes - 1 }))
      .filter(({ hopes }) => hopes > 0)
    if (isLost(one))
      waiting = [{ ringer: ringerOf(one), hopes: HOPES }, ...waiting]
  }
  return waiting.slice(0, MOST_WAITING)
}

type Living = Readonly<{
  ringer: Ringer
  /** The gold that it came home with, or who carried it. */
  gold: number
  by?: string
}>

/** Who is at home, the last that got there first. */
export const livingIn = (before: Ringers): readonly Living[] => {
  const living = new Map<string, Living>()
  for (const one of before) {
    living.delete(one.name)
    for (const name of one.carried ?? []) {
      const ringer = before.find((other) => other.name === name)
      if (ringer)
        living.set(name, {
          ringer: ringerOf(ringer),
          gold: 0,
          by: firstNameOf(one),
        })
    }
    if (!isLost(one))
      living.set(one.name, { ringer: ringerOf(one), gold: one.gold })
  }
  return [...living.values()].toReversed()
}

/** What is said of who could be sent once more. */
const taleOf = ({ ringer, gold, by }: Living, name: FellowsName): string => {
  const first = firstNameOf(ringer)
  if (by) return `${by} carried ${first} home, and hears about it every day.`
  const came =
    gold > 0 ? `${first} came home with ${gold} gold.` : `${first} came home.`
  return name === "relief"
    ? `${came} You know this one. Who falls now is gone for good.`
    : `${came} You know this one.`
}

/**
 * Has those who live stand first among those who can be sent. Of those who were carried
 * home there are two, as that is what they were carried for.
 */
export const withLiving = (
  ringers: readonly Ringer[],
  { ringers: before }: Pick<Guild, "ringers">,
  name: FellowsName,
): readonly Ringer[] => {
  const living = livingIn(before).toSorted(
    (a, b) => Number(!!b.by) - Number(!!a.by),
  )
  // No two that stand side by side are the same hero.
  const isOther = (one: Living, i: number) =>
    living.findIndex(({ ringer }) => ringer.hero === one.ringer.hero) === i
  const again = living
    .filter(isOther)
    .slice(0, name === "piggyback" ? 2 : 1)
    .map((one) => ({ ...one.ringer, tale: taleOf(one, name) }))
  const others = ringers.filter(
    ({ hero }) => !again.some((one) => one.hero === hero),
  )
  return [...again, ...others].slice(0, ringers.length)
}

/** What this idea puts into the run of a ringer. */
export const fellowsPlanFor = (
  { ringers: before }: Pick<Guild, "ringers">,
  { name: sent }: Ringer,
  name: FellowsName,
): FellowsPlan => {
  const isOther = ({ ringer }: Readonly<{ ringer: Ringer }>) =>
    ringer.name !== sent
  return {
    name,
    waiting: name === "piggyback" ? waitingIn(before).filter(isOther) : [],
    ready:
      name === "relief"
        ? livingIn(before)
            .filter(isOther)
            .slice(0, MOST_READY)
            .map(({ ringer }) => ringer)
        : [],
  }
}

/** Those who were taken home by the rope in this run: they live. */
export const relievedIn = ({ fellows, part }: Run): Gone[] =>
  (fellows?.relieved ?? []).map((ringer) => ({
    ...ringer,
    gold: 0,
    rooms: 1,
    hasWon: false,
    cameHome: true,
    part,
  }))

/** The names of those whom the hero had on its back as it got home. */
export const carriedIn = ({ fellows, ending }: Run): string[] =>
  fellows && (ending === "home" || ending === "won")
    ? fellows.riders.map((at) => fellows.sitters[at].ringer.name)
    : []
