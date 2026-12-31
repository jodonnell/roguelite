import type { Almanac } from "./almanac"
import { type RoomName, rooms } from "./rooms"
import { type Keeper, pick } from "./random"
import type { Run } from "./state"
import { type WeaponName, weapons } from "./weapons"

/*
 * What there is to a part of a castle besides its rooms, its foes and its boss. None has
 * all of it. Each draws a few, and none of what the last one had, so that an heir can
 * tell of "the one with the locked hall and the stranger".
 */

/** The dangers, the gifts and those one meets. The words are those of the almanac. */
const DANGERS = ["siege", "champions", "traps"] as const
const GIFTS = ["weapons", "gear", "spells"] as const
const COMPANY = ["folk", "seller"] as const
export const ATTRACTIONS = [...DANGERS, ...GIFTS, ...COMPANY] as const
export type Attraction = (typeof ATTRACTIONS)[number]

/** So many are in each part, once a family has met them all. */
export const DRAWN = 3

/** What a family remembers of the last castle, so that the next is another. */
export type LastCastle = Readonly<{
  halls: readonly RoomName[]
  attractions: readonly Attraction[]
  /** How far its heir came: 0 is the start, and 1 the boss. */
  far: number
}>

const isHall = (name: RoomName) => rooms[name].kind === "hall"

/** Whether an heir is the first for whom one of the weapons is there. */
const hasNewWeapon = ({ isNew }: Almanac) =>
  (Object.keys(weapons) as WeaponName[]).some((name) => isNew("weapon", name))

/** What is not to come again at once, for one part of a run. */
export type Before<What> = Readonly<{
  /** What the parts of this run had that came before. The first has none. */
  seen?: readonly What[]
  /** What the last run had. It is wanted again sooner than what this one had. */
  lately?: readonly What[]
}>

/**
 * Draws what one part of a castle holds. It is asked once for each:
 * first comes all that is new to the family, then a danger and a gift, then anything.
 * What was there before only comes again while there isn't enough else.
 */
export const chooseAttractions = (
  keeper: Keeper,
  almanac: Almanac,
  { seen = [], lately = [] }: Before<Attraction> = {},
): readonly Attraction[] => {
  const { has, isNew } = almanac
  const chosen = ATTRACTIONS.filter(
    (name) =>
      !seen.includes(name) &&
      (isNew("custom", name) || (name === "weapons" && hasNewWeapon(almanac))),
  )
  const isRested = (name: Attraction) => !lately.includes(name)
  const addOneOf = (names: readonly Attraction[]) => {
    if (chosen.length >= DRAWN) return
    const isLeft = ATTRACTIONS.some(
      (name) =>
        has("custom", name) && !seen.includes(name) && !chosen.includes(name),
    )
    const open = names.filter(
      (name) => has("custom", name) && !chosen.includes(name),
    )
    const unseen = open.filter((name) => !seen.includes(name))
    const from = [unseen.filter(isRested), unseen, isLeft ? [] : open].find(
      ({ length }) => length > 0,
    )
    if (from) chosen.push(pick(keeper, from))
  }
  const isThere = (kind: readonly Attraction[]) =>
    chosen.some((name) => kind.includes(name))
  for (const kind of [DANGERS, GIFTS]) if (!isThere(kind)) addOneOf(kind)
  while (chosen.length < DRAWN) {
    const { length } = chosen
    addOneOf(ATTRACTIONS)
    if (chosen.length === length) break
  }
  return chosen
}

/**
 * What there is to be remembered of the castle of a run: of all the parts that it has
 * been to. How far it came is counted in the last of them.
 */
export const castleOf = ({ castle, holds, at, past }: Run): LastCastle => {
  const { rooms: all, boss } = castle
  const halls = all.map(({ template }) => template).filter(isHall)
  return {
    halls: [...new Set([...(past?.halls ?? []), ...halls])],
    attractions: [...new Set([...(past?.attractions ?? []), ...holds])],
    far: Math.min(1, all[at].away / all[boss].away),
  }
}

/** Whether this part of the castle has what this word stands for. */
export const holds = ({ holds: all }: Run, name: Attraction): boolean =>
  all.includes(name)
